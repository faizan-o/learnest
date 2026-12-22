# LearnNest 🪺

A simple, warm homeschooling planner for parents of children aged 3 to 15, made for families in Pakistan and anywhere else.
It is **one file**, `index.html`. Double-click it and it opens in your browser. It works offline and needs no account or server.

> **Golden rule:** every screen should make sense to a parent in 5 seconds. The app has four tabs, big buttons, plain words and one main action per screen. Anything advanced is under **More**.

---

## For parents: how to use it

1. **Open** `index.html` by double-clicking it. Chrome, Edge or another Chromium browser is recommended, because that is what was tested.
2. **Welcome (3 steps):** type your child's nickname, tap their age (the age group shows automatically), and tick what they enjoy.
3. **Home:** shows today's activities as big cards. Tap **✓ Done** when one is finished. Every 10 activities earns a new level and a badge.
4. **Week Plan:** tap **✨ Make my week for me** to get a balanced week. It always includes Social, Deen, Maths, a language, and Motor or Thinking skills, and Sunday is family day. You can change anything:
   - **Add activity** to put something on a day
   - **⇄** moves an activity to another day
   - **✕** removes it, with a 5-second **Undo**
   - **Copy last week** and **Clear week** both ask before they act
   - On a phone you see one day at a time: swipe or use the arrows. On a laptop you see all 7 days and can drag activities between them.
5. **Activities:** 125 ready activities in 11 coloured subjects, with a search box. **⚙️ Filter** narrows by age group, time and screen use. Each activity has:
   - materials, each with a cheap substitute
   - preparation, steps and things you can say
   - easier and harder versions
   - safety notes and signs it worked
   - **🖨️ Print this activity** (fits on one page) and **Not for us** (hides it)
   - Deen activities also carry a note to check with a trusted teacher.
6. **Progress:** shows how much of the week is done, the balance of subjects, and up to two tips. The tips come from simple fixed rules, not AI. There is also a **Print weekly plan** button.
7. **More ▸ Parent Settings** holds: language (English/اردو), children, an optional parent PIN, your own activities, hidden activities, reduce motion, exporting feedback, backup and restore, and **Delete all my data**.

**Urdu:** tap **اردو** at the top. All buttons, labels, activity titles and learning goals switch to Urdu with right-to-left layout. Step-by-step instructions stay in English.

**Moving to a new phone or computer:** in Parent Settings tap **⬇️ Download a backup**. On the new device, open LearnNest and tap **⬆️ Restore from backup**, which is also on the first welcome screen.

---

## Privacy, safety and ethics (short version)

- **Everything stays on your device** (browser `localStorage`). There are no accounts, no tracking and no analytics.
- **Only a nickname and an age** are stored for each child.
- **A Content-Security-Policy blocks outgoing data** (`connect-src 'none'`, `form-action 'none'`, images only from `data:`). The app loads nothing from the internet: the policy allows no outside hosts at all.
- **Every input is cleaned and every output is escaped:**
  - `< >` and control or text-direction characters are removed, and lengths are limited.
  - Saved data is re-checked every time the app starts.
  - Damaged data is repaired, and a copy is kept under `learnnest.v2.damaged`.
- **Parent PIN** (optional) is stored only as a salted SHA-256 hash, `sha256(salt + ":" + pin)`. After 5 wrong tries it waits 30 seconds. It is a simple lock to stop children changing settings, not strong security.
- **Feedback** (asked once, after Level 1, and skippable) is anonymous: no names and no contact details. It is never shown in the main tabs.
- **About & Ethics** (under More) covers: consent, anonymity, copyright and credits, an accuracy warning, adult supervision, and that LearnNest supports but does not replace certified education.

---

## Files

| File | What it is |
|---|---|
| `index.html` | **The app.** Self-contained: HTML, CSS, JavaScript and all 125 activities in one file (about 442 KB). |
| `activities.csv` | All activities for Excel. UTF-8 with BOM, so Urdu displays correctly. |
| `build.py` | Checks the activities and builds `index.html` and `activities.csv` from the sources below. |
| `data/activities/*.txt` | The activity library in easy-to-edit text files, one per subject. |
| `src/template.html`, `src/styles.css`, `src/js/01…08-*.js` | App source, in labelled sections: data, translations, security, storage, logic, UI, events, start-up. |
| `tests/` | Playwright browser tests (`test_learnnest.py`, `conftest.py`). |
| `TEST_REPORT.md` | What was tested, the bugs found and fixed, and what could **not** be tested. |

---

## For developers

**Requirements:** Python 3.9+. Building and analysing use only the standard library. The tests need `pytest` and `playwright`.

### Build

```bash
python3 build.py
```

```bash
python3 build.py --check
```

The first command validates the activities and writes `index.html` and `activities.csv`. The second validates only.

`build.py` checks that:
- there are at least 120 activities, at least 10 per subject, and at least 16 for Social, which must be the largest subject
- activities are spread evenly over the age bands
- Digital Literacy is for ages 9+ only
- every field has the right number of items (6–10 steps, 2–4 preparation items, 3–5 things to say, 2–3 talk-about questions)
- every material has a substitute, Urdu titles and goals are present, and there is no `<` or `>`.

### Important: do not edit the code inside `index.html`

The security policy allows only the exact script and style that `build.py` produced (by their SHA-256 hashes). If you change the code in `index.html` by hand, the browser will refuse to run it. Edit `src/` and run `build.py` instead.

### Activity file format (`data/activities/*.txt`)

```text
## MAT-04
title: Rupee Shop Role-Play | روپے کی دکان
subject: math
band: 6-8
minutes: 30
screen: no
why: ...
goal: English goal | اردو مقصد
materials:
- Toy coins | Paper coins you draw
prepare:
- ...
steps:
- ... (6 to 10 lines)
script:
- ... (3 to 5 lines)
easier: ...
harder: ...
safety: ...
success: ...
talk:
- ... (2 to 3 lines)
```

### Tests

```bash
pip install pytest playwright
```

```bash
python3 -m playwright install chromium
```

```bash
python3 -m pytest tests -q
```

The middle command is not needed if a Playwright Chromium is already installed. The last command runs the 48 tests, which take about 1 minute. They open `index.html` from disk exactly as a parent would, with a fixed clock (Monday 7 Dec 2026, Pakistan time). See `TEST_REPORT.md`.

---

## Credits

- All activities, texts, badges, the logo and the design are original to this project.
- Fonts and emoji come from your device, so no font files are downloaded. For the best Urdu display, a Nastaliq font such as *Noto Nastaliq Urdu* (built into most Android phones) is used when available.

LearnNest supports parents; it does not replace certified education or professional advice. Always supervise children during activities.
