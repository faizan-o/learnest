/* ===================== 5. LOGIC (no HTML in this section) ===================== */

/* ---- Dates. Weeks start on Monday; Sunday is family day. Keys look like "2026-12-07". ---- */
function pad2(n) { return String(n).padStart(2, '0'); }
function dateKey(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
function parseKey(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
function todayDate() { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
function todayKey() { return dateKey(todayDate()); }
function dayIndexOf(d) { return (d.getDay() + 6) % 7; }           // Monday = 0 ... Sunday = 6
function todayDay() { return DAYS[dayIndexOf(todayDate())]; }
function mondayOf(d) { return addDays(d, -dayIndexOf(d)); }
function weekKeyFor(offset) { return dateKey(addDays(mondayOf(todayDate()), offset * 7)); }
function shiftWeek(wk, n) { return dateKey(addDays(parseKey(wk), n * 7)); }
function dateOfDay(wk, day) { return addDays(parseKey(wk), DAYS.indexOf(day)); }
function weekRangeLabel(wk) {
  const a = parseKey(wk), b = addDays(a, 6);
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()}–${b.getDate()} ${MONTHS[lang()][a.getMonth()]}`
    : `${fmtDate(a)} – ${fmtDate(b)}`;
}

/* ---- Age bands ---- */
function bandOf(age) { return age <= 5 ? '3-5' : age <= 8 ? '6-8' : age <= 12 ? '9-12' : '13-15'; }

/* ---- Activities ---- */
function allActivities() { return LIBRARY.concat(state.custom); }
function getActivity(id) { return LIB_BY_ID.get(id) || state.custom.find(c => c.id === id) || null; }
function visibleActivities() { const hid = new Set(state.hidden); return allActivities().filter(a => !hid.has(a.id)); }
function sum(arr) { return arr.reduce((x, y) => x + y, 0); }
function shuffle(arr) {                       // Fisher-Yates shuffle (returns a new array)
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* ---- Children ---- */
function currentChild() { return state.children.find(c => c.id === state.activeChild) || null; }
function addChild(name, age, interests) {
  const c = { id: uid('c'), name, age, interests, done: 0, streak: 0, bestStreak: 0, lastDay: '', levelSeen: 1, badges: [] };
  state.children.push(c);
  state.plans[c.id] = {};
  state.activeChild = c.id;
  saveState();
  return c;
}

/* ---- Plans ---- */
function emptyWeek() { const w = {}; DAYS.forEach(d => { w[d] = []; }); return w; }
function getWeek(wk, create) {
  const c = currentChild();
  if (!c) return emptyWeek();
  if (!state.plans[c.id]) state.plans[c.id] = {};
  let w = state.plans[c.id][wk];
  if (!w) { w = emptyWeek(); if (create) state.plans[c.id][wk] = w; }
  return w;
}
function weekEntries(wk) {           // [{item, day, act}] for activities that still exist
  const w = getWeek(wk);
  const out = [];
  DAYS.forEach(d => w[d].forEach(item => { const act = getActivity(item.a); if (act) out.push({ item, day: d, act }); }));
  return out;
}
function dayMinutes(w, d) { return sum(w[d].map(it => (getActivity(it.a) || { duration: 0 }).duration)); }
function addToPlan(activityId, wk, day) {
  const w = getWeek(wk, true);
  if (w[day].length >= MAX_ITEMS_PER_DAY) { toast(t('dayFull')); return false; }
  w[day].push({ u: uid('i'), a: activityId, d: false, t: '' });
  saveState();
  return true;
}
function findItem(wk, day, u) {
  const w = getWeek(wk, true);
  const list = w[day] || [];
  const i = list.findIndex(x => x.u === u);
  return { w, list, i, item: list[i] };
}
function removeFromPlan(wk, day, u) {
  const f = findItem(wk, day, u);
  if (f.i < 0) return null;
  const [item] = f.list.splice(f.i, 1);
  saveState();
  ui.undo = { childId: state.activeChild, wk, day, index: f.i, item };
  return item;
}
function undoRemove() {
  const u = ui.undo;
  if (!u || !state.plans[u.childId]) return false;
  if (!state.plans[u.childId][u.wk]) state.plans[u.childId][u.wk] = emptyWeek();
  const list = state.plans[u.childId][u.wk][u.day];
  list.splice(Math.min(u.index, list.length), 0, u.item);
  ui.undo = null;
  saveState();
  return true;
}
function moveItem(wk, day, u, toWk, toDay) {
  const f = findItem(wk, day, u);
  if (f.i < 0 || (wk === toWk && day === toDay)) return false;
  const target = getWeek(toWk, true);
  if (target[toDay].length >= MAX_ITEMS_PER_DAY) { toast(t('dayFull')); return false; }
  const [item] = f.list.splice(f.i, 1);
  target[toDay].push(item);
  saveState();
  return true;
}
function clearWeek(wk) { const c = currentChild(); if (c && state.plans[c.id]) delete state.plans[c.id][wk]; saveState(); }
function copyLastWeek(wk) {
  const prev = getWeek(shiftWeek(wk, -1));
  if (!DAYS.some(d => prev[d].length)) return false;
  const w = emptyWeek();
  DAYS.forEach(d => { w[d] = prev[d].filter(it => getActivity(it.a)).map(it => ({ u: uid('i'), a: it.a, d: false, t: '' })); });
  state.plans[currentChild().id][wk] = w;
  saveState();
  return true;
}

/* ---- "Make my week for me": a rule-based quick plan ----
   1. Use only activities for the child's age band that are not hidden.
   2. Required first: Maths, one language, Social, Deen, Motor or Cognitive.
   3. Then the child's interests, then the other subjects (shuffled for variety).
   4. Each subject goes on the next day with space (round robin), so subjects spread out.
   5. Never the same subject twice on one day; daily time limit; at most one screen activity.
   6. Sunday = family day: one Social, Life Skills or Creativity activity. */
function quickPlan(wk) {
  const c = currentChild();
  const band = bandOf(c.age);
  const hidden = new Set(state.hidden);
  const pool = allActivities().filter(a => a.ageBand === band && !hidden.has(a.id));
  const bySubject = {};
  SUBJECT_KEYS.forEach(k => { bySubject[k] = shuffle(pool.filter(a => a.subject === k)); });
  const young = band === '3-5';
  const perDay = young ? { mon: 2, tue: 2, wed: 2, thu: 2, fri: 2, sat: 1, sun: 1 } : { mon: 3, tue: 3, wed: 3, thu: 3, fri: 3, sat: 2, sun: 1 };
  const dayCap = young ? 90 : MAX_DAY_MINUTES;
  const allowScreen = c.interests.includes('digital');
  const w = emptyWeek();
  const used = new Set();
  let screens = 0;
  const fits = (a, day) => !used.has(a.id)
    && dayMinutes(w, day) + a.duration <= dayCap
    && (!a.screen || (allowScreen && screens < 1))
    && !w[day].some(it => getActivity(it.a).subject === a.subject);
  const place = (a, day) => { used.add(a.id); if (a.screen) screens++; w[day].push({ u: uid('i'), a: a.id, d: false, t: '' }); };

  const [lang1, lang2] = shuffle(['urdu', 'english']);
  const [mc1, mc2] = shuffle(['motor', 'cognitive']);
  const required = ['math', lang1, 'social', 'deen', mc1];
  const extras = ['science', lang2, mc2, 'creativity', 'life', 'social', 'math', lang1, 'deen', mc1, 'science', 'creativity'];
  if (band === '9-12' || band === '13-15') extras.push('digital', 'digital');
  const queue = required
    .concat(shuffle(extras.filter(s => c.interests.includes(s))))
    .concat(shuffle(extras.filter(s => !c.interests.includes(s))));

  const learningDays = DAYS.slice(0, 6);
  let pointer = 0;
  for (const subject of queue) {
    for (let k = 0; k < learningDays.length; k++) {
      const day = learningDays[(pointer + k) % learningDays.length];
      if (w[day].length >= perDay[day]) continue;
      const a = (bySubject[subject] || []).find(x => fits(x, day));
      if (a) { place(a, day); pointer = (pointer + k + 1) % learningDays.length; break; }
    }
  }
  // Fill any empty slots with other unused activities of the band.
  for (const day of learningDays) {
    for (const a of shuffle(pool)) { if (w[day].length >= perDay[day]) break; if (fits(a, day)) place(a, day); }
  }
  // Sunday: family day.
  for (const subject of shuffle(['social', 'life', 'creativity'])) {
    const a = (bySubject[subject] || []).find(x => fits(x, 'sun'));
    if (a) { place(a, 'sun'); break; }
  }
  state.plans[c.id][wk] = w;
  saveState();
  return w;
}

/* ---- Levels, streaks and badges ---- */
function levelInfo(c) {
  const level = Math.floor(c.done / LEVEL_SIZE) + 1;
  return { level, into: c.done % LEVEL_SIZE, next: level + 1 };
}
function awardBadge(c, id) { if (id && !c.badges.includes(id)) c.badges.push(id); }
function currentStreak(c) {
  const y = dateKey(addDays(todayDate(), -1));
  return (c.lastDay === todayKey() || c.lastDay === y) ? c.streak : 0;
}
function updateStreak(c) {
  const today = todayKey();
  if (c.lastDay === today) return;
  c.streak = c.lastDay === dateKey(addDays(todayDate(), -1)) ? c.streak + 1 : 1;
  c.lastDay = today;
  c.bestStreak = Math.max(c.bestStreak, c.streak);
  BADGES.filter(b => b.streak && c.streak >= b.streak).forEach(b => awardBadge(c, b.id));
}
/* Mark done / not done. Returns the new level number if the child just levelled up, else 0. */
function setDone(wk, day, u, done) {
  const c = currentChild();
  const f = findItem(wk, day, u);
  if (!c || !f.item || f.item.d === done) return 0;
  f.item.d = done;
  f.item.t = done ? todayKey() : '';
  let newLevel = 0;
  if (done) {
    c.done += 1;
    updateStreak(c);
    const { level } = levelInfo(c);
    if (level > c.levelSeen) {
      c.levelSeen = level;
      const b = BADGES.find(x => x.level === level);
      if (b) awardBadge(c, b.id);
      newLevel = level;
    }
  } else {
    c.done = Math.max(0, c.done - 1);
  }
  saveState();
  return newLevel;
}

/* ---- Suggestions: simple fixed rules, not AI/ML. Ordered by importance. ---- */
function suggestions(c, wk) {
  const entries = weekEntries(wk);
  const out = [];
  if (!entries.length) { out.push({ id: 'empty', text: t('sugEmpty'), action: 'quickplan' }); return out; }
  const w = getWeek(wk);
  const has = s => entries.some(e => e.act.subject === s);
  if (!has('social')) out.push({ id: 'social', text: t('sugSocial'), action: 'add', subject: 'social' });
  const total = sum(entries.map(e => e.act.duration));
  const screen = sum(entries.filter(e => e.act.screen).map(e => e.act.duration));
  if (total > 0 && screen / total > SCREEN_LIMIT) out.push({ id: 'screen', text: t('sugScreen', { pct: Math.round(screen / total * 100) }), action: 'week' });
  if (c.age <= 12 && !has('motor')) out.push({ id: 'motor', text: t('sugMotor'), action: 'add', subject: 'motor' });
  const prev = weekEntries(shiftWeek(wk, -1));
  if (prev.length) {
    const missing = CORE_SUBJECTS.filter(s => !has(s) && !prev.some(e => e.act.subject === s));
    if (missing.length) out.push({ id: 'core', text: t('sugCore', { subject: subjName(missing[0]) }), action: 'add', subject: missing[0] });
  }
  const over = DAYS.find(d => dayMinutes(w, d) > MAX_DAY_MINUTES);
  if (over) out.push({ id: 'overload', text: t('sugOverload', { day: dayName(over) }), action: 'week', day: over });
  const emptyDays = WEEKDAYS.filter(d => !w[d].length);
  if (emptyDays.length) out.push({ id: 'emptydays', text: t('sugEmptyDays', { days: listJoin(emptyDays.map(dayName)) }), action: 'add', day: emptyDays[0] });
  if (!w.sun.length) out.push({ id: 'sunday', text: t('sugSunday'), action: 'add', day: 'sun', subject: 'social' });
  return out;
}
/* Best day to add something: the given day, else the weekday with the least time planned. */
function emptiestDay(wk) {
  const w = getWeek(wk);
  return DAYS.slice(0, 6).reduce((best, d) => (dayMinutes(w, d) < dayMinutes(w, best) ? d : best), 'mon');
}

/* ---- Search and filters: OR inside a group, AND between groups ---- */
const searchCache = new Map();
function searchTextOf(a) {
  if (!searchCache.has(a.id) || a.custom) {
    const s = subjectInfo(a.subject);
    const mats = (a.materials || []).map(m => (typeof m === 'string' ? m : `${m.item} ${m.sub}`)).join(' ');
    searchCache.set(a.id, [a.title, a.titleUr, s.en, s.ur, s.short, a.learningGoal, a.learningGoalUr, mats].join(' ').toLowerCase());
  }
  return searchCache.get(a.id);
}
function inTimeGroup(minutes, key) { const g = TIME_GROUPS.find(x => x.key === key); return !!g && minutes >= g.min && minutes <= g.max; }
function filterActivities(list, f) {
  const q = cleanText(f.q, 60).toLowerCase();
  return list.filter(a =>
    (!f.subjects.size || f.subjects.has(a.subject)) &&                         // group 1: subjects (OR)
    (!f.bands.size || f.bands.has(a.ageBand)) &&                                // group 2: age bands (OR)
    (!f.times.size || [...f.times].some(k => inTimeGroup(a.duration, k))) &&    // group 3: time (OR)
    (!f.screens.size || f.screens.has(a.screen ? 'yes' : 'no')) &&              // group 4: screen (OR)
    (!q || searchTextOf(a).includes(q)));                                       // search text
}
