#!/usr/bin/env python3
"""Check every exam's data before publishing.

Usage (from the project folder):
    python3 tools/validate_sets.py            # all exams in data/exams.json
    python3 tools/validate_sets.py ctet-p1    # one exam

Layout: data/exams.json lists the exams; each one lives in data/exams/<id>/ with
exam.json, concepts.json, practice-pool.json, notes.json (optional) and sets/.
"""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
RESERVED_SET_IDS = {"mock", "weak"}
errors = []

def err(msg): errors.append(msg)
def load(path): return json.loads(path.read_text(encoding="utf-8"))

def check_question(q, where, concepts, sections, seen):
    qid = q.get("id")
    if not qid: err(f"{where}: question without id"); return
    # A compilation set (e.g. pyq_common) may repeat a question from another set under the same id, so
    # progress and the mock count it as one question; it must then be an exact copy.
    if qid in seen and seen[qid][1] != q: err(f"{where}: duplicate id {qid} with different content (also in {seen[qid][0]})")
    seen.setdefault(qid, (where, q))
    if q.get("section") not in sections: err(f"{where}/{qid}: section must be one of {sorted(sections)} (from exam.json)")
    if q.get("concept") not in concepts: err(f"{where}/{qid}: concept '{q.get('concept')}' is not in concepts.json")
    for k in ("q", "options", "explain"):
        if not isinstance(q.get(k), dict) or "en" not in q[k]:
            err(f"{where}/{qid}: '{k}' needs at least an 'en' value (and ideally 'hi')")
    opts = q.get("options", {})
    lens = {lang: len(v) for lang, v in opts.items() if isinstance(v, list)}
    if len(set(lens.values())) > 1: err(f"{where}/{qid}: option lists have different lengths {lens}")
    n = next(iter(lens.values()), 0)
    if n < 2: err(f"{where}/{qid}: needs at least 2 options")
    a = q.get("answer")
    if not isinstance(a, int) or not (0 <= a < n): err(f"{where}/{qid}: 'answer' must be the 0-based index of the right option")

def check_exam(exam_id):
    d = DATA / "exams" / exam_id
    tag = f"[{exam_id}]"
    if not (d / "exam.json").exists(): err(f"{tag} data/exams/{exam_id}/exam.json is missing"); return None
    exam = load(d / "exam.json")
    if exam.get("id") != exam_id: err(f"{tag} exam.json id '{exam.get('id')}' does not match its folder")
    sections = {s.get("id") for s in exam.get("sections", []) if isinstance(s, dict)}
    if not sections: err(f"{tag} exam.json needs a 'sections' list"); return None
    for p in (exam.get("mock") or {}).get("pattern", []):
        if p.get("section") not in sections: err(f"{tag} mock pattern uses unknown section '{p.get('section')}'")
    concepts = load(d / "concepts.json")
    for cid, c in concepts.items():
        if c.get("section") not in sections: err(f"{tag} concept '{cid}' has section '{c.get('section')}' not in exam.json")
    index = load(d / "sets" / "index.json")
    seen = {}
    for meta in index["sets"]:
        if meta["id"] in RESERVED_SET_IDS: err(f"{tag} set id '{meta['id']}' is reserved")
        f = d / "sets" / meta["file"]
        if not f.exists(): err(f"{tag} index.json lists {meta['file']} but the file is missing"); continue
        s = load(f)
        if s.get("id") != meta["id"]: err(f"{tag} {meta['file']}: id '{s.get('id')}' does not match index.json '{meta['id']}'")
        if len(s.get("questions", [])) != meta.get("count"): err(f"{tag} {meta['file']}: has {len(s.get('questions', []))} questions but index.json says {meta.get('count')}")
        for q in s.get("questions", []): check_question(q, f"{tag} {meta['file']}", concepts, sections, seen)
    pool = load(d / "practice-pool.json")
    for q in pool["questions"]: check_question(q, f"{tag} practice-pool.json", concepts, sections, seen)
    if (d / "banks.json").exists():   # subject-wise past-paper banks: ids of questions in the sets
        banks = load(d / "banks.json")
        sits = {x.get("id") for x in banks.get("sittings", [])}
        for b in banks.get("subjects", []):
            if b.get("section") not in sections: err(f"{tag} banks.json: unknown section '{b.get('section')}'")
            if b.get("count") != len(b.get("items", [])): err(f"{tag} banks.json {b.get('section')}: count does not match items")
            for i in b.get("items", []):
                q = seen.get(i.get("id"), (None, None))[1]
                if not q: err(f"{tag} banks.json: question {i.get('id')} is not in any set"); continue
                if q.get("section") != b.get("section"): err(f"{tag} banks.json: {i['id']} is in bank {b.get('section')} but its section is {q.get('section')}")
                if i.get("src") not in sits: err(f"{tag} banks.json: {i['id']} has unknown sitting {i.get('src')}")
    return f"{exam_id}: {len(index['sets'])} sets, {len(seen)} questions, {len(concepts)} concepts"

def main():
    exams = load(DATA / "exams.json")
    ids = [e["id"] for e in exams.get("exams", [])]
    if exams.get("defaultExam") not in ids: err(f"exams.json defaultExam '{exams.get('defaultExam')}' is not in its list")
    wanted = sys.argv[1:] or [e["id"] for e in exams.get("exams", []) if e.get("live", True)]
    summary = [s for s in (check_exam(i) for i in wanted) if s]
    if errors:
        print("Problems found:"); [print(" -", e) for e in errors]; sys.exit(1)
    print("OK: " + "; ".join(summary))

if __name__ == "__main__":
    main()
