/* ===================== 4. STORAGE =====================
   All data is ONE JSON document in localStorage (key "learnnest.v2").
   Every value is re-validated when it is loaded, so damaged or tampered
   data can never break the app or inject code. */

function defaultState() {
  return {
    v: 2,
    lang: 'en',
    reduceMotion: false,
    activeChild: null,
    children: [],     // [{id, name, age, interests[], done, streak, bestStreak, lastDay, levelSeen, badges[]}]
    plans: {},        // { childId: { 'YYYY-MM-DD' (Monday): { mon: [{u, a, d, t}], ... sun: [] } } }
    custom: [],       // parent-made activities
    hidden: [],       // ids of built-in activities marked "Not for us"
    feedback: [],     // anonymous feedback answers
    feedbackAsked: false,
    pin: null,        // { salt, hash }
    report: null,     // imported survey data for the Project Report
  };
}

function isPlainObject(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }

/* Built-in library from the activity-data block: checked once at start-up. */
function prepareLibrary(raw) {
  if (!Array.isArray(raw)) return [];
  const str = v => (typeof v === 'string' ? v : '');
  const strList = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string') : []);
  const out = [];
  for (const a of raw) {
    if (!isPlainObject(a) || typeof a.id !== 'string' || !/^[A-Z]{3}-\d{2}$/.test(a.id)) continue;
    if (!SUBJECT_KEYS.includes(a.subject) || !BANDS.includes(a.ageBand) || !str(a.title)) continue;
    out.push({
      id: a.id, title: str(a.title), titleUr: str(a.titleUr), subject: a.subject, ageBand: a.ageBand,
      duration: clampInt(a.duration, 5, 240, 20), screen: a.screen === true,
      whyItMatters: str(a.whyItMatters), learningGoal: str(a.learningGoal), learningGoalUr: str(a.learningGoalUr),
      materials: Array.isArray(a.materials) ? a.materials.filter(isPlainObject).map(m => ({ item: str(m.item), sub: str(m.sub) })) : [],
      prepare: strList(a.prepare), steps: strList(a.steps), parentScript: strList(a.parentScript),
      easier: str(a.easier), harder: str(a.harder), safety: str(a.safety), successSigns: str(a.successSigns),
      talkAbout: strList(a.talkAbout), custom: false,
    });
  }
  return out;
}

function cleanCustomActivity(c) {
  if (!isPlainObject(c)) return null;
  const title = cleanText(c.title, 60);
  const steps = cleanList(c.steps, 15, 200);
  if (!title || !steps.length) return null;
  return {
    id: typeof c.id === 'string' && /^my-[0-9a-f]{12}$/.test(c.id) ? c.id : uid('my-'),
    custom: true, title, titleUr: '',
    subject: SUBJECT_KEYS.includes(c.subject) ? c.subject : 'life',
    ageBand: BANDS.includes(c.ageBand) ? c.ageBand : '6-8',
    duration: clampInt(c.duration, 5, 240, 20),
    screen: c.screen === true,
    materials: cleanList(c.materials, 15, 120),
    steps,
  };
}

function isDateKey(k) {
  if (typeof k !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(k)) return false;
  return dateKey(parseKey(k)) === k;
}
function isMondayKey(k) { return isDateKey(k) && parseKey(k).getDay() === 1; }

function validateFeedback(f) {
  if (!isPlainObject(f)) return null;
  const rating = Number(f.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return null;
  const pick = (v, allowed) => (allowed.includes(v) ? v : '');
  return {
    date: isDateKey(f.date) ? f.date : '',
    rating,
    ease: pick(f.ease, ['very_easy', 'okay', 'hard']),
    clarity: pick(f.clarity, ['yes', 'mostly', 'no']),
    again: pick(f.again, ['yes', 'maybe', 'no']),
    comment: cleanText(f.comment, 500),
  };
}

/* Survey JSON (built-in SURVEY_DATA or imported survey_for_app.json) */
function validateSurvey(raw) {
  if (!isPlainObject(raw) || !Array.isArray(raw.charts)) return null;
  const charts = [];
  for (const ch of raw.charts.slice(0, 12)) {
    if (!isPlainObject(ch) || !Array.isArray(ch.labels) || !Array.isArray(ch.values)) continue;
    const type = ['bar', 'hbar', 'pie', 'doughnut'].includes(ch.type) ? ch.type : 'bar';
    const n = Math.min(ch.labels.length, ch.values.length, 20);
    if (!n) continue;
    const labels = ch.labels.slice(0, n).map(l => cleanText(l, 60) || '?');
    const values = ch.values.slice(0, n).map(v => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Math.round(Number(v) * 100) / 100 : 0));
    charts.push({ id: cleanText(ch.id, 30), type, title: cleanText(ch.title, 120) || 'Chart', unit: cleanText(ch.unit, 20), labels, values });
  }
  if (!charts.length) return null;
  return {
    placeholder: raw.placeholder !== false,
    title: cleanText(raw.title, 120), source: cleanText(raw.source, 300), collected: cleanText(raw.collected, 40),
    respondents: clampInt(raw.respondents, 0, 1000000, 0), notes: cleanText(raw.notes, 500), charts,
  };
}

/* The main validator: builds a fresh, clean state from whatever was stored. */
function validateState(raw) {
  const s = defaultState();
  let repaired = false;
  if (!isPlainObject(raw)) return { state: s, repaired: raw !== null && raw !== undefined };
  s.lang = raw.lang === 'ur' ? 'ur' : 'en';
  s.reduceMotion = raw.reduceMotion === true;
  s.feedbackAsked = raw.feedbackAsked === true;

  // Children
  const ids = new Set();
  const idMap = {};
  for (const c of (Array.isArray(raw.children) ? raw.children.slice(0, 10) : [])) {
    if (!isPlainObject(c) || !Number.isFinite(Number(c.age))) { repaired = true; continue; }
    let id = typeof c.id === 'string' && /^c[0-9a-f]{12}$/.test(c.id) ? c.id : uid('c');
    if (ids.has(id)) id = uid('c');
    ids.add(id);
    if (id !== c.id) repaired = true;
    idMap[id] = c.id;
    const name = cleanText(c.name, 20);
    const age = clampInt(c.age, 3, 15, 6);
    if (!name || name !== c.name || age !== Number(c.age)) repaired = true;
    s.children.push({
      id, name: name || 'Child', age,
      interests: SUBJECT_KEYS.filter(k => Array.isArray(c.interests) && c.interests.includes(k)),
      done: clampInt(c.done, 0, 100000, 0),
      streak: clampInt(c.streak, 0, 10000, 0), bestStreak: clampInt(c.bestStreak, 0, 10000, 0),
      lastDay: isDateKey(c.lastDay) ? c.lastDay : '',
      levelSeen: clampInt(c.levelSeen, 1, 10001, 1),
      badges: BADGE_IDS.filter(b => Array.isArray(c.badges) && c.badges.includes(b)),
    });
  }
  if (Array.isArray(raw.children) && raw.children.length > 10) repaired = true;

  // Custom activities (before plans, so plan items can point at them)
  const seenCustom = new Set();
  for (const c of (Array.isArray(raw.custom) ? raw.custom.slice(0, 200) : [])) {
    const clean = cleanCustomActivity(c);
    if (!clean || seenCustom.has(clean.id)) { repaired = true; continue; }
    seenCustom.add(clean.id);
    s.custom.push(clean);
  }
  const exists = id => typeof id === 'string' && (LIB_BY_ID.has(id) || seenCustom.has(id));

  // Plans
  const rawPlans = isPlainObject(raw.plans) ? raw.plans : {};
  for (const c of s.children) {
    const cp = rawPlans[idMap[c.id]];
    const out = {};
    if (isPlainObject(cp)) {
      for (const wk of Object.keys(cp).filter(isMondayKey).sort().slice(-104)) {
        const w = cp[wk];
        if (!isPlainObject(w)) { repaired = true; continue; }
        const ow = {};
        let any = false;
        for (const d of DAYS) {
          const items = Array.isArray(w[d]) ? w[d] : [];
          ow[d] = [];
          for (const it of items.slice(0, MAX_ITEMS_PER_DAY)) {
            if (!isPlainObject(it) || !exists(it.a)) { repaired = true; continue; }
            ow[d].push({
              u: typeof it.u === 'string' && /^i[0-9a-f]{12}$/.test(it.u) ? it.u : uid('i'),
              a: it.a, d: it.d === true, t: isDateKey(it.t) ? it.t : '',
            });
          }
          if (ow[d].length) any = true;
        }
        if (any) out[wk] = ow;
      }
    }
    s.plans[c.id] = out;
  }

  s.hidden = Array.isArray(raw.hidden) ? [...new Set(raw.hidden.filter(id => typeof id === 'string' && LIB_BY_ID.has(id)))] : [];
  s.feedback = Array.isArray(raw.feedback) ? raw.feedback.slice(-50).map(validateFeedback).filter(Boolean) : [];
  s.pin = isPlainObject(raw.pin) && /^[0-9a-f]{32}$/.test(raw.pin.salt) && /^[0-9a-f]{64}$/.test(raw.pin.hash)
    ? { salt: raw.pin.salt, hash: raw.pin.hash } : null;
  if (raw.pin && !s.pin) repaired = true;
  s.report = raw.report ? validateSurvey(raw.report) : null;
  s.activeChild = s.children.some(c => c.id === raw.activeChild) ? raw.activeChild : (s.children[0] ? s.children[0].id : null);
  return { state: s, repaired };
}

function storageWorks() {
  try { const k = '__learnnest_test'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch (e) { return false; }
}
function loadState() {
  canStore = storageWorks();
  if (!canStore) { ui.dataNotice = 'storageOff'; return defaultState(); }
  let text = null;
  try { text = localStorage.getItem(STORAGE_KEY); } catch (e) { text = null; }
  if (!text) return defaultState();
  let parsed;
  try { parsed = JSON.parse(text); } catch (e) {
    // Keep a copy of damaged data (never executed) in case someone can repair it, then start fresh.
    try { localStorage.setItem(DAMAGED_KEY, text.slice(0, 200000)); } catch (e2) { /* ignore */ }
    ui.dataNotice = 'dataRepaired';
    return defaultState();
  }
  const result = validateState(parsed);
  if (result.repaired) {
    ui.dataNotice = 'dataRepaired';
    try { localStorage.setItem(DAMAGED_KEY, text.slice(0, 200000)); } catch (e) { /* ignore */ }
  }
  return result.state;
}
function saveState() {
  if (!canStore) return;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (e) { toast(t('saveFailed')); }
}
