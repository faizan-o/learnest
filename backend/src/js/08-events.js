/* ===================== 8. EVENTS =====================
   One delegated click handler reads data-action="..." and calls ACTIONS[name].
   Forms use data-form="...", text boxes use data-input="...".
   No inline event handlers anywhere (the Content-Security-Policy forbids them). */

const ds = (el, key) => (el && el.dataset[key]) || '';
const isDay = d => DAYS.includes(d);
const isWeekKey = wk => isMondayKey(wk);

function refocus(selector) { const el = document.querySelector(selector); if (el) el.focus(); }
function afterLevel(level) { render(); if (level) celebrate(level); else toast(t('wellDone')); }
function resetChildView() { ui.weekOffset = 0; ui.dayIdx = null; ui.filtersFor = null; }
function weekHasItems(wk) { return weekEntries(wk).length > 0; }
function doQuickPlan(wk) { quickPlan(wk); render(); toast(t('weekReady')); }
function deleteCustom(id) {
  state.custom = state.custom.filter(a => a.id !== id);
  Object.values(state.plans).forEach(weeks => Object.values(weeks).forEach(w => DAYS.forEach(d => { w[d] = w[d].filter(it => it.a !== id); })));
  saveState();
  toast(t('customDeleted'));
  if (parseRoute().name === 'activity') go('activities'); else render();
}
function welcomeError(key) { ui.welcome.error = t(key); render(); }

const ACTIONS = {
  /* --- Top bar and menus --- */
  'toggle-lang': () => { state.lang = lang() === 'ur' ? 'en' : 'ur'; saveState(); render(); },
  'more-menu': () => openMoreMenu(),
  'child-menu': () => openChildMenu(),
  'nav': el => { closeModal(); go(ds(el, 'to')); },
  'close-modal': () => closeModal(),
  'confirm-yes': () => { const f = ui.confirmYes; ui.confirmYes = null; closeModal(); if (f) f(); },
  'pick-child': el => {
    if (!state.children.some(c => c.id === ds(el, 'id'))) return;
    state.activeChild = ds(el, 'id'); saveState(); resetChildView(); closeModal(); render();
  },
  'add-child': () => { closeModal(); ui.welcome = null; go('welcome'); },

  /* --- Welcome (3 steps) --- */
  'w-cancel': () => { ui.welcome = null; go('home'); },
  'w-back': () => { ui.welcome.step = Math.max(1, ui.welcome.step - 1); ui.welcome.error = ''; render(); },
  'w-age': el => {
    ui.welcome.age = clampInt(ds(el, 'age'), 3, 15, 6);
    ui.welcome.error = '';
    document.querySelectorAll('[data-action="w-age"]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.age) === ui.welcome.age)));
    $('#bandShow').textContent = t('ageBand', { band: bandOf(ui.welcome.age) });
    const err = document.querySelector('.welcome .error'); if (err) err.textContent = '';
  },
  'w-next': () => {
    if (!ui.welcome.age) { welcomeError('ageRequired'); return; }
    if (ui.welcome.age < 9) ui.welcome.interests = ui.welcome.interests.filter(s => s !== 'digital');
    ui.welcome.step = 3; ui.welcome.error = ''; render();
  },
  'w-interest': el => {
    const s = ds(el, 'subject');
    if (!SUBJECT_KEYS.includes(s)) return;
    const list = ui.welcome.interests;
    ui.welcome.interests = list.includes(s) ? list.filter(x => x !== s) : list.concat(s);
    el.setAttribute('aria-pressed', String(ui.welcome.interests.includes(s)));
  },
  'w-finish': () => {
    const w = ui.welcome;
    if (!w.name) { w.step = 1; welcomeError('nameRequired'); return; }
    if (!w.age) { w.step = 2; welcomeError('ageRequired'); return; }
    if (state.children.length >= 10) return;
    const c = addChild(w.name, w.age, w.interests.slice());
    ui.welcome = null;
    resetChildView();
    go('home');
    toast(t('childAdded', { name: c.name }));
  },

  /* --- Home and Week plan --- */
  'done': el => afterLevel(setDone(ds(el, 'wk'), ds(el, 'day'), ds(el, 'u'), true)),
  'undone': el => { setDone(ds(el, 'wk'), ds(el, 'day'), ds(el, 'u'), false); render(); },
  'quickplan-home': () => doQuickPlan(weekKeyFor(0)),
  'quickplan': el => {
    const wk = isWeekKey(ds(el, 'wk')) ? ds(el, 'wk') : weekKeyFor(ui.weekOffset);
    if (weekHasItems(wk)) confirmDialog(t('confirmReplace'), () => doQuickPlan(wk)); else doQuickPlan(wk);
  },
  'sug': el => {
    const kind = ds(el, 'kind'), wk = weekKeyFor(0);
    if (kind === 'quickplan') { doQuickPlan(wk); return; }
    if (kind === 'week') { ui.weekOffset = 0; ui.dayIdx = isDay(ds(el, 'day')) ? DAYS.indexOf(ds(el, 'day')) : null; go('week'); return; }
    openAddPicker(wk, ds(el, 'day'), ds(el, 'subject'));
  },
  'week-step': el => { ui.weekOffset = clampInt(ui.weekOffset + Number(ds(el, 'n')), -52, 52, 0); render(); },
  'day-step': el => {
    let i = (ui.dayIdx === null ? 0 : ui.dayIdx) + Number(ds(el, 'n'));
    if (i > 6 && ui.weekOffset < 52) { ui.weekOffset++; i = 0; }
    if (i < 0 && ui.weekOffset > -52) { ui.weekOffset--; i = 6; }
    ui.dayIdx = Math.min(6, Math.max(0, i));
    render();
    refocus(`.day.is-current [data-action="day-step"][data-n="${ds(el, 'n')}"]`);
  },
  'pick-day': el => { ui.dayIdx = clampInt(ds(el, 'idx'), 0, 6, 0); render(); refocus(`.day-chip[data-idx="${ui.dayIdx}"]`); },
  'open-add': el => openAddPicker(isWeekKey(ds(el, 'wk')) ? ds(el, 'wk') : weekKeyFor(ui.weekOffset), ds(el, 'day')),
  'move-item': el => openMoveDialog(ds(el, 'wk'), ds(el, 'day'), ds(el, 'u')),
  'remove-item': el => {
    const item = removeFromPlan(ds(el, 'wk'), ds(el, 'day'), ds(el, 'u'));
    if (!item) return;
    const a = getActivity(item.a);
    render();
    toast(t('removed', { title: a ? actTitle(a) : '' }), { undo: true });
  },
  'undo': () => {
    if (!undoRemove()) return;
    clearTimeout(ui.toastTimer);
    $('#toast-root').innerHTML = '';
    render();
  },
  'copy-week': el => {
    const wk = ds(el, 'wk');
    if (!isWeekKey(wk)) return;
    if (!weekHasItems(shiftWeek(wk, -1))) { toast(t('lastWeekEmpty')); return; }
    confirmDialog(t('confirmCopy'), () => { if (copyLastWeek(wk)) { render(); toast(t('weekCopied')); } });
  },
  'clear-week': el => {
    const wk = ds(el, 'wk');
    if (!isWeekKey(wk)) return;
    confirmDialog(t('confirmClear'), () => { clearWeek(wk); render(); toast(t('weekCleared')); }, true);
  },
  'print-week': () => printWeek(),
  'print-week-now': () => { ui.weekOffset = 0; printWeek(); },

  /* --- Day picker / add picker (dialogs) --- */
  'pk-week': el => { ui.picker.wkOffset = clampInt(ui.picker.wkOffset + Number(ds(el, 'n')), -52, 52, 0); renderDayPicker(); refocus(`[data-action="pk-week"][data-n="${ds(el, 'n')}"]`); },
  'pk-day': el => {
    const p = ui.picker, day = ds(el, 'day');
    if (!p || !isDay(day)) return;
    const wk = weekKeyFor(p.wkOffset);
    const ok = p.mode === 'move' ? moveItem(p.wk, p.day, p.u, wk, day) : addToPlan(p.id, wk, day);
    if (!ok) return;
    closeModal();
    render();
    toast(t(p.mode === 'move' ? 'moved' : 'added', { day: dayName(day) }));
  },
  'pk-subject': el => {
    const s = ds(el, 'subject');
    ui.picker.subject = SUBJECT_KEYS.includes(s) ? s : '';
    document.querySelectorAll('[data-action="pk-subject"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.subject === ui.picker.subject)));
    $('#pkList').innerHTML = addPickerList();
  },
  'pk-allages': () => { ui.picker.allAges = !ui.picker.allAges; renderAddPicker(); refocus('[data-action="pk-allages"]'); },
  'pk-add': el => {
    const p = ui.picker;
    if (!p || !getActivity(ds(el, 'id'))) return;
    if (!addToPlan(ds(el, 'id'), p.wk, p.day)) return;
    closeModal();
    render();
    toast(t('added', { day: dayName(p.day) }));
  },

  /* --- Activities and filters --- */
  'subject': el => {
    const s = ds(el, 'subject');
    if (!s) ui.subjects.clear();
    else if (SUBJECT_KEYS.includes(s)) { if (ui.subjects.has(s)) ui.subjects.delete(s); else ui.subjects.add(s); }
    refreshActivities();
  },
  'toggle-filter': () => { ui.filterOpen = !ui.filterOpen; refreshActivities(); },
  'f-band': el => toggleFilter(el, ui.bands, BANDS),
  'f-time': el => toggleFilter(el, ui.times, TIME_GROUPS.map(g => g.key)),
  'f-screen': el => toggleFilter(el, ui.screens, ['yes', 'no']),
  'clear-filters': () => {
    ui.subjects.clear(); ui.bands.clear(); ui.times.clear(); ui.screens.clear(); ui.q = '';
    const q = $('#q'); if (q) q.value = '';
    refreshActivities();
  },
  'quick-add': el => openDayPicker(ds(el, 'id')),
  'create-custom': () => { closeModal(); openCustomForm(); },

  /* --- Activity detail --- */
  'add-to-plan': el => openDayPicker(ds(el, 'id')),
  'print-activity': () => printActivity(),
  'hide-activity': el => {
    const id = ds(el, 'id');
    if (!LIB_BY_ID.has(id) || state.hidden.includes(id)) return;
    state.hidden.push(id); saveState(); go('activities'); toast(t('hiddenToast'));
  },
  'edit-custom': el => openCustomForm(ds(el, 'id')),
  'delete-custom': el => {
    const a = state.custom.find(x => x.id === ds(el, 'id'));
    if (a) confirmDialog(t('confirmDeleteCustom', { title: a.title }), () => deleteCustom(a.id), true);
  },

  /* --- Parent settings --- */
  'set-lang': el => { state.lang = ds(el, 'v') === 'ur' ? 'ur' : 'en'; saveState(); render(); },
  'edit-child': el => openEditChild(ds(el, 'id')),
  'remove-child': el => {
    const c = state.children.find(x => x.id === ds(el, 'id'));
    if (!c) return;
    confirmDialog(t('confirmRemoveChild', { name: c.name }), () => {
      state.children = state.children.filter(x => x.id !== c.id);
      delete state.plans[c.id];
      if (state.activeChild === c.id) state.activeChild = state.children[0] ? state.children[0].id : null;
      saveState(); resetChildView(); render(); toast(t('customDeleted'));
    }, true);
  },
  'set-pin': () => openPinForm(),
  'remove-pin': () => { state.pin = null; saveState(); render(); toast(t('pinRemoved')); },
  'lock': () => { ui.unlocked = false; render(); },
  'restore-hidden': el => { state.hidden = state.hidden.filter(id => id !== ds(el, 'id')); saveState(); render(); toast(t('restored')); refocus('#hiddenSec h2'); },
  'restore-all': () => { state.hidden = []; saveState(); render(); toast(t('restored')); },
  'export-feedback': () => { if (state.feedback.length) download(`learnnest_feedback_${todayKey()}.csv`, feedbackCsv(), 'text/csv;charset=utf-8'); },
  'export-all': () => download(`learnnest_backup_${todayKey()}.json`, JSON.stringify(state, null, 2), 'application/json'),
  'import-all': () => pickFile('.json,application/json', text => {
    let raw;
    try { raw = JSON.parse(text); } catch (e) { toast(t('importBad')); return; }
    const result = validateState(raw);
    if (!result.state.children.length) { toast(t('importBad')); return; }
    confirmDialog(t('confirmImport'), () => {
      state = result.state; saveState(); resetChildView(); ui.unlocked = !state.pin; go('home'); toast(t('importDone'));
    }, true);
  }),
  'delete-all': () => confirmDialog(t('confirmDeleteAll'), () => {
    const keepLang = state.lang;
    try { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(DAMAGED_KEY); } catch (e) { /* ignore */ }
    state = defaultState();
    state.lang = keepLang;            // language is kept in memory only, so the next screen stays readable
    ui.unlocked = false; resetChildView(); ui.welcome = null;
    go('welcome');
    toast(t('deleted'));
  }, true),

  /* --- Project report --- */
  'import-survey': () => pickFile('.json,application/json', text => {
    let raw;
    try { raw = JSON.parse(text); } catch (e) { toast(t('surveyBad')); return; }
    const s = validateSurvey(raw);
    if (!s) { toast(t('surveyBad')); return; }
    state.report = s; saveState(); render(); toast(t('surveyImported'));
  }),
  'reset-survey': () => { state.report = null; saveState(); render(); },
  'bit': el => {
    ui.bitValue = (ui.bitValue ^ clampInt(ds(el, 'bit'), 1, 128, 1)) & 255;
    $('#binaryDemo').outerHTML = binaryDemoHtml();
    refocus(`[data-action="bit"][data-bit="${ds(el, 'bit')}"]`);
  },
  'gate': el => {
    if (ds(el, 'gate') === 'A') ui.gateA = ui.gateA ? 0 : 1; else ui.gateB = ui.gateB ? 0 : 1;
    $('#binaryDemo').outerHTML = binaryDemoHtml();
    refocus(`[data-action="gate"][data-gate="${ds(el, 'gate') === 'A' ? 'A' : 'B'}"]`);
  },

  /* --- Feedback card (once, after Level 1) --- */
  'fb-star': el => fbUpdate('rating', clampInt(ds(el, 'v'), 1, 5, 1), `[data-action="fb-star"][data-v="${clampInt(ds(el, 'v'), 1, 5, 1)}"]`),
  'fb-choose': el => {
    const q = ds(el, 'q');
    if (!['ease', 'clarity', 'again'].includes(q)) return;
    fbUpdate(q, ds(el, 'v'), `[data-action="fb-choose"][data-q="${q}"][data-v="${CSS.escape(ds(el, 'v'))}"]`);
  },
  'fb-save': () => {
    const f = ui.fb;
    const box = $('#fbComment');
    if (box) f.comment = box.value;
    if (!f.rating) { $('#fbErr').textContent = t('fbNeedRating'); refocus('[data-action="fb-star"]'); return; }
    const clean = validateFeedback({ date: todayKey(), rating: f.rating, ease: f.ease, clarity: f.clarity, again: f.again, comment: f.comment });
    if (clean) state.feedback.push(clean);
    state.feedback = state.feedback.slice(-50);
    state.feedbackAsked = true;
    saveState();
    closeModal();
    toast(t('fbThanks'));
  },
  'fb-skip': () => { state.feedbackAsked = true; saveState(); closeModal(); },
};

function toggleFilter(el, set, allowed) {
  const v = ds(el, 'v');
  if (!allowed.includes(v)) return;
  const fromChip = !!el.closest('#activeFilters');
  if (set.has(v)) set.delete(v); else set.add(v);
  refreshActivities();
  if (fromChip) refocus('#filterBtn');
  else refocus(`#filterPanel [data-action="${el.dataset.action}"][data-v="${v}"]`);
}
function fbUpdate(key, value, focusSel) {
  const box = $('#fbComment');
  if (box) ui.fb.comment = box.value;
  ui.fb[key] = value;
  setModalContent(feedbackHtml());
  refocus(focusSel);
}

/* ---------- Forms ---------- */
const FORMS = {
  'w-name': form => {
    const raw = form.elements.name.value;
    const name = cleanText(raw, 20);
    ui.welcome.name = name;
    if (!name) { welcomeError('nameRequired'); refocus('#wName'); return; }
    const changed = name !== raw.replace(/\s+/g, ' ').trim();
    ui.welcome.step = 2; ui.welcome.error = '';
    render();
    if (changed) toast(t('symbolsRemoved'));
  },
  'custom': form => {
    const el = form.elements;
    const err = $('#customErr');
    const title = cleanText(el.title.value, 60);
    const minutes = Number(el.minutes.value);
    const steps = linesToList(el.steps.value, 15, 200);
    if (!title) { err.textContent = t('errTitle'); el.title.focus(); return; }
    if (!Number.isInteger(minutes) || minutes < 5 || minutes > 240) { err.textContent = t('errMinutes'); el.minutes.focus(); return; }
    if (!steps.length) { err.textContent = t('errSteps'); el.steps.focus(); return; }
    const id = form.dataset.id;
    const existing = id ? state.custom.find(a => a.id === id) : null;
    if (!existing && state.custom.length >= 200) return;
    const clean = cleanCustomActivity({
      id: existing ? existing.id : undefined, title, subject: el.subject.value, ageBand: el.band.value,
      duration: minutes, materials: linesToList(el.materials.value, 15, 120), steps,
    });
    if (existing) Object.assign(existing, clean); else state.custom.push(clean);
    saveState();
    closeModal();
    go('activity/' + clean.id);
    toast(t('customSaved'));
  },
  'edit-child': form => {
    const c = state.children.find(x => x.id === form.dataset.id);
    if (!c) return;
    const name = cleanText(form.elements.name.value, 20);
    if (!name) { $('#childErr').textContent = t('nameRequired'); form.elements.name.focus(); return; }
    c.name = name;
    c.age = clampInt(form.elements.age.value, 3, 15, c.age);
    if (c.age < 9) c.interests = c.interests.filter(s => s !== 'digital');
    saveState(); ui.filtersFor = null; closeModal(); render(); toast(t('customSaved'));
  },
  'pin-set': form => {
    const p1 = form.elements.pin1.value, p2 = form.elements.pin2.value;
    const err = $('#pinSetErr');
    if (!isValidPin(p1)) { err.textContent = t('pinBad'); form.elements.pin1.focus(); return; }
    if (p1 !== p2) { err.textContent = t('pinMismatch'); form.elements.pin2.focus(); return; }
    state.pin = makePinRecord(p1);
    ui.unlocked = true;
    saveState(); closeModal(); render(); toast(t('pinSaved'));
  },
  'pin-unlock': form => {
    const input = form.elements[0];
    const err = $('#pinErr');
    const wait = Math.ceil((ui.pinLockUntil - Date.now()) / 1000);
    if (wait > 0) { err.textContent = t('pinLocked', { s: wait }); input.value = ''; return; }
    if (checkPin(input.value)) { ui.unlocked = true; ui.pinFails = 0; render(); return; }
    ui.pinFails += 1;
    input.value = '';
    if (ui.pinFails >= 5) { ui.pinFails = 0; ui.pinLockUntil = Date.now() + 30000; err.textContent = t('pinLocked', { s: 30 }); }
    else err.textContent = t('pinWrong');
    input.focus();
  },
};

/* ---------- Touch swipe (Week Plan on phones) ---------- */
let touchStart = null;
function onTouchStart(e) {
  const day = e.target.closest('.day.is-current');
  touchStart = day && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
}
function onTouchEnd(e) {
  if (!touchStart || window.innerWidth >= 1024) return;
  const dx = e.changedTouches[0].clientX - touchStart.x, dy = e.changedTouches[0].clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(dx) < 60 || Math.abs(dy) > 50) return;
  const forward = lang() === 'ur' ? dx > 0 : dx < 0;  // right-to-left reading in Urdu
  ACTIONS['day-step']({ dataset: { n: forward ? '1' : '-1' } });
}

/* ---------- Drag and drop (Week Plan on laptops; optional) ---------- */
function onDragStart(e) {
  const li = e.target.closest('[data-drag]');
  if (!li) return;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', JSON.stringify({ wk: li.dataset.wk, day: li.dataset.day, u: li.dataset.u }));
}
function onDragOver(e) {
  const day = e.target.closest('[data-drop-day]');
  if (!day) return;
  e.preventDefault();
  document.querySelectorAll('.drag-over').forEach(d => { if (d !== day) d.classList.remove('drag-over'); });
  day.classList.add('drag-over');
}
function onDragLeave(e) {
  const day = e.target.closest('[data-drop-day]');
  if (day && !day.contains(e.relatedTarget)) day.classList.remove('drag-over');
}
function onDrop(e) {
  const day = e.target.closest('[data-drop-day]');
  document.querySelectorAll('.drag-over').forEach(d => d.classList.remove('drag-over'));
  if (!day) return;
  e.preventDefault();
  let src;
  try { src = JSON.parse(e.dataTransfer.getData('text/plain')); } catch (err) { return; }
  if (!isPlainObject(src) || !isWeekKey(src.wk) || !isDay(src.day) || typeof src.u !== 'string') return;
  const toDay = day.dataset.dropDay, toWk = day.dataset.wk;
  if (!isDay(toDay) || !isWeekKey(toWk)) return;
  if (moveItem(src.wk, src.day, src.u, toWk, toDay)) { render(); toast(t('moved', { day: dayName(toDay) })); }
}

/* ---------- Keyboard: Esc closes dialogs; Tab stays inside an open dialog ---------- */
function onKeyDown(e) {
  const modal = document.querySelector('#modal-root .modal');
  if (!modal) return;
  if (e.key === 'Escape') { if (!ui.modalNoDismiss) { e.preventDefault(); closeModal(); } return; }
  if (e.key !== 'Tab') return;
  const items = [...modal.querySelectorAll('button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null);
  if (!items.length) { e.preventDefault(); modal.focus(); return; }
  const first = items[0], last = items[items.length - 1];
  if (e.shiftKey && (document.activeElement === first || document.activeElement === modal)) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  else if (!modal.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
}

function bindEvents() {
  document.addEventListener('click', e => {
    if (e.target.matches('[data-overlay]')) { if (!ui.modalNoDismiss) closeModal(); return; }
    const el = e.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const fn = ACTIONS[el.dataset.action];
    if (!fn) return;
    e.preventDefault();
    fn(el, e);
  });
  document.addEventListener('submit', e => {
    const form = e.target.closest('[data-form]');
    e.preventDefault();                       // nothing is ever sent anywhere
    if (form && FORMS[form.dataset.form]) FORMS[form.dataset.form](form);
  });
  document.addEventListener('input', e => {
    const kind = e.target.dataset && e.target.dataset.input;
    if (kind === 'search') { ui.q = String(e.target.value).slice(0, 60); const r = $('#results'); if (r) r.innerHTML = resultsHtml(); }
    else if (kind === 'pk-q' && ui.picker) { ui.picker.q = String(e.target.value).slice(0, 60); $('#pkList').innerHTML = addPickerList(); }
  });
  document.addEventListener('change', e => {
    if (e.target.dataset && e.target.dataset.input === 'motion') { state.reduceMotion = e.target.checked; saveState(); applyMotion(); }
  });
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('touchstart', onTouchStart, { passive: true });
  document.addEventListener('touchend', onTouchEnd, { passive: true });
  document.addEventListener('dragstart', onDragStart);
  document.addEventListener('dragover', onDragOver);
  document.addEventListener('dragleave', onDragLeave);
  document.addEventListener('drop', onDrop);
  window.addEventListener('hashchange', () => { if ($('#modal-root').firstChild) { ui.modalOnClose = null; closeModal(); } render(); });
  window.addEventListener('afterprint', clearPrintMode);
}
