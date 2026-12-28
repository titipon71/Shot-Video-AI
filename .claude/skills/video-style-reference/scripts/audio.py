"""Audio measurements: loudness, silences, low "bass hits" and how far the music bed sits under the voice.

- Loudness: ffmpeg ebur128 on the SOURCE file (integrated LUFS, LRA, true peak). A mono 16 kHz
  downmix would read about 3 dB low, so never measure loudness on audio16k.wav.
- Silences: ffmpeg silencedetect (-35 dB, 0.6 s).
- Bass hits: RMS of 25-90 Hz in 0.1 s frames that rises >= 8 dB within 0.4 s, sits >= 10 dB above
  100-300 Hz (so it is not a voice), and peaks >= -30 dBFS ("strong" >= -26). The count depends on
  these thresholds - report the definition next to the number.
- Bed under voice (needs --transcript): median full-band level while words are spoken minus the
  median in clean gaps >= 0.4 s between words.

Writes OUT/bass_hits.csv, OUT/silences.csv, OUT/summary_audio.json.

usage: python audio.py --work WORK --out OUT [--source FILE] [--transcript T] [--chapters FILE]
"""
import argparse
import os
import re

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt

from common import ensure_dir, ep_of, load_chapters, load_layout, load_words, mmss, run, write_csv, write_json


def ebur128(src):
    r = run(["ffmpeg", "-nostats", "-hide_banner", "-i", src, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"],
            capture=True)
    tail = r.stderr[r.stderr.rfind("Summary:"):]
    get = lambda pat: float(re.search(pat, tail, re.S).group(1)) if re.search(pat, tail, re.S) else None
    return {"integrated_lufs": get(r"I:\s+(-?[\d.]+) LUFS"), "lra_lu": get(r"LRA:\s+(-?[\d.]+) LU"),
            "true_peak_dbfs": get(r"True peak:.*?Peak:\s+(-?[\d.]+) dBFS")}


def silences(src, noise=-35, d=0.6):
    r = run(["ffmpeg", "-nostats", "-hide_banner", "-i", src, "-vn", "-af", f"silencedetect=noise={noise}dB:d={d}",
             "-f", "null", "-"], capture=True)
    st = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", r.stderr)]
    en = [float(x) for x in re.findall(r"silence_end: (-?[\d.]+)", r.stderr)]
    return list(zip(st, en))


def rms_db(x, sr, hop):
    n = len(x) // hop
    fr = x[: n * hop].reshape(n, hop)
    return 20 * np.log10(np.sqrt((fr.astype(np.float64) ** 2).mean(1)) + 1e-9)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--source", help="file to measure loudness on (default: the video in layout.json)")
    ap.add_argument("--transcript")
    ap.add_argument("--chapters")
    a = ap.parse_args()
    ensure_dir(a.work)
    lay_p = os.path.join(a.work, "layout.json")
    src = a.source or (load_layout(a.work)["video"]["path"] if os.path.exists(lay_p) else None)
    if not src:
        raise SystemExit("need --source or WORK/layout.json")
    wav = os.path.join(a.work, "audio16k.wav")
    if not os.path.exists(wav):
        run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vn", "-ac", "1", "-ar", "16000", wav])
    sr, x = wavfile.read(wav)
    x = x.astype(np.float32) / (32768.0 if x.dtype == np.int16 else 1.0)
    dur = len(x) / sr
    chapters = load_chapters(a.chapters, dur)

    loud = ebur128(src)
    sil = silences(src)
    hop = int(0.1 * sr)
    sub = rms_db(sosfiltfilt(butter(4, [25, 90], "bandpass", fs=sr, output="sos"), x), sr, hop)
    mid = rms_db(sosfiltfilt(butter(4, [100, 300], "bandpass", fs=sr, output="sos"), x), sr, hop)
    full = rms_db(x, sr, hop)

    hits = []
    for i in range(5, len(sub) - 5):
        if sub[i] < -30 or sub[i] < sub[i - 5:i + 6].max():
            continue
        rise = sub[i] - sub[i - 4:i].min()
        diff = sub[i] - mid[i]
        if rise >= 8 and diff >= 10:
            t = i * 0.1
            if hits and t - hits[-1][0] < 1.0:
                continue
            hits.append((t, sub[i], rise, diff, sub[i] >= -26, ep_of(t, chapters)))
    write_csv(os.path.join(a.out, "bass_hits.csv"),
              ["t_s", "peak_25-90Hz_dbfs", "rise_db_in_0.4s", "sub_minus_100-300Hz_db", "strong", "ep"], hits)
    write_csv(os.path.join(a.out, "silences.csv"), ["start_s", "end_s", "dur_s", "ep"],
              [(s0, s1, s1 - s0, ep_of(s0, chapters)) for s0, s1 in sil])

    summary = {"source": os.path.basename(src), **loud, "duration_s": dur,
               "bass_hits_all_ge-30dbfs": len(hits), "bass_hits_strong_ge-26dbfs": sum(1 for h in hits if h[4]),
               "bass_hits_per_min": len(hits) / (dur / 60),
               "silences_ge0.6s_at-35db": len(sil), "silence_total_s": float(sum(s1 - s0 for s0, s1 in sil))}
    if a.transcript:
        W = load_words(a.transcript)
        n = len(full)
        sp = np.zeros(n, bool)
        for w0, w1, _ in W:
            sp[max(0, int((w0 - 0.05) / 0.1)):min(n, int(np.ceil((w1 + 0.05) / 0.1)))] = True
        gm = np.zeros(n, bool)
        for (p0, p1, _), (q0, q1, _) in zip(W, W[1:]):
            if q0 - p1 >= 0.4:
                gm[int(np.ceil((p1 + 0.08) / 0.1)):int((q0 - 0.08) / 0.1)] = True
        gm &= ~sp
        if gm.any():
            summary["voice_median_dbfs"] = float(np.median(full[sp]))
            summary["gap_median_dbfs"] = float(np.median(full[gm]))
            summary["bed_under_voice_db"] = summary["voice_median_dbfs"] - summary["gap_median_dbfs"]
            summary["gap_share_below_-50dbfs"] = float((full[gm] < -50).mean())
    write_json(os.path.join(a.out, "summary_audio.json"), summary)

    print(f"loudness {loud['integrated_lufs']} LUFS, LRA {loud['lra_lu']} LU, true peak {loud['true_peak_dbfs']} dBFS")
    print(f"silences >=0.6s @-35dB: {len(sil)} ({summary['silence_total_s']:.0f}s total)")
    print(f"bass hits: {len(hits)} (strong {summary['bass_hits_strong_ge-26dbfs']}), {summary['bass_hits_per_min']:.2f}/min"
          + (": " + ", ".join(mmss(h[0]) for h in hits[:12]) if hits else ""))
    if "bed_under_voice_db" in summary:
        print(f"bed sits {summary['bed_under_voice_db']:.1f} dB under the voice "
              f"(voice {summary['voice_median_dbfs']:.1f}, gaps {summary['gap_median_dbfs']:.1f} dBFS)")


if __name__ == "__main__":
    main()
