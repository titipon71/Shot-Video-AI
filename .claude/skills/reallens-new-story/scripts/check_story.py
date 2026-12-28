#!/usr/bin/env python3
"""ตรวจโครงเรื่องและบท: check_story.py <story-dir> [--ep N | --all] [--write-md]

ไม่ใส่ --ep/--all = ตรวจแค่ story.yaml · exit 1 เมื่อมี ERROR
"""
import argparse
import re
import sys
from pathlib import Path

import yaml

ERR, WARN = [], []
FAMILIES = "กขคงจฉ"
STATUSES = ("concept", "plan", "script_ep1", "video_ep1", "rest", "done")
DRIFT_S = 20          # marks ห่างจากเวลาในโครงได้เท่านี้
LENGTH_TOL = 0.15     # ความยาวตอนคลาดได้เท่านี้


def err(m): ERR.append(m)
def warn(m): WARN.append(m)
def mmss(s): return f"{int(round(s)) // 60:02d}:{int(round(s)) % 60:02d}"
def nchars(t): return len(re.sub(r"[\s.,!?…\"'“”‘’()\[\]\-]", "", str(t)))  # นับแบบเดียวกับที่คู่มือวัด


def load(path):
    try:
        data = yaml.safe_load(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        sys.exit(f"ไม่พบไฟล์ {path}")
    except yaml.YAMLError as e:
        sys.exit(f"YAML ผิดรูปแบบใน {path}: {e}")
    if not isinstance(data, dict):
        sys.exit(f"{path} ต้องเป็น YAML แบบ key: value")
    return data


def placeholders(x, where=""):
    if isinstance(x, dict):
        for k, v in x.items():
            placeholders(v, f"{where}.{k}" if where else str(k))
    elif isinstance(x, list):
        for i, v in enumerate(x, 1):
            placeholders(v, f"{where}[{i}]")
    elif x is None or (isinstance(x, str) and re.search(r"<[^>]+>", x)):
        err(f"{where}: ยังไม่ได้กรอก")


class Story:
    def __init__(self, d):
        self.d = d
        self.eps = [e for e in d.get("episodes") or [] if isinstance(e, dict)]
        self.dur = {}
        for e in self.eps:
            try:
                self.dur[int(e["n"])] = float(e["seconds"])
            except (KeyError, TypeError, ValueError):
                err(f"episodes: ตอน {e.get('n', '?')} ต้องมี n และ seconds เป็นตัวเลข")
        self.total = sum(self.dur.values())
        self.expect = {}      # ep -> [(mark, วินาทีในตอน)]

    def list(self, key):
        v = self.d.get(key) or []
        if not isinstance(v, list) or any(not isinstance(x, dict) for x in v):
            err(f"{key}: ต้องเป็นรายการของ {{...}}")
            return []
        return v

    def map(self, key):
        v = self.d.get(key) or {}
        if not isinstance(v, dict):
            err(f"{key}: ต้องเป็น {{...}}")
            return {}
        return v

    def at(self, ref, where, mark=None):
        """'ep2 01:10' -> วินาทีนับจากต้นเรื่อง"""
        m = re.fullmatch(r"ep(\d+) (\d+):([0-5]\d)", str(ref or "").strip())
        if not m:
            err(f'{where}: ต้องเขียนแบบ "ep2 01:10" แต่ได้ {ref!r}')
            return None
        ep, s = int(m[1]), int(m[2]) * 60 + int(m[3])
        if ep not in self.dur:
            err(f"{where}: ไม่มีตอน {ep}")
            return None
        if s > self.dur[ep]:
            err(f"{where}: {ref} เลยความยาวตอน ({mmss(self.dur[ep])})")
            return None
        if mark:
            self.expect.setdefault(ep, []).append((mark, s))
        return sum(v for k, v in self.dur.items() if k < ep) + s


def ascending(named):
    for (a, x), (b, y) in zip(named, named[1:]):
        if x is not None and y is not None and x >= y:
            err(f"{b} ต้องมาหลัง {a}")


def numbered(items, key):
    ns = [x.get("n") for x in items]
    if ns != list(range(1, len(ns) + 1)):
        err(f"{key}: n ต้องเรียง 1, 2, 3 … แต่ได้ {ns}")


def check_plan(st):
    d = st.d
    placeholders(d)
    for k in ("id", "title", "logline", "narrator", "rules", "counter", "clues", "twist", "refrain",
              "ending", "look", "sound", "sets", "devices", "cast", "clock", "episodes"):
        if not d.get(k):
            err(f"{k}: ยังว่าง")
    if d.get("status") not in STATUSES:
        err(f"status: ต้องเป็นหนึ่งใน {', '.join(STATUSES)}")
    if str(d.get("family")) not in FAMILIES or not d.get("family"):
        err("family: ต้องเป็น ก ข ค ง จ หรือ ฉ")
    title = str(d.get("title") or "")
    if not re.search("ห้าม|อย่า|กฎ", title):
        warn("title: ไม่มีคำว่า ห้าม/อย่า/กฎ เช็กว่ามีของผิดปกติหรือเดิมพันชัดพอ")

    numbered(st.eps, "episodes")
    target = float(st.map("targets").get("minutes") or 0) * 60
    if target and abs(st.total - target) > target * 0.1:
        err(f"episodes: รวม {mmss(st.total)} ห่างจากเป้า {mmss(target)} เกิน 10%")

    rules = st.list("rules")
    numbered(rules, "rules")
    if len(rules) > 7:
        warn(f"rules: มี {len(rules)} ข้อ คนดูจำยาก แนะนำ 3–5")
    for r in rules:
        p = f"rule{r.get('n')}"
        ascending([(f"{p}.{k}", st.at(r.get(k), f"{p}.{k}", f"{p}.{k}")) for k in ("planted", "tested", "paid_off")])

    twist = st.at(st.map("twist").get("at"), "twist", "twist")
    clues = st.list("clues")
    numbered(clues, "clues")
    if len(clues) < 3:
        err(f"clues: มี {len(clues)} ชิ้น ต้องมีอย่างน้อย 3")
    for c in clues:
        p = f"clue{c.get('n')}"
        a, b = st.at(c.get("planted"), p, p), st.at(c.get("paid_off"), f"{p}.paid_off", f"{p}.paid_off")
        ascending([(p, a), (f"{p}.paid_off", b)])
        if a is not None and twist is not None and a >= twist:
            err(f"{p}: ต้องปลูกก่อนจุดพลิก")
    if twist is not None and st.total:
        pc = 100 * twist / st.total
        print(f"จุดพลิกอยู่ที่ {pc:.0f}% ของเรื่อง")
        if not 50 <= pc <= 90:
            warn(f"twist: อยู่ที่ {pc:.0f}% ปกติ 54–89% ถ้าพลิกเร็วต้องมีเฉลยชั้นสอง")

    c = st.map("counter")
    pts = []
    for v in c.get("values") or []:
        t = st.at(v.get("at"), "counter", f"counter={v.get('value')}")
        if not isinstance(v.get("value"), (int, float)):
            err(f"counter: ค่า {v.get('value')!r} ต้องเป็นตัวเลข")
        elif t is not None:
            pts.append((t, v["value"]))
    if len(pts) < 3:
        err("counter: ต้องขึ้นจออย่างน้อย 3 ครั้ง")
    beh = c.get("behaviour")
    if beh not in ("down", "up", "free"):
        err("counter.behaviour: ต้องเป็น down, up หรือ free")
    for (t0, a), (t1, b) in zip(pts, pts[1:]):
        if t1 <= t0:
            err(f"counter: รายการ {b} ต้องมาหลัง {a} ตามเวลา")
        if (beh == "down" and b > a) or (beh == "up" and b < a):
            err(f"counter: {a} → {b} ผิดทิศ (behaviour: {beh})")

    uses = [st.at(x, "refrain", "refrain") for x in st.map("refrain").get("at") or []]
    if len(uses) < 3:
        warn("refrain: ใช้น้อยกว่า 3 ครั้ง")
    ascending([(f"refrain ครั้งที่ {i}", x) for i, x in enumerate(uses, 1)])

    last = None
    rows = [(st.at(x.get("at"), "clock"), x) for x in st.list("clock")]
    for t, x in sorted((r for r in rows if r[0] is not None), key=lambda r: r[0]):
        m = re.fullmatch(r"d(\d+) ([01]\d|2[0-3]):([0-5]\d)", str(x.get("story")))
        if not m:
            err(f'clock: ต้องเขียนแบบ "d1 23:40" แต่ได้ {x.get("story")!r}')
            continue
        now = (int(m[1]) * 24 + int(m[2])) * 60 + int(m[3])
        if x.get("flashback"):
            continue
        if last and now < last[0]:
            err(f"clock: {x['story']} ({x['at']}) ย้อนกลับไปก่อน {last[1]} ถ้าตั้งใจให้ใส่ flashback: true")
        last = (now, x["story"])
    n = len(d.get("devices") or [])
    if n and not 3 <= n <= 5:
        warn(f"devices: มี {n} อย่าง แนะนำ 3–5")


def check_script(st, root, ep, write_md):
    path = root / f"ep{ep:02d}" / "script.yaml"
    s = load(path)
    tag = f"ep{ep:02d}"
    if s.get("ep") != ep:
        err(f"{tag}: ep ในไฟล์เป็น {s.get('ep')!r}")
    lines = s.get("lines") or []
    if not lines or any(not isinstance(L, dict) for L in lines):
        err(f"{tag}: lines ต้องเป็นรายการของบรรทัดบท")
        return
    placeholders(lines, f"{tag}.lines")
    tg = st.map("targets")
    cps, sp_target = float(tg.get("chars_per_s") or 15), float(tg.get("speech_pct") or 62)
    t = speech = chars = 0.0
    found, md = [], [f"# ตอนที่ {ep}: " + next((str(e.get("title")) for e in st.eps if e.get("n") == ep), ""),
                     "", "> สร้างจาก script.yaml ห้ามแก้ไฟล์นี้ตรงๆ เวลาเป็นค่าประมาณ", "",
                     "| # | เวลา | ผู้พูด | บท | ภาพ | การ์ด / เสียง |", "|---|---|---|---|---|---|"]
    cell = lambda x: str(x or "").replace("|", "/").replace("\n", " ")
    for i, L in enumerate(lines, 1):
        text = L.get("text") or ""
        n = nchars(text)
        dur = n / cps
        try:
            extra = float(L.get("pause_after_s") or 0) + float(L.get("hold_s") or 0)
        except (TypeError, ValueError):
            err(f"{tag} บรรทัด {i}: pause_after_s และ hold_s ต้องเป็นตัวเลข")
            extra = 0
        if not text and not L.get("hold_s"):
            err(f"{tag} บรรทัด {i}: ไม่มีบทพูด ต้องใส่ hold_s")
        if not L.get("visual"):
            err(f"{tag} บรรทัด {i}: ไม่มี visual")
        if n > 90:
            warn(f"{tag} บรรทัด {i}: ยาว {n} ตัวอักษร (ราว {dur:.0f} วิ) ควรแบ่ง")
        found += [(str(m).replace(" ", ""), t, t + dur + extra, i) for m in L.get("marks") or []]
        side = " · ".join(cell(x) for x in (L.get("card"), L.get("sfx")) if x)
        md.append(f"| {i} | {mmss(t)} | {cell(L.get('speaker'))} | {cell(text) or '(เงียบ)'} | {cell(L.get('visual'))} | {side} |")
        t, speech, chars = t + dur + extra, speech + dur, chars + n

    want, goal = list(st.expect.get(ep, [])), st.dur.get(ep, 0)
    for m, a, b, i in found:
        near = sorted((max(a - x[1], x[1] - b, 0), k) for k, x in enumerate(want) if x[0] == m)
        if not near:
            err(f"{tag} บรรทัด {i}: mark {m} ไม่มีในโครงของตอนนี้ (หรือซ้ำเกินโครง)")
            continue
        off, k = near[0]
        _, plan = want.pop(k)
        if off > DRIFT_S:
            warn(f"{tag} บรรทัด {i}: {m} อยู่ราว {mmss(a)} แต่โครงวางไว้ {mmss(plan)}")
    for m, plan in want:
        err(f"{tag}: โครงวาง {m} ไว้ที่ {mmss(plan)} แต่ไม่มีในบท")

    pct = 100 * speech / t if t else 0
    print(f"{tag}: {len(lines)} บรรทัด {int(chars):,} ตัวอักษร ราว {mmss(t)} (เป้า {mmss(goal)}) พูด {pct:.0f}%")
    if goal and abs(t - goal) > goal * LENGTH_TOL:
        err(f"{tag}: ราว {mmss(t)} ห่างจากเป้า {mmss(goal)} เกิน {LENGTH_TOL:.0%}")
    if abs(pct - sp_target) > 12:
        warn(f"{tag}: เสียงพูด {pct:.0f}% ของเวลา เป้า {sp_target:.0f}%")
    if write_md:
        path.with_name("script.md").write_text("\n".join(md) + "\n", encoding="utf-8")
        print(f"เขียน {path.with_name('script.md')}")


def main():
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("story", type=Path)
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--ep", type=int)
    g.add_argument("--all", action="store_true")
    ap.add_argument("--write-md", action="store_true")
    a = ap.parse_args()
    st = Story(load(a.story / "story.yaml"))
    check_plan(st)
    for ep in sorted(st.dur) if a.all else [a.ep] if a.ep else []:
        if ep not in st.dur:
            err(f"ไม่มีตอน {ep} ใน story.yaml")
            continue
        check_script(st, a.story, ep, a.write_md)
    for m in ERR:
        print("ERROR", m)
    for m in WARN:
        print("WARN ", m)
    print(f"สรุป: {len(ERR)} ERROR, {len(WARN)} WARN")
    return 1 if ERR else 0


if __name__ == "__main__":
    sys.exit(main())
