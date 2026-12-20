# LearnNest test report

**Result: 51 of 51 automated tests pass** (`python3 -m pytest tests -q`, about 53 seconds).

## Test environment

| Item | Value |
|---|---|
| Browser | Chromium (Playwright 1.65 build, headless) on Linux |
| How the app was opened | `index.html` from disk (`file://`), as a parent would |
| Clock | Fixed at Monday 7 Dec 2026, 10:00, Asia/Karachi |
| Chart.js CDN | Blocked by default (as if offline). Tests that need it serve the identical file. |
| Urdu font | Noto Nastaliq Urdu (installed for the test run, so Urdu was tested with real Nastaliq letter heights) |

## What the tests cover

| Area | Tests | What is checked |
|---|---|---|
| Activity library | `test_activity_library_meets_the_spec`, `test_build_check_passes`, `test_activities_csv_opens_in_excel` | See [library checks](#library-checks) |
| Security | `test_csp_blocks_outgoing_data`, `test_sha256_matches_python`, `test_no_external_requests_on_main_screens` | See [security checks](#security-checks) |
| Welcome | `test_welcome_flow_and_validation`, `test_add_second_child_and_switch` | See [welcome checks](#welcome-checks) |
| Quick plan | `test_quick_plan_is_balanced` (ages 4, 7, 10, 14; 25 plans each), `test_make_my_week_button_and_replace_confirm` | See [quick-plan checks](#quick-plan-checks) |
| Planning | `test_add_remove_undo_move`, `test_drag_and_drop_on_laptop`, `test_hide_and_restore`, `test_custom_activity_create_edit_delete`, `test_copy_and_clear_week` | See [planning checks](#planning-checks) |
| Filters | `test_filters_or_inside_and_between_groups`, `test_activity_detail_contents` | See [filter and detail checks](#filter-and-detail-checks) |
| Levels and feedback | `test_level_up_celebration_and_feedback_card`, `test_feedback_card_can_be_skipped`, `test_done_and_not_done_update_level_bar`, `test_feedback_csv_export`, `test_no_statistics_in_main_tabs` | See [level and feedback checks](#level-and-feedback-checks) |
| Progress | `test_suggestion_rules`, `test_progress_ring_and_balance` | See [progress checks](#progress-checks) |
| Urdu and RTL | `test_urdu_and_rtl_on_every_page`, `test_urdu_welcome_and_dialogs` | See [Urdu checks](#urdu-checks) |
| PIN | `test_parent_pin` | See [PIN checks](#pin-checks) |
| Storage | `test_reload_keeps_everything`, `test_invalid_json_storage`, `test_tampered_storage_is_repaired`, `test_blocked_storage_still_works`, `test_too_many_children_and_huge_values` | See [storage checks](#storage-checks) |
| Injection | `test_script_injection_strings` | See [injection checks](#injection-checks) |
| Phone and accessibility | `test_phone_375_no_sideways_scroll_and_44px_targets`, `test_phone_week_one_day_at_a_time_and_swipe`, `test_laptop_week_is_seven_columns`, `test_dialogs_are_centred[375/1280]`, `test_keyboard_focus_stays_in_dialog`, `test_reduced_motion` | See [layout and accessibility checks](#layout-and-accessibility-checks) |
| Printing | `test_every_activity_prints_on_one_page`, `test_print_weekly_plan_landscape_one_page` | See [printing checks](#printing-checks) |
| Project Report | `test_report_offline_fallback_charts_and_import`, `test_report_uses_chartjs_when_available`, `test_report_rejects_a_changed_chartjs_file`, `test_more_menu_pages` | See [report checks](#report-checks) |
| Backup | `test_backup_delete_all_and_restore` | See [backup checks](#backup-checks) |

Every test also fails automatically if any of these happen:
- a console error or warning
- a JavaScript error
- a browser dialog
- a request that actually leaves the page (the Chart.js URL on the Report page is the only exception)

### Library checks

- There are at least 120 activities, with at least 10 in every subject.
- Social is the largest subject, with at least 16 activities.
- The age bands are balanced (within 3 of each other).
- Digital Literacy activities are for ages 9+ only.
- Every field has the required number of items, and every material has a cheap substitute.
- Every activity has an Urdu title and goal, and no `<` or `>` appears in any activity text.
- The CSV has a UTF-8 BOM and contains no formula-like cells.

### Security checks

- The CSP contains `default-src 'none'`, `connect-src 'none'` and `form-action 'none'`.
- The CSP has no `unsafe-inline` and no `unsafe-eval`.
- A `fetch()` to an outside site is blocked, and an image request to an outside site is stopped by the CSP inside the browser.
- `sha256Hex` matches Python's `hashlib`, including for Urdu text and emoji.
- No external request is made on any main screen.

### Welcome checks

- An empty nickname is refused, and so is a nickname made only of symbols.
- `<b>` is stripped from a nickname, and the parent is told.
- Choosing an age is required.
- The age band appears as each age is tapped.
- The Digital interest is hidden under age 9.
- Only nickname, age and interests are stored, and the welcome is not shown again after a reload.
- A second child can be added, and the app can switch between children.

### Quick-plan checks

Each plan:
- includes Social, Deen, Maths, Urdu or English, and Motor or Thinking
- uses only activities for the child's age band, with no activity used twice
- never puts the same subject twice on one day
- keeps every day under its time limit (90 minutes for ages 3–5, 180 minutes otherwise)
- has at most one screen activity, and only when the child is interested in Digital
- has every day filled, with exactly one family activity on Sunday (Social, Life skills or Creativity)

Replacing an existing plan asks for confirmation, and choosing "No" keeps the old plan.

### Planning checks

- **Adding** works from the list, from the detail page (to another week) and from a day's picker (subject chips and search).
- **Removing and Undo:** Undo puts the activity back in the same place. The Undo button disappears after 5 seconds.
- **Moving:** the Move dialog greys out the current day. Drag and drop works on a laptop.
- **Not for us** hides an activity, and Settings can restore it.
- **Own activities:** creating one checks the inputs:
  - the title is required
  - minutes must be 5–240
  - at least one step is required
  - `1.` and `-` at the start of a line are removed from steps
  - injection strings are stripped

  Editing works. Deleting also removes the activity from plans.
- **Copy last week** and **Clear week** both need confirmation. Cancelling keeps the week, and copying an empty week gives a clear message.

### Filter and detail checks

- Filter results were compared, card by card, with an independent Python version of the rules: OR inside subjects, OR inside age bands, OR inside times, and AND between the groups.
- Removable filter chips, Clear filters, the screen filter, search in English and Urdu, and the "no results" message all work.
- An activity's detail page shows all its sections, every material substitute and the Deen "verify" note. An unknown activity id shows "not found".

### Level and feedback checks

- On the 10th Done:
  - the celebration appears
  - the Level 2 badge is awarded
  - the streak goes from 2 to 3 and the 3-day badge is awarded
- The feedback card then opens:
  - Esc does not close it by accident
  - saving without a star rating is refused
  - all 5 questions are saved
  - the comment is cleaned
  - no name is stored
- Reaching Level 3 shows a celebration but no second feedback card.
- Skipping the feedback card works.
- Undoing a Done lowers the count again.
- **Feedback CSV:**
  - it starts with a UTF-8 BOM
  - it has the agreed columns
  - formula injection is blocked (`'=` prefix)
  - Urdu text and quotes survive
  - it contains no names
- The main tabs never show survey or feedback statistics.

### Progress checks

Each suggestion rule was tested:
- the week is empty
- there is no Social activity
- there is no Motor activity (ages 12 and under only; it does not apply at age 14)
- screen time is over 30%
- a core subject is missing for two weeks
- a day is longer than 3 hours
- there are empty weekdays
- Sunday is empty

Progress shows at most 2 tips, labelled "simple rules, not AI". Home shows at most 1. A tip's button opens the add picker with the right subject already chosen.

The progress ring shows the right percentage and the subject-balance bars show the right counts.

### Urdu checks

- **Every screen** (Home, Week, Activities, Activity, Progress, Settings, Help, About, How it works, Report):
  - uses `dir="rtl"` and `lang="ur"`
  - has an Urdu heading
  - has no sideways scrolling at 375px
  - shows no English button or label text (except the English language button, the child's nickname and the English technical content on the Report)
- Activity titles and goals appear in Urdu.
- The language choice survives a reload, and switching back to English works.
- The welcome screen and menus are in Urdu.

### PIN checks

- A PIN that is too short is rejected, and so is a mismatched repeat.
- The stored hash equals `sha256(salt + ":" + pin)`, checked in Python, and the PIN itself is not stored anywhere.
- After a reload Settings is locked. A wrong PIN is refused and the right PIN unlocks it.
- After 5 wrong tries the app waits, and refuses even the correct PIN during that wait.

### Storage checks

- **Reload:** everything (plans, Done marks, language) is the same after a reload.
- **Invalid JSON:** the app starts fresh, keeps a copy of the damaged data and tells the parent.
- **Tampered data** is repaired:
  - bad ids, names and ages
  - an age of 99, which becomes 15
  - unknown activity ids
  - a damaged PIN
  - a bad chart
  - a feedback rating of 9, which is rejected
  - an attempt at `__proto__` pollution

  No injected code runs.
- **Blocked storage:** the app still works and warns the parent.
- **Too many children:** more than 10 is cut down to 10.

### Injection checks

- **Payloads tried:** `<img onerror>`, `<svg onload>`, `<script>`, `javascript:`, quote breaking, template strings, and Unicode control or direction characters.
- **Places tried:**
  - nicknames
  - the search box
  - the URL hash
  - editing a child
  - own activities and feedback (in their own tests)
  - survey import (in the report test)
- **Result:** no script ran and no `onerror`/`onload` element exists on any screen.

### Layout and accessibility checks

- **Phone width (375px):** no screen, including the welcome, scrolls sideways.
- **Touch targets:** every visible button, link, field and toggle is at least 44 × 44 px.
- **Week Plan:**
  - phones show one day at a time
  - the arrows, day chips and swipes work (a right swipe goes forward in Urdu, which reads right to left)
  - moving past Sunday goes to the next week
  - laptops show 7 columns
- **Dialogs** are centred, with the pop-in animation on, at 375px and 1280px. Esc closes them and focus goes back to the button that opened them.
- **Keyboard:** Tab stays inside an open dialog.
- **Motion:** with "reduce motion" (the device setting or the app setting) animations are off.

### Printing checks

- **Activities:** every one of the 125 activities prints on **one A4 page in English and in Urdu**. This was checked with Chromium's PDF engine, 250 PDFs in total.
- **Weekly plan:** it prints on one landscape A4 page with every planned activity. The print mode is cleared after printing.

### Report checks

- **Offline:**
  - the built-in SVG charts appear
  - the red placeholder banner is shown
  - the engine note says "built-in"
  - the concepts table, flowchart, JSON-versus-relational section and binary/logic demo are present
  - the bit and gate buttons work
- **Survey import:**
  - importing the `survey_for_app.json` from `analyze_survey.py` works, and the placeholder banner stays because the data is placeholder
  - importing a non-placeholder file removes the banner
  - an injection string in a title is cleaned
  - an invalid file is refused with a message
  - Reset brings back the built-in data
- **Chart.js:**
  - Chart.js is never requested outside the Report page
  - with Chart.js available (the identical 4.4.7 file served at the CDN URL), canvas charts replace the SVG ones
  - a changed Chart.js file is **rejected by Subresource Integrity**, and the SVG charts stay
- **More menu:** every page opens from it, and About & Ethics mentions consent, anonymity, copyright, accuracy, supervision and "does not replace" certified education.

### Backup checks

- The backup downloads as `learnnest_backup_2026-12-07.json`.
- Delete all needs confirmation, then clears storage and returns to the welcome screen.
- Restoring from the welcome screen brings back the child and the plans.

### Data scripts

These checks sit with the library checks in the test list:
- `build.py --check` passes.
- `analyze_survey.py` uses only the 38 responses that gave consent.
- No names, emails or comments appear in its outputs.
- Its output is marked as placeholder.

## Extra checks (outside the test suite)

- **Colour contrast:** a script measured the contrast of every visible piece of text on 12 screens, at 375px and 1280px, against WCAG AA (4.5:1, or 3:1 for large text). **0 failures.**
- **Visual review:** screenshots of every screen were checked at 375px and 1280px, in English and in Urdu (with the Nastaliq font).

## Bugs found by testing and fixed

1. **Screen changes were late.** Buttons that change screen (the More menu, "Not for us", Delete all, Add child) waited for an asynchronous `hashchange`, so the old screen stayed for a moment. Now the new screen is drawn at once, and the browser Back button still works.
2. **The Project Report scrolled sideways at 375px.** The JSON code sample widened the grid. Fixed with `minmax(0, 1fr)` and `min-width: 0`.
3. **"Reduce motion" only shortened animations** instead of turning them off. Now it sets `animation: none`.
4. **Some Urdu activity printouts ran to 2 pages** (for example SOC-10). The English steps inherited the tall Urdu line height. Fixed: all 125 activities now print on one page in both languages.
5. **Some touch targets were under 44px:** the logo link (36px), "Show the numbers" (26px), the binary-demo bits on phones (35px) and the reduce-motion tick box. All are fixed.
6. **A tampered feedback rating of 9 was changed to 5.** It is now rejected.
7. **An English nickname inside an Urdu sentence put the "!" in the wrong place.** Names, titles and days inside sentences are now isolated for bidirectional text.
8. **With the real Nastaliq font, Urdu headings collided** (the day name ran into its date). Urdu headings, buttons and chips now have more line height.
9. **Report charts were squeezed** by the default `<figure>` margins, and long bar labels were cut off. Both are fixed.
10. **On the laptop week grid, titles broke in the middle of words.** The layout is tightened and uses hyphenation.
11. **A focus ring appeared around the page heading** after every screen change. The heading is focused for screen readers; the ring is now hidden for that case only.
12. **A backup could not be restored without first creating a child.** Found while testing Delete all and Restore. The welcome screen now has **Restore from backup**.

### Corrections to the tests, not the app

- Playwright's `wait_for_function` needs `eval()`, which the app's CSP blocks, as intended. It was replaced with a polling helper.
- One selector accidentally matched the placeholder banner's own wording.
- A few expected wordings were updated.

## What could NOT be tested (honest list)

- **Loading Chart.js from the real CDN.**
  - `cdn.jsdelivr.net` is blocked in the test sandbox.
  - The SRI hash was computed from the official npm package `chart.js@4.4.7`, and that same file was served at the CDN URL. The browser accepted it, and a changed file was rejected.
  - jsDelivr serves npm files unchanged, so the hash should match, but this was not confirmed online.
  - The 4-second timeout path for a *slow* network was not tested; only "blocked" and "available" were.
- **Browsers other than Chromium.**
  - Firefox, Safari (macOS and iOS) and Samsung Internet were not tested.
  - Browsers treat `localStorage` for `file://` pages differently. For example, iOS may not keep data for a local file opened from the Files app, and Firefox stores data per file. Parents on those browsers should test saving first, and use backups.
- **Real phones and tablets.** Only a 375px emulated screen and synthetic touch events were used.
- **Real printers and the print dialog.**
  - Printing was checked through Chromium's PDF output, with `window.print` replaced by a stub.
  - Other browsers, printer margins or paper sizes (such as Letter) may paginate differently.
- **Screen readers** (TalkBack, VoiceOver, NVDA).
  - The app uses ARIA labels, live regions, focus management and dialog roles, but these were not tried with real assistive technology.
  - An automated axe-core scan could not be run in this environment. The colour-contrast check above was run instead.
- **Content review by people:**
  - The Urdu translations should be reviewed by a native speaker.
  - The Deen activities should be reviewed by a qualified teacher (the app already asks parents to verify them).
  - Activity safety and age suitability should be reviewed by educators.
- **The survey is not real.** All survey numbers are placeholders, and `analyze_survey.py` was tested only on generated sample CSVs. Real form exports (for example Google Forms) may need their column headings renamed to the expected names.
- **Time passing in real life.** Streaks, the 30-second PIN lock ending, and the week changing over were tested with a fixed clock and prepared dates, not by waiting for real days.
- **Storage full.** The "could not save" message for a full storage was not exercised.
- **Performance on low-end devices** was not measured. The file is about 456 KB and the app has no heavy work.
