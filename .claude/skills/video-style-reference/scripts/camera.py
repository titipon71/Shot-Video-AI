"""Camera motion per shot: push-in / pull-out and pan rate, fitted on the band at 5 fps.

For each shot (from OUT/shots.csv) compares a frame 0.25 s after the cut with one 0.25 s before
the next cut: searches the zoom factor (0.88-1.12) and the translation (phase correlation) that
best map one to the other. Caption rows and the top strip (watermark) are left out of the fit.

zoom_pct_per_s > 0 = push-in.  pan_x > 0 = content moves right (camera pans left).
Shots whose best match has ncc < --min-ncc (cuts inside, heavy animation) are flagged and left
out of the stats. Confirm the typical move with a start-vs-end sheet of 2-3 shots.

usage: python camera.py --work WORK --out OUT [--min-ncc 0.5]
"""
import argparse
import os

import numpy as np
from scipy import ndimage

from common import load_gray, load_layout, mmss, pct, read_csv, write_csv, write_json


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--min-ncc", type=float, default=0.5)
    a = ap.parse_args()
    lay = load_layout(a.work)
    band, fps = load_gray(a.work, "band5")
    NB, gh, gw = band.shape
    cap = lay.get("caption_zone")
    R0 = int(0.13 * gh)
    R1 = int(0.87 * gh)
    if cap and cap.get("in_band"):
        R1 = min(R1, int(cap["band_rel_y0"] * gh) - 2)
    C0, C1 = int(0.04 * gw), int(0.96 * gw)
    win = np.outer(np.hanning(R1 - R0), np.hanning(C1 - C0))

    def scaled(img, s):
        h, w = img.shape
        cy, cx = (h - 1) / 2, (w - 1) / 2
        return ndimage.affine_transform(img, np.diag([1 / s, 1 / s]), offset=[cy - cy / s, cx - cx / s],
                                        order=1, mode="nearest")

    def phase(a_, b_):
        A = np.fft.fft2((a_ - a_.mean()) * win)
        B = np.fft.fft2((b_ - b_.mean()) * win)
        X = A * np.conj(B)
        X /= np.abs(X) + 1e-9
        r = np.real(np.fft.ifft2(X))
        dy, dx = np.unravel_index(np.argmax(r), r.shape)
        h, w = r.shape
        return (dy - h if dy > h // 2 else dy), (dx - w if dx > w // 2 else dx)

    def ncc(a_, b_):
        a_ = a_ - a_.mean()
        b_ = b_ - b_.mean()
        return float((a_ * b_).sum() / np.sqrt((a_ * a_).sum() * (b_ * b_).sum() + 1e-9))

    def fit(A, B, scales):
        best = None
        for s in scales:
            Bs = scaled(B, 1 / s)
            dy, dx = phase(A[R0:R1, C0:C1], Bs[R0:R1, C0:C1])
            Bt = ndimage.shift(Bs, (dy, dx), order=1, mode="nearest")
            c = ncc(A[R0:R1, C0:C1], Bt[R0:R1, C0:C1])
            if best is None or c > best[0]:
                best = (c, s, dy, dx)
        return best

    coarse = np.exp(np.linspace(np.log(0.88), np.log(1.12), 13))
    shots = read_csv(os.path.join(a.out, "shots.csv"))
    rows = []
    for r in shots:
        t0, t1 = float(r["start_s"]) + 0.25, float(r["end_s"]) - 0.25
        f0, f1 = int(np.ceil(t0 * fps)), min(int(np.floor(t1 * fps)), NB - 1)
        if t1 - t0 < 0.8 or f1 - f0 < 3:
            continue
        A = band[f0].astype(np.float32)
        B = band[f1].astype(np.float32)
        c, s, dy, dx = fit(A, B, coarse)
        c, s, dy, dx = fit(A, B, s * np.exp(np.linspace(-0.02, 0.02, 17)))
        dt = (f1 - f0) / fps
        rows.append((int(r["shot"]), float(r["start_s"]), float(r["dur_s"]), 100 * np.log(s) / dt,
                     -dx / gw / dt * 100, -dy / gh / dt * 100, c, c >= a.min_ncc, r.get("ep", "")))
    write_csv(os.path.join(a.out, "camera.csv"),
              ["shot", "start_s", "dur_s", "zoom_pct_per_s", "pan_x_pct_per_s", "pan_y_pct_per_s", "ncc", "ok", "ep"], rows)

    R = np.array([[x[3], x[4], x[5]] for x in rows if x[7]])
    if len(R) == 0:
        raise SystemExit("no shot matched well enough")
    z, px, py = R[:, 0], R[:, 1], R[:, 2]
    still = (np.abs(z) < 0.5) & (np.abs(px) < 0.5) & (np.abs(py) < 0.5)
    ok_rows = [x for x in rows if x[7]]
    top_in = sorted(ok_rows, key=lambda x: -x[3])[:5]
    typical = sorted(ok_rows, key=lambda x: abs(x[3] - np.median(z)))[:5]
    summary = {
        "shots_fitted": len(rows), "shots_ok": int(len(R)), "min_ncc": a.min_ncc,
        "zoom_pct_per_s": pct(z), "median_zoom_of_zooming_shots": float(np.median(np.abs(z[np.abs(z) > 0.5]))) if (np.abs(z) > 0.5).any() else 0,
        "share_push_in_gt0.5": float((z > 0.5).mean()), "share_push_in_gt1.5": float((z > 1.5).mean()),
        "share_pull_out_lt-0.5": float((z < -0.5).mean()), "share_still": float(still.mean()),
        "share_pan_x_gt0.5": float((np.abs(px) > 0.5).mean()), "share_pan_y_gt0.5": float((np.abs(py) > 0.5).mean()),
        "median_pan_x_of_panning": float(np.median(np.abs(px[np.abs(px) > 0.5]))) if (np.abs(px) > 0.5).any() else 0,
        "strongest_push_in": [{"start_s": x[1], "dur_s": x[2], "zoom": x[3]} for x in top_in],
        "typical": [{"start_s": x[1], "dur_s": x[2], "zoom": x[3]} for x in typical],
    }
    write_json(os.path.join(a.out, "summary_camera.json"), summary)
    print(f"fitted {len(rows)} shots, {len(R)} with ncc>={a.min_ncc}")
    print(f"zoom %/s: p10 {np.percentile(z, 10):.2f}  median {np.median(z):.2f}  p90 {np.percentile(z, 90):.2f}")
    print(f"push-in >0.5%/s {100 * (z > 0.5).mean():.0f}%  >1.5%/s {100 * (z > 1.5).mean():.0f}%  "
          f"pull-out {100 * (z < -0.5).mean():.0f}%  still {100 * still.mean():.0f}%  pan-x {100 * (np.abs(px) > 0.5).mean():.0f}%")
    print("typical shots to check:", ", ".join(f"{mmss(x[1])} ({x[3]:+.1f}%/s)" for x in typical[:3]))


if __name__ == "__main__":
    main()
