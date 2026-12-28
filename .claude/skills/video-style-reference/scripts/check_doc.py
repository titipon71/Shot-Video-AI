"""Final checks on a style doc before handing it over.

1. every ```yaml block parses (PyYAML)
2. every relative link / image in the doc points at a file or folder that exists
3. --transcript: flags doc lines that copy the script verbatim (a Thai run of >= --min-run
   characters, spaces ignored, found in the transcript). Titles, chapter names and rules quoted
   from the public description are fine - judge each hit, rewrite the rest as paraphrase + mm:ss.
4. --analysis DIR: flags CSV/JSON cells in analysis/ that contain Thai text (it should hold
   times and numbers only; chapter/video titles are allowed).

Exit code 1 when a YAML block fails or a link is broken.

usage: python check_doc.py DOC.md [--transcript T] [--min-run 25] [--analysis DIR]
"""
import argparse
import csv
import glob
import json
import os
import re
import sys
import urllib.parse

import yaml

from common import load_words  # noqa: F401  (also sets utf-8 stdout)

THAI = re.compile(r"[\u0E00-\u0E7F]")


def check_yaml(text):
    errs = []
    for i, m in enumerate(re.finditer(r"```ya?ml\s*\n(.*?)```", text, re.S), 1):
        try:
            yaml.safe_load(m.group(1))
        except yaml.YAMLError as e:
            line = text[:m.start()].count("\n") + 2
            errs.append(f"yaml block {i} (doc line ~{line}): {str(e).splitlines()[0]}")
    return errs


def check_links(text, base):
    bad = []
    body = re.sub(r"```.*?```", "", text, flags=re.S)
    for m in re.finditer(r"!?\[[^\]]*\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)", body):
        tgt = m.group(1)
        if re.match(r"^(https?:|mailto:|#)", tgt):
            continue
        path = urllib.parse.unquote(tgt.split("#")[0])
        path = re.sub(r":\d+(-\d+)?$", "", path)
        if path and not os.path.exists(os.path.join(base, path)):
            bad.append(tgt)
    return sorted(set(bad))


def check_copy(text, transcript, min_run):
    W = load_words(transcript)
    ts = re.sub(r"\s+", "", "".join(w[2] for w in W))
    hits = []
    in_code = False
    for n, line in enumerate(text.splitlines(), 1):
        if line.strip().startswith("```"):
            in_code = not in_code
        s = re.sub(r"[\s`*_>|#\[\]()\"'“”«»…\-]", "", line)
        if len(s) < min_run:
            continue
        best, i = 0, 0
        while i + min_run <= len(s):
            win = s[i:i + min_run]
            if len(THAI.findall(win)) >= 0.8 * min_run and win in ts:
                j = i + min_run
                while j < len(s) and s[i:j + 1] in ts:
                    j += 1
                best = max(best, j - i)
                i = j
            else:
                i += 3
        if best:
            hits.append((n, best, line.strip()[:90]))
    return hits


def check_analysis(d):
    out = []
    for p in sorted(glob.glob(os.path.join(d, "*.csv")) + glob.glob(os.path.join(d, "*.json"))):
        n, cols = 0, set()
        if p.endswith(".csv"):
            with open(p, encoding="utf-8-sig") as f:
                for row in csv.DictReader(f):
                    for k, v in row.items():
                        if v and THAI.search(v) and k not in ("chapter_title", "title"):
                            n += 1
                            cols.add(k)
        else:
            with open(p, encoding="utf-8") as f:
                raw = f.read()
            strings = re.findall(r'"([^"\\]*(?:\\.[^"\\]*)*)"', raw)
            vals = [s for s in strings if THAI.search(s)]
            n = len(vals)
        if n:
            out.append((os.path.basename(p), n, sorted(cols)))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("doc")
    ap.add_argument("--transcript")
    ap.add_argument("--min-run", type=int, default=25)
    ap.add_argument("--analysis")
    a = ap.parse_args()
    with open(a.doc, encoding="utf-8") as f:
        text = f.read()
    fail = False

    ye = check_yaml(text)
    n_yaml = len(re.findall(r"```ya?ml", text))
    print(f"yaml blocks: {n_yaml}, errors: {len(ye)}")
    for e in ye:
        print("  ", e)
    fail |= bool(ye)

    bad = check_links(text, os.path.dirname(os.path.abspath(a.doc)))
    print(f"broken links: {len(bad)}")
    for b in bad:
        print("  ", b)
    fail |= bool(bad)

    if a.transcript:
        hits = check_copy(text, a.transcript, a.min_run)
        print(f"lines with a verbatim transcript run >= {a.min_run} chars: {len(hits)}")
        for n, ln, s in hits[:40]:
            print(f"   line {n}: {ln} chars | {s}")
    if a.analysis:
        th = check_analysis(a.analysis)
        print(f"analysis files with Thai text: {len(th)}")
        for name, n, cols in th:
            print(f"   {name}: {n} cells {cols if cols else ''}")
    print("FAIL" if fail else "OK")
    sys.exit(1 if fail else 0)


if __name__ == "__main__":
    main()
