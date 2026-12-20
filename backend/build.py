#!/usr/bin/env python3
"""
LearnNest build script
======================

What it does (in order):
  1. Reads every activity file in data/activities/*.txt (a simple, human-friendly
     text format that teachers can edit without knowing JSON).
  2. Validates every activity: all required fields, list lengths (e.g. 6-10 steps),
     allowed subjects and age bands, unique ids, and the library-wide rules
     (>= 120 activities, >= 10 per subject, >= 16 Social, Digital only for ages 9+,
     even spread across the four age bands).
  3. Writes activities.csv (UTF-8 with BOM so Excel shows Urdu correctly).
  4. Assembles ONE self-contained index.html from src/template.html, src/styles.css,
     src/js/*.js (joined in order), the activity data and the survey data, and writes a strict
     Content-Security-Policy that uses SHA-256 hashes of the inline script and style.

Usage:
  python build.py                      # build with data/survey_placeholder.json
  python build.py --survey survey_for_app.json   # embed real survey results
  python build.py --check              # validate only, write nothing

Only the Python standard library is used.
"""
from __future__ import annotations

import argparse
import base64
import csv
import hashlib
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ACTIVITY_DIR = ROOT / "data" / "activities"
SRC = ROOT / "src"

SUBJECTS = ["social", "math", "science", "deen", "urdu", "english",
            "motor", "cognitive", "creativity", "life", "digital"]
SUBJECT_NAMES = {
    "social": "Social & Communication", "math": "Mathematics", "science": "Science",
    "deen": "Deen / Islamic Studies", "urdu": "Urdu", "english": "English",
    "motor": "Motor Skills", "cognitive": "Cognitive Skills", "creativity": "Creativity",
    "life": "Life Skills", "digital": "Digital Literacy",
}
BANDS = ["3-5", "6-8", "9-12", "13-15"]

# key in the text file -> (min items, max items)
LIST_FIELDS = {"materials": (1, 8), "prepare": (2, 4), "steps": (6, 10),
               "script": (3, 5), "talk": (2, 3)}
TEXT_FIELDS = ["title", "subject", "band", "minutes", "screen", "why", "goal",
               "easier", "harder", "safety", "success"]

CHART_JS_HOST = "https://cdn.jsdelivr.net"


# --------------------------------------------------------------------------- parsing
def parse_file(path: Path) -> list[dict]:
    """Parse one activity text file into a list of raw dicts."""
    activities: list[dict] = []
    current: dict | None = None
    list_key: str | None = None
    for lineno, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line = raw.rstrip()
        if not line.strip() or line.lstrip().startswith("#") and not line.startswith("##"):
            continue
        if line.startswith("## "):
            current = {"id": line[3:].strip(), "_where": f"{path.name}:{lineno}"}
            activities.append(current)
            list_key = None
            continue
        if current is None:
            raise ValueError(f"{path.name}:{lineno}: text before the first '## ID' line")
        if line.startswith("- "):
            if list_key is None:
                raise ValueError(f"{path.name}:{lineno}: list item without a list key")
            current[list_key].append(line[2:].strip())
            continue
        m = re.match(r"^([a-z]+):\s*(.*)$", line)
        if not m:
            raise ValueError(f"{path.name}:{lineno}: cannot read line: {line!r}")
        key, value = m.group(1), m.group(2).strip()
        if key in LIST_FIELDS:
            if value:
                raise ValueError(f"{path.name}:{lineno}: '{key}:' must be followed by '- ' lines")
            current[key] = []
            list_key = key
        else:
            current[key] = value
            list_key = None
    return activities


def split_pair(value: str) -> tuple[str, str]:
    """'English | Urdu' -> ('English', 'Urdu')."""
    if "|" not in value:
        return value.strip(), ""
    left, right = value.split("|", 1)
    return left.strip(), right.strip()


# --------------------------------------------------------------------------- validation
def validate(raw: list[dict]) -> tuple[list[dict], list[str]]:
    """Return (clean activities for the app, list of error messages)."""
    errors: list[str] = []
    out: list[dict] = []
    seen: set[str] = set()
    for a in raw:
        where = f"{a.get('id', '?')} ({a.get('_where')})"
        if not re.fullmatch(r"[A-Z]{3}-\d{2}", a.get("id", "")):
            errors.append(f"{where}: id must look like ABC-01")
        if a.get("id") in seen:
            errors.append(f"{where}: duplicate id")
        seen.add(a.get("id"))
        for f in TEXT_FIELDS:
            if not a.get(f):
                errors.append(f"{where}: missing '{f}'")
        for f, (lo, hi) in LIST_FIELDS.items():
            items = a.get(f)
            if not isinstance(items, list):
                errors.append(f"{where}: missing list '{f}'")
            elif not lo <= len(items) <= hi:
                errors.append(f"{where}: '{f}' has {len(items)} items, needs {lo}-{hi}")
        if errors and errors[-1].startswith(where):
            continue
        if a["subject"] not in SUBJECTS:
            errors.append(f"{where}: unknown subject {a['subject']!r}")
        if a["band"] not in BANDS:
            errors.append(f"{where}: unknown band {a['band']!r}")
        if a["subject"] == "digital" and a["band"] in ("3-5", "6-8"):
            errors.append(f"{where}: Digital Literacy is for ages 9+ only")
        if not a["minutes"].isdigit() or not 5 <= int(a["minutes"]) <= 240:
            errors.append(f"{where}: minutes must be 5-240")
        if a["screen"] not in ("yes", "no"):
            errors.append(f"{where}: screen must be yes or no")
        title, title_ur = split_pair(a["title"])
        goal, goal_ur = split_pair(a["goal"])
        if not title_ur or not goal_ur:
            errors.append(f"{where}: title and goal need an Urdu part after '|'")
        materials = []
        for m in a["materials"]:
            item, sub = split_pair(m)
            if not sub:
                errors.append(f"{where}: material {item!r} needs a cheap substitute after '|'")
            materials.append({"item": item, "sub": sub})
        text_blob = json.dumps(a, ensure_ascii=False)
        if "<" in text_blob or ">" in text_blob:
            errors.append(f"{where}: '<' or '>' are not allowed in activity text")
        out.append({
            "id": a["id"], "title": title, "titleUr": title_ur,
            "subject": a["subject"], "ageBand": a["band"],
            "duration": int(a["minutes"]) if a["minutes"].isdigit() else 0,
            "screen": a["screen"] == "yes",
            "whyItMatters": a["why"], "learningGoal": goal, "learningGoalUr": goal_ur,
            "materials": materials, "prepare": a["prepare"], "steps": a["steps"],
            "parentScript": a["script"], "easier": a["easier"], "harder": a["harder"],
            "safety": a["safety"], "successSigns": a["success"], "talkAbout": a["talk"],
        })

    # Library-wide rules
    by_subject = Counter(x["subject"] for x in out)
    by_band = Counter(x["ageBand"] for x in out)
    if len(out) < 120:
        errors.append(f"library has {len(out)} activities, needs at least 120")
    for s in SUBJECTS:
        need = 16 if s == "social" else 10
        if by_subject[s] < need:
            errors.append(f"subject {s} has {by_subject[s]} activities, needs at least {need}")
    if by_subject["social"] < max(v for k, v in by_subject.items() if k != "social"):
        errors.append("Social & Communication must be the largest subject")
    if by_band and max(by_band.values()) - min(by_band.values()) > 3:
        errors.append(f"age bands are not evenly spread: {dict(by_band)}")
    return out, errors


def summary_table(acts: list[dict]) -> str:
    grid = defaultdict(Counter)
    for a in acts:
        grid[a["subject"]][a["ageBand"]] += 1
    lines = [f"{'Subject':<26}" + "".join(f"{b:>7}" for b in BANDS) + "  Total"]
    for s in SUBJECTS:
        row = grid[s]
        lines.append(f"{SUBJECT_NAMES[s]:<26}" + "".join(f"{row[b]:>7}" for b in BANDS)
                     + f"  {sum(row.values()):>5}")
    band_tot = Counter(a["ageBand"] for a in acts)
    lines.append(f"{'TOTAL':<26}" + "".join(f"{band_tot[b]:>7}" for b in BANDS) + f"  {len(acts):>5}")
    return "\n".join(lines)


# --------------------------------------------------------------------------- outputs
def write_csv(acts: list[dict], path: Path) -> None:
    """Spreadsheet-friendly CSV: one row per activity, lists joined with ' | '."""
    cols = ["id", "title", "title_urdu", "subject", "age_band", "duration_min", "screen",
            "why_it_matters", "learning_goal", "learning_goal_urdu", "materials",
            "prepare", "steps", "parent_script", "easier", "harder", "safety",
            "success_signs", "talk_about"]
    with path.open("w", encoding="utf-8-sig", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(cols)
        for a in acts:
            w.writerow([
                a["id"], a["title"], a["titleUr"], SUBJECT_NAMES[a["subject"]], a["ageBand"],
                a["duration"], "yes" if a["screen"] else "no", a["whyItMatters"],
                a["learningGoal"], a["learningGoalUr"],
                " | ".join(f"{m['item']} (or: {m['sub']})" for m in a["materials"]),
                " | ".join(a["prepare"]),
                " | ".join(f"{i}. {s}" for i, s in enumerate(a["steps"], 1)),
                " | ".join(a["parentScript"]), a["easier"], a["harder"], a["safety"],
                a["successSigns"], " | ".join(a["talkAbout"]),
            ])


def json_for_html(data) -> str:
    """JSON that is safe inside a <script type="application/json"> block."""
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    return text.replace("</", "<\\/").replace("<!--", "<\\!--")


def sha256_b64(text: str) -> str:
    return base64.b64encode(hashlib.sha256(text.encode("utf-8")).digest()).decode()


def validate_survey(data: dict) -> list[str]:
    errs = []
    if not isinstance(data, dict) or not isinstance(data.get("charts"), list):
        return ["survey JSON must be an object with a 'charts' list"]
    for i, ch in enumerate(data["charts"]):
        if ch.get("type") not in ("bar", "hbar", "pie", "doughnut"):
            errs.append(f"chart {i}: type must be bar, hbar, pie or doughnut")
        if len(ch.get("labels", [])) != len(ch.get("values", [])):
            errs.append(f"chart {i}: labels and values must have the same length")
    return errs


def build_html(acts: list[dict], survey: dict) -> str:
    template = (SRC / "template.html").read_text(encoding="utf-8")
    css = (SRC / "styles.css").read_text(encoding="utf-8")
    # The app code lives in numbered section files (01-data.js ... 09-startup.js)
    # and is joined in order, so the start-up code always runs last.
    parts = sorted((SRC / "js").glob("*.js"))
    if not parts:
        raise SystemExit("no JavaScript files found in src/js/")
    js = "\n\n".join(f.read_text(encoding="utf-8").strip() for f in parts)
    # The inline <style> and <script> text must match byte-for-byte what we hash.
    css_block = "\n" + css.strip() + "\n"
    js_block = "\n" + js.strip() + "\n"
    csp = "; ".join([
        "default-src 'none'",
        f"script-src 'sha256-{sha256_b64(js_block)}' {CHART_JS_HOST}",
        f"style-src 'sha256-{sha256_b64(css_block)}'",
        "img-src data:",
        "font-src 'none'",
        "connect-src 'none'",
        "media-src 'none'",
        "object-src 'none'",
        "frame-src 'none'",
        "worker-src 'none'",
        "manifest-src 'none'",
        "form-action 'none'",
        "base-uri 'none'",
    ])
    html = template
    for placeholder, value in {
        "{{CSP}}": csp,
        "{{STYLE}}": css_block,
        "{{ACTIVITY_DATA}}": json_for_html(acts),
        "{{SURVEY_DATA}}": json.dumps(survey, ensure_ascii=False, indent=1).replace("</", "<\\/"),
        "{{BUILD_INFO}}": f"{len(acts)} activities",
    }.items():
        if placeholder not in html:
            raise SystemExit(f"template is missing {placeholder}")
        html = html.replace(placeholder, value)
    # Insert the script last so nothing above can change its text (and its hash).
    if html.count("{{SCRIPT}}") != 1:
        raise SystemExit("template must contain {{SCRIPT}} exactly once")
    html = html.replace("{{SCRIPT}}", js_block)
    return html


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--survey", type=Path, default=ROOT / "data" / "survey_placeholder.json",
                    help="survey JSON to embed as SURVEY_DATA (default: placeholder data)")
    ap.add_argument("--check", action="store_true", help="validate only, do not write files")
    ap.add_argument("--out", type=Path, default=ROOT, help="output folder (default: project root)")
    args = ap.parse_args()

    files = sorted(ACTIVITY_DIR.glob("*.txt"))
    raw = [a for f in files for a in parse_file(f)]
    acts, errors = validate(raw)
    survey = json.loads(args.survey.read_text(encoding="utf-8"))
    errors += [f"survey: {e}" for e in validate_survey(survey)]

    print(f"Read {len(raw)} activities from {len(files)} files.\n")
    print(summary_table(acts))
    if errors:
        print(f"\n{len(errors)} problem(s) found:")
        for e in errors:
            print("  -", e)
        return 1
    print("\nAll activity checks passed.")
    if args.check:
        return 0

    args.out.mkdir(parents=True, exist_ok=True)
    write_csv(acts, args.out / "activities.csv")
    html = build_html(acts, survey)
    (args.out / "index.html").write_text(html, encoding="utf-8")
    print(f"Wrote {args.out / 'index.html'} ({len(html.encode()) // 1024} KB)")
    print(f"Wrote {args.out / 'activities.csv'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
