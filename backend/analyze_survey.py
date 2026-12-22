#!/usr/bin/env python3
"""
analyze_survey.py: turn parent-survey answers (CSV) into charts for LearnNest.

Standard library only. Typical use:

    python3 analyze_survey.py --make-sample            # make clearly-labelled PLACEHOLDER CSVs to try it
    python3 analyze_survey.py data/sample_survey_responses.csv --feedback data/sample_feedback.csv
    python3 analyze_survey.py my_real_survey.csv --feedback learnnest_feedback_2026-12-20.csv

Outputs (in the project folder unless --out is given):
    survey_for_app.json   import it in LearnNest: More > Project Report > "Import survey JSON"
                          (or rebuild with: python3 build.py --survey survey_for_app.json)
    survey_summary.md     plain-language summary with tables and limitations

Privacy and ethics built in:
  * Rows without consent ("consent" column not yes) are dropped.
  * Columns that could identify a person (name, email, phone, address, ...) are
    dropped before anything is counted, and never written anywhere.
  * Free-text answers and comments are NOT copied into the outputs: only their count.
  * If the input is marked as placeholder (first line "# PLACEHOLDER") or --placeholder
    is given, the JSON says "placeholder": true and the app shows a red warning banner.

Expected survey columns (header names are matched loosely, case does not matter):
    consent, child_age, biggest_challenge, social_worry, help_subjects (several, separated
    by ';'), planning_time. Extra columns are ignored.
Feedback CSV = the file LearnNest exports (Parent Settings > Export feedback as CSV).
"""
from __future__ import annotations

import argparse
import csv
import json
import random
import re
import statistics
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent

IDENTIFYING = re.compile(r"name|e-?mail|phone|mobile|whats ?app|address|contact|cnic|\bip\b|ip_address|city|school", re.I)
ALIASES = {
    "consent": ["consent", "i agree", "agree", "permission"],
    "child_age": ["child_age", "child age", "age of child", "age"],
    "biggest_challenge": ["biggest_challenge", "biggest challenge", "challenge"],
    "social_worry": ["social_worry", "social worry", "social development", "social"],
    "help_subjects": ["help_subjects", "help subjects", "subjects", "subject"],
    "planning_time": ["planning_time", "planning time", "time spent planning", "planning"],
}
YES = {"yes", "y", "true", "1", "agree", "i agree", "ha", "haan", "جی", "ہاں"}
SOCIAL_ORDER = ["Yes", "Sometimes", "No"]
PLANNING_ORDER = ["Under 30 min", "30-60 min", "1-2 hours", "Over 2 hours"]
BANDS = [("3-5", 3, 5), ("6-8", 6, 8), ("9-12", 9, 12), ("13-15", 13, 15)]
CHALLENGES = ["Planning a balanced week", "Finding age-right activities", "Keeping my child motivated",
              "Social skills and friends", "Too much screen time", "Not enough time"]
SUBJECTS = ["Social", "Maths", "Urdu", "English", "Science", "Deen", "Life skills", "Motor", "Creativity", "Thinking", "Digital"]


# ---------------------------------------------------------------- reading
def read_csv(path: Path) -> tuple[list[dict], bool]:
    """Read a CSV (UTF-8 with or without BOM). Lines starting with '#' are comments.
    Returns (rows, placeholder_marker_found)."""
    text = path.read_text(encoding="utf-8-sig")
    lines = text.splitlines()
    placeholder = any(l.strip().upper().startswith("# PLACEHOLDER") for l in lines[:5])
    data = [l for l in lines if not l.lstrip().startswith("#")]
    rows = list(csv.DictReader(data))
    return rows, placeholder


def clean(value: str, limit: int = 80) -> str:
    """Same idea as the app: strip < > and control characters, collapse spaces, limit length."""
    s = re.sub(r"[<>\x00-\x1f\x7f-\x9f‪-‮⁦-⁩﻿]", " ", str(value or ""))
    s = re.sub(r"\s+", " ", s).strip()
    return s[:limit]


def find_columns(headers: list[str]) -> dict[str, str]:
    found = {}
    norm = {h: h.strip().lower().replace("_", " ") for h in headers}
    for key, names in ALIASES.items():
        for name in names:
            match = next((h for h, n in norm.items() if n == name.replace("_", " ")), None) \
                or next((h for h, n in norm.items() if name.replace("_", " ") in n and not IDENTIFYING.search(n)), None)
            if match and match not in found.values():
                found[key] = match
                break
    return found


def anonymise(rows: list[dict]) -> tuple[list[dict], list[str]]:
    if not rows:
        return rows, []
    dropped = [h for h in rows[0].keys() if h and IDENTIFYING.search(h)]
    return [{k: v for k, v in r.items() if k not in dropped} for r in rows], dropped


# ---------------------------------------------------------------- counting
def counter_in_order(values: list[str], order: list[str]) -> tuple[list[str], list[int]]:
    c = Counter(values)
    labels = [o for o in order if c.get(o)] + sorted(k for k in c if k not in order)
    return labels, [c[l] for l in labels]


def canonical(value: str, options: list[str]) -> str:
    v = clean(value).lower()
    for o in options:
        if v == o.lower() or v.startswith(o.lower()[:10]):
            return o
    return clean(value).capitalize() if value else ""


def band_of(age_text: str) -> str:
    try:
        age = int(float(age_text))
    except (TypeError, ValueError):
        return ""
    for name, lo, hi in BANDS:
        if lo <= age <= hi:
            return name
    return ""


def analyse_survey(rows: list[dict]) -> dict:
    cols = find_columns(list(rows[0].keys())) if rows else {}
    total = len(rows)
    if "consent" in cols:
        rows = [r for r in rows if clean(r.get(cols["consent"])).lower() in YES]
    no_consent = total - len(rows)
    get = lambda r, k: clean(r.get(cols[k], "")) if k in cols else ""

    charts = []
    challenge = [canonical(get(r, "biggest_challenge"), CHALLENGES) for r in rows]
    challenge = [c for c in challenge if c]
    if challenge:
        c = Counter(challenge).most_common(8)
        charts.append({"id": "challenge", "type": "hbar", "title": "Biggest homeschooling challenge", "unit": "parents",
                       "labels": [k for k, _ in c], "values": [v for _, v in c]})
    social = [canonical(get(r, "social_worry"), SOCIAL_ORDER) for r in rows]
    social = [s for s in social if s]
    if social:
        labels, values = counter_in_order(social, SOCIAL_ORDER)
        charts.append({"id": "social", "type": "doughnut", "title": "Do you worry about your child's social development?",
                       "unit": "parents", "labels": labels, "values": values})
    subjects = []
    for r in rows:
        parts = re.split(r"[;,/]", get(r, "help_subjects"))
        subjects += sorted({canonical(p, SUBJECTS) for p in parts if clean(p)})
    if subjects:
        c = Counter(subjects).most_common(10)
        charts.append({"id": "subjects", "type": "bar", "title": "Subjects parents want the most help with",
                       "unit": "parents (could pick several)", "labels": [k for k, _ in c], "values": [v for _, v in c]})
    planning = [canonical(get(r, "planning_time"), PLANNING_ORDER) for r in rows]
    planning = [p for p in planning if p]
    if planning:
        labels, values = counter_in_order(planning, PLANNING_ORDER)
        charts.append({"id": "planning_time", "type": "bar", "title": "Time spent planning each week", "unit": "parents",
                       "labels": labels, "values": values})
    bands = [band_of(get(r, "child_age")) for r in rows]
    bands = [b for b in bands if b]
    if bands:
        labels, values = counter_in_order(bands, [b[0] for b in BANDS])
        charts.append({"id": "age_band", "type": "bar", "title": "Age band of the child", "unit": "children",
                       "labels": ["Ages " + l for l in labels], "values": values})
    return {"respondents": len(rows), "no_consent": no_consent, "charts": charts, "columns": cols}


def analyse_feedback(rows: list[dict]) -> dict:
    ratings = []
    for r in rows:
        try:
            v = int(float(clean(r.get("app_rating", ""))))
        except ValueError:
            continue
        if 1 <= v <= 5:
            ratings.append(v)
    def dist(col, order, names):
        c = Counter(clean(r.get(col, "")).lower() for r in rows)
        return [names[o] for o in order], [c.get(o, 0) for o in order]
    charts = []
    if ratings:
        c = Counter(ratings)
        charts.append({"id": "fb_rating", "type": "bar", "title": "App feedback: star rating", "unit": "answers",
                       "labels": [f"{n} star" + ("s" if n > 1 else "") for n in range(1, 6)], "values": [c.get(n, 0) for n in range(1, 6)]})
    ease_l, ease_v = dist("easy_to_use", ["very_easy", "okay", "hard"], {"very_easy": "Very easy", "okay": "Okay", "hard": "Hard"})
    if sum(ease_v):
        charts.append({"id": "fb_ease", "type": "doughnut", "title": "App feedback: how easy was it?", "unit": "answers", "labels": ease_l, "values": ease_v})
    clar_l, clar_v = dist("instructions_clear", ["yes", "mostly", "no"], {"yes": "Yes", "mostly": "Mostly", "no": "No"})
    again_l, again_v = dist("use_again", ["yes", "maybe", "no"], {"yes": "Yes", "maybe": "Maybe", "no": "No"})
    if sum(again_v):
        charts.append({"id": "fb_again", "type": "doughnut", "title": "App feedback: would use it again", "unit": "answers", "labels": again_l, "values": again_v})
    comments = sum(1 for r in rows if clean(r.get("comment", "")))
    return {
        "responses": len(rows), "ratings": ratings,
        "mean": round(statistics.mean(ratings), 2) if ratings else None,
        "median": statistics.median(ratings) if ratings else None,
        "clarity": dict(zip(clar_l, clar_v)), "ease": dict(zip(ease_l, ease_v)), "again": dict(zip(again_l, again_v)),
        "comments": comments, "charts": charts,
    }


# ---------------------------------------------------------------- output
def md_table(labels, values, unit) -> str:
    total = sum(values) or 1
    lines = [f"| Answer | {unit} | % |", "|---|---:|---:|"]
    lines += [f"| {l} | {v} | {round(v / total * 100)}% |" for l, v in zip(labels, values)]
    return "\n".join(lines)


def write_outputs(survey: dict, feedback: dict | None, placeholder: bool, out: Path, source_name: str, dropped: list[str]) -> None:
    charts = survey["charts"] + (feedback["charts"] if feedback else [])
    note = "PLACEHOLDER: made-up sample data, not real results. " if placeholder else ""
    data = {
        "placeholder": placeholder,
        "title": ("Parent survey (PLACEHOLDER sample data)" if placeholder else "Parent survey results"),
        "source": f"{note}Made with analyze_survey.py from {source_name}. Identifying columns removed; only counts are included.",
        "collected": "sample" if placeholder else "",
        "respondents": survey["respondents"],
        "notes": "Small, self-selected sample: results describe these parents only." ,
        "charts": charts,
    }
    (out / "survey_for_app.json").write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    md = [f"# Survey summary{' (PLACEHOLDER DATA)' if placeholder else ''}", ""]
    if placeholder:
        md += ["> **Warning:** these numbers come from made-up sample data. Do not report them as findings.", ""]
    md += [f"- Input file: `{source_name}`",
           f"- Responses used: **{survey['respondents']}** (dropped {survey['no_consent']} without consent)",
           f"- Identifying columns removed before analysis: {', '.join(dropped) if dropped else 'none found'}",
           f"- Columns recognised: {', '.join(f'{k} = {v}' for k, v in survey['columns'].items()) or 'none'}", ""]
    for ch in survey["charts"]:
        md += [f"## {ch['title']}", "", md_table(ch["labels"], ch["values"], ch["unit"]), ""]
        top = max(range(len(ch["values"])), key=lambda i: ch["values"][i])
        md += [f"Most common answer: **{ch['labels'][top]}** ({ch['values'][top]} of {sum(ch['values'])}).", ""]
    if feedback:
        md += ["## App feedback (from the LearnNest feedback card)", "",
               f"- Feedback answers: **{feedback['responses']}**",
               f"- Star rating: mean **{feedback['mean']}**, median **{feedback['median']}** (1 to 5)" if feedback["ratings"] else "- No star ratings",
               f"- Easy to use: {feedback['ease']}",
               f"- Instructions clear: {feedback['clarity']}",
               f"- Would use again: {feedback['again']}",
               f"- Written comments: {feedback['comments']} (not copied here, to protect anonymity: read them yourself)", ""]
    md += ["## Limitations", "",
           "- The sample is small and self-selected (parents who chose to answer), so it does not represent all parents.",
           "- Answers are self-reported; people may answer in the way they think is expected.",
           "- Percentages are rounded and may not add up to exactly 100.",
           "- Only counts are reported. No individual answer can be traced back to a person.", ""]
    (out / "survey_summary.md").write_text("\n".join(md), encoding="utf-8")


# ---------------------------------------------------------------- sample data
def make_sample(folder: Path, seed: int = 7) -> None:
    rnd = random.Random(seed)
    folder.mkdir(parents=True, exist_ok=True)
    rows = []
    for i in range(40):
        rows.append({
            "timestamp": f"2026-11-{rnd.randint(1, 28):02d}",
            "parent_name": f"Sample Parent {i + 1}",          # identifying: removed by the analysis
            "email": f"sample{i + 1}@example.invalid",          # identifying: removed by the analysis
            "consent": "yes" if i < 38 else "no",
            "child_age": rnd.randint(3, 15),
            "biggest_challenge": rnd.choices(CHALLENGES[:5], weights=[14, 11, 8, 5, 2])[0],
            "social_worry": rnd.choices(SOCIAL_ORDER, weights=[18, 15, 7])[0],
            "help_subjects": ";".join(sorted(rnd.sample(SUBJECTS[:8], rnd.randint(1, 3)))),
            "planning_time": rnd.choices(PLANNING_ORDER, weights=[6, 13, 14, 7])[0],
        })
    with open(folder / "sample_survey_responses.csv", "w", newline="", encoding="utf-8") as f:
        f.write("# PLACEHOLDER SAMPLE DATA: made up by analyze_survey.py --make-sample. Not real responses.\n")
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    with open(folder / "sample_feedback.csv", "w", newline="", encoding="utf-8") as f:
        f.write("# PLACEHOLDER SAMPLE DATA: made up, same columns as the LearnNest feedback export.\n")
        w = csv.writer(f)
        w.writerow(["response_id", "date", "app_rating", "easy_to_use", "instructions_clear", "use_again", "comment"])
        for i in range(12):
            w.writerow([i + 1, f"2026-12-{rnd.randint(1, 28):02d}", rnd.choices([3, 4, 5], weights=[2, 5, 5])[0],
                        rnd.choice(["very_easy", "okay", "very_easy"]), rnd.choice(["yes", "mostly", "yes"]),
                        rnd.choice(["yes", "maybe", "yes"]), "sample comment" if i % 4 == 0 else ""])
    print(f"Wrote {folder / 'sample_survey_responses.csv'} and {folder / 'sample_feedback.csv'} (PLACEHOLDER data)")


# ---------------------------------------------------------------- main
def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("survey_csv", nargs="?", type=Path, help="survey answers (CSV)")
    ap.add_argument("--feedback", type=Path, help="feedback CSV exported from LearnNest (optional)")
    ap.add_argument("--out", type=Path, default=ROOT, help="output folder (default: project folder)")
    ap.add_argument("--placeholder", action="store_true", help="mark the output as placeholder data")
    ap.add_argument("--make-sample", action="store_true", help="write PLACEHOLDER sample CSVs into data/")
    args = ap.parse_args()

    if args.make_sample:
        make_sample(ROOT / "data")
        if not args.survey_csv:
            return 0
    if not args.survey_csv:
        ap.error("give a survey CSV file (or --make-sample)")
    if not args.survey_csv.is_file():
        print(f"File not found: {args.survey_csv}", file=sys.stderr)
        return 1

    rows, marker = read_csv(args.survey_csv)
    if not rows:
        print("The survey CSV has no rows.", file=sys.stderr)
        return 1
    rows, dropped = anonymise(rows)
    survey = analyse_survey(rows)
    if not survey["charts"]:
        print("No known columns found. Expected: consent, child_age, biggest_challenge, social_worry, help_subjects, planning_time.", file=sys.stderr)
        return 1
    placeholder = args.placeholder or marker
    feedback = None
    if args.feedback:
        frows, fmarker = read_csv(args.feedback)
        feedback = analyse_feedback(frows)
        placeholder = placeholder or fmarker
    args.out.mkdir(parents=True, exist_ok=True)
    write_outputs(survey, feedback, placeholder, args.out, args.survey_csv.name, dropped)
    print(f"Used {survey['respondents']} responses ({survey['no_consent']} dropped without consent).")
    print(f"Removed identifying columns: {', '.join(dropped) or 'none'}")
    print(f"Wrote {args.out / 'survey_for_app.json'} ({len(survey['charts']) + (len(feedback['charts']) if feedback else 0)} charts"
          f"{', PLACEHOLDER' if placeholder else ''}) and {args.out / 'survey_summary.md'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
