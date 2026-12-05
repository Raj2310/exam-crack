#!/usr/bin/env python3
"""Check question-set files before publishing.

Usage (from the project folder):
    python3 tools/validate_sets.py
"""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
SECTIONS = {"cdp", "maths", "evs", "english", "hindi"}
errors = []

def err(msg): errors.append(msg)

def check_question(q, where, concepts, seen):
    qid = q.get("id")
    if not qid: err(f"{where}: question without id"); return
    if qid in seen: err(f"{where}: duplicate id {qid} (also in {seen[qid]})")
    seen[qid] = where
    if q.get("section") not in SECTIONS: err(f"{where}/{qid}: section must be one of {sorted(SECTIONS)}")
    if q.get("concept") not in concepts: err(f"{where}/{qid}: concept '{q.get('concept')}' is not in data/concepts.json")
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

def main():
    concepts = json.loads((DATA / "concepts.json").read_text(encoding="utf-8"))
    index = json.loads((DATA / "sets" / "index.json").read_text(encoding="utf-8"))
    seen = {}
    for meta in index["sets"]:
        f = DATA / "sets" / meta["file"]
        if not f.exists(): err(f"index.json lists {meta['file']} but the file is missing"); continue
        s = json.loads(f.read_text(encoding="utf-8"))
        if s.get("id") != meta["id"]: err(f"{meta['file']}: id '{s.get('id')}' does not match index.json '{meta['id']}'")
        if len(s.get("questions", [])) != meta.get("count"): err(f"{meta['file']}: has {len(s.get('questions', []))} questions but index.json says {meta.get('count')}")
        for q in s.get("questions", []): check_question(q, meta["file"], concepts, seen)
    pool = json.loads((DATA / "practice-pool.json").read_text(encoding="utf-8"))
    for q in pool["questions"]: check_question(q, "practice-pool.json", concepts, seen)
    if errors:
        print("Problems found:"); [print(" -", e) for e in errors]; sys.exit(1)
    print(f"OK: {len(index['sets'])} sets, {len(seen)} questions, {len(concepts)} concepts.")

if __name__ == "__main__":
    main()
