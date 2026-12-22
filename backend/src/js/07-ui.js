/* ===================== 7. UI (screens, cards and dialogs) =====================
   Every screen is a function that returns an HTML string. Every piece of text
   that could come from a user or from storage goes through esc() or T(). */

const $ = sel => document.querySelector(sel);
const ROUTES = ['home', 'week', 'activities', 'activity', 'progress', 'settings', 'help', 'about', 'how', 'report', 'welcome'];
const TAB_OF = { home: 'home', week: 'week', activities: 'activities', activity: 'activities', progress: 'progress' };

function parseRoute() {
  const parts = (location.hash || '').replace(/^#\/?/, '').split('/');
  const name = ROUTES.includes(parts[0]) ? parts[0] : 'home';
  const arg = parts[1] && /^[A-Za-z0-9-]{1,40}$/.test(parts[1]) ? parts[1] : '';
  return { name, arg };
}
/* Go to a screen now (pushState does not fire hashchange, so the screen is drawn once, at once).
   The browser Back button still works: it fires hashchange, which calls render(). */
function go(path) {
  const h = '#/' + path;
  if (location.hash !== h) history.pushState(null, '', h);
  render();
}
function weekOffsetOf(wk) { return Math.round((parseKey(wk) - parseKey(weekKeyFor(0))) / (7 * 864e5)); }
function arrow(dir) { return `<span class="flip" aria-hidden="true">${dir === 'prev' ? '‹' : '›'}</span>`; }

/* ---------- Page chrome ---------- */
function applyLang() {
  const html = document.documentElement;
  html.lang = lang();
  html.dir = lang() === 'ur' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  const lb = $('#langBtn');
  lb.textContent = lang() === 'ur' ? 'English' : 'اردو';
  lb.setAttribute('lang', lang() === 'ur' ? 'en' : 'ur');
  lb.setAttribute('aria-label', t('switchLang'));
  $('#moreBtn').setAttribute('aria-label', t('moreTitle'));
}
function applyMotion() { document.documentElement.classList.toggle('reduce-motion', !!state.reduceMotion); }
function updateChrome(route, welcome) {
  document.body.classList.toggle('is-welcome', welcome);
  const tab = TAB_OF[route.name] || '';
  document.querySelectorAll('.tab').forEach(a => {
    if (a.dataset.tab === tab && !welcome) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const c = currentChild();
  $('#childName').textContent = c ? c.name : '';
  $('#childBtn').setAttribute('aria-label', c ? `${c.name}: ${t('childMenuTitle')}` : t('childMenuTitle'));
}

/* ---------- Main render ---------- */
function clearPrintMode() {
  document.body.classList.remove('print-activity', 'print-week');
  const sheet = $('#print-sheet');
  if (sheet) sheet.innerHTML = '';
}
function render() {
  clearPrintMode();
  applyLang();
  applyMotion();
  const route = parseRoute();
  const welcome = !state.children.length || route.name === 'welcome';
  if (welcome && !ui.welcome) ui.welcome = { step: 1, name: '', age: null, interests: [], error: '' };
  if (!welcome) ui.welcome = null;
  let html;
  if (welcome) html = viewWelcome();
  else {
    switch (route.name) {
      case 'week': html = viewWeek(); break;
      case 'activities': html = viewActivities(); break;
      case 'activity': html = viewDetail(route.arg); break;
      case 'progress': html = viewProgress(); break;
      case 'settings': html = viewSettings(); break;
      case 'help': html = viewHelp(); break;
      case 'about': html = viewAbout(); break;
      case 'how': html = viewHow(); break;
      case 'report': html = viewReport(); break;
      default: html = viewHome();
    }
  }
  destroyCharts();
  const main = $('#main');
  main.innerHTML = html;
  updateChrome(route, welcome);
  // Bars: widths are set through CSSOM (allowed by the Content-Security-Policy).
  main.querySelectorAll('[data-w]').forEach(el => { el.style.width = clampInt(el.dataset.w, 0, 100, 0) + '%'; });
  if (route.name === 'report' && !welcome) enhanceCharts();
  const key = welcome ? 'welcome' + (ui.welcome ? ui.welcome.step : '') : route.name + '/' + route.arg;
  if (key !== ui.lastRoute) {
    ui.lastRoute = key;
    window.scrollTo(0, 0);
    const nameBox = welcome && ui.welcome && ui.welcome.step === 1 ? $('#wName') : null;
    const h = main.querySelector('h1');
    if (nameBox) nameBox.focus({ preventScroll: true });
    else if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
}

/* ---------- Small building blocks ---------- */
function subjTag(key) { return `<span class="tag subj-${esc(key)}">${esc(subjectInfo(key).emoji)} ${esc(subjName(key, true))}</span>`; }
function actCard(a, opts) {
  const s = subjectInfo(a.subject);
  return `<article class="act-card subj-${esc(a.subject)}">
    <a class="act-link" href="#/activity/${esc(a.id)}">
      <span class="act-emoji" aria-hidden="true">${esc(s.emoji)}</span>
      <span class="act-text"><span class="act-subject">${esc(subjName(a.subject))}${a.custom ? ` · <span class="tag mine-tag">${T('myActivity')}</span>` : ''}</span>
        <span class="act-title">${esc(actTitle(a))}</span>
        <span class="act-meta">⏱ ${T('minutes', { n: a.duration })} · ${T('ages', { band: a.ageBand })}${a.screen ? ' · 📱' : ''}</span></span>
    </a>
    ${opts && opts.noAdd ? '' : `<button type="button" class="btn btn-ghost btn-small" data-action="quick-add" data-id="${esc(a.id)}" aria-label="${esc(t('addToPlan') + ': ' + actTitle(a))}">${T('add')}</button>`}
  </article>`;
}
function levelBlock(c) {
  const li = levelInfo(c);
  return `<section class="card level-card" aria-labelledby="lvlH">
    <div class="level-head"><h2 id="lvlH" class="level-pill">⭐ ${T('levelN', { n: li.level })}</h2></div>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${li.into}" aria-label="${T('levelProgress', { into: li.into, next: li.next })}"><span class="bar-fill" data-w="${li.into * 10}"></span></div>
    <p class="level-text">${T('levelProgress', { into: li.into, next: li.next })}</p>
  </section>`;
}
function suggestionCard(s) {
  const label = s.action === 'quickplan' ? t('actMakePlan') : s.action === 'week' ? t('actOpenWeek') : t('actAddOne');
  return `<div class="card tip-card" data-sug="${esc(s.id)}"><span aria-hidden="true">💡</span><p>${esc(s.text)}</p>
    <button type="button" class="btn btn-ghost btn-small" data-action="sug" data-kind="${esc(s.action)}" data-subject="${esc(s.subject || '')}" data-day="${esc(s.day || '')}">${esc(label)}</button></div>`;
}

/* ---------- Welcome (3 steps) ---------- */
function viewWelcome() {
  const w = ui.welcome;
  const adding = state.children.length > 0;
  const dots = [1, 2, 3].map(n => `<span class="${n <= w.step ? 'on' : ''}"></span>`).join('');
  const cancel = adding ? `<button type="button" class="btn btn-ghost" data-action="w-cancel">${T('cancel')}</button>` : '';
  const back = `<button type="button" class="btn btn-ghost" data-action="w-back">${T('back')}</button>`;
  let body;
  if (w.step === 1) {
    body = `<form data-form="w-name" novalidate>
      <label class="field"><span>${T('askName')}</span>
        <input class="input" id="wName" name="name" maxlength="20" autocomplete="off" spellcheck="false" value="${esc(w.name)}" placeholder="${T('namePlaceholder')}" aria-describedby="wNameHint wNameErr"></label>
      <p class="muted small" id="wNameHint">${T('nameHint')}</p>
      <p class="error" id="wNameErr" role="alert">${esc(w.error)}</p>
      <div class="btn-row">${cancel}<button class="btn btn-primary" type="submit" id="wNext">${T('next')}</button></div></form>
      ${adding ? '' : `<p class="muted small section-gap">${T('haveBackup')} <button type="button" class="btn btn-ghost btn-small" data-action="import-all">${T('importAll')}</button></p>`}`;
  } else if (w.step === 2) {
    const ages = [];
    for (let a = 3; a <= 15; a++) ages.push(`<button type="button" class="chip" data-action="w-age" data-age="${a}" aria-pressed="${w.age === a}">${a}</button>`);
    body = `<h2>${T('askAge', { name: w.name })}</h2><div class="age-grid" role="group" aria-label="${T('ageLabel')}">${ages.join('')}</div>
      <p class="band-show" id="bandShow" aria-live="polite">${w.age ? T('ageBand', { band: bandOf(w.age) }) : ''}</p>
      <p class="error" role="alert">${esc(w.error)}</p>
      <div class="btn-row">${back}<button type="button" class="btn btn-primary" data-action="w-next" id="wNext">${T('next')}</button></div>`;
  } else {
    const chips = SUBJECTS.filter(s => s.key !== 'digital' || (w.age || 0) >= 9).map(s =>
      `<button type="button" class="chip subj-${s.key}" data-action="w-interest" data-subject="${s.key}" aria-pressed="${w.interests.includes(s.key)}"><span aria-hidden="true">${s.emoji}</span> ${esc(subjName(s.key))}</button>`).join('');
    body = `<h2>${T('askInterests', { name: w.name })}</h2><p class="muted">${T('interestsHint')}</p>
      <div class="interest-grid">${chips}</div>
      <div class="btn-row section-gap">${back}<button type="button" class="btn btn-primary btn-big" data-action="w-finish" id="wFinish">${T('startBtn')} 🚀</button></div>`;
  }
  return `<section class="welcome">
    <div class="card hero center"><h1>${adding ? T('addChildTitle') : T('welcomeTitle')}</h1>${adding ? '' : `<p>${T('welcomeIntro')}</p>`}</div>
    <div class="card"><div class="steps-dots" aria-hidden="true">${dots}</div><p class="muted small">${T('stepOf', { n: w.step })}</p>${body}</div>
    <p class="muted small center">🔒 ${T('privacyNote')}</p></section>`;
}

/* ---------- Home ---------- */
function greetingKey() { const h = new Date().getHours(); return h < 12 ? 'greetMorning' : h < 17 ? 'greetAfternoon' : 'greetEvening'; }
function viewHome() {
  const c = currentChild();
  const wk = weekKeyFor(0), day = todayDay();
  const items = getWeek(wk)[day].map(item => ({ item, a: getActivity(item.a) })).filter(x => x.a);
  const sug = suggestions(c, wk)[0];
  const cards = items.map(({ item, a }) => `
    <article class="act-card big subj-${esc(a.subject)} ${item.d ? 'is-done' : ''}">
      <a class="act-link" href="#/activity/${esc(a.id)}"><span class="act-emoji" aria-hidden="true">${esc(subjectInfo(a.subject).emoji)}</span>
        <span class="act-text"><span class="act-subject">${esc(subjName(a.subject))}</span><span class="act-title">${esc(actTitle(a))}</span><span class="act-meta">⏱ ${T('minutes', { n: a.duration })}</span></span></a>
      ${item.d
        ? `<div class="done-row"><span class="done-badge">✓ ${T('doneShort')}</span><button type="button" class="btn btn-ghost btn-small" data-action="undone" data-wk="${wk}" data-day="${day}" data-u="${esc(item.u)}">${T('notDoneYet')}</button></div>`
        : `<button type="button" class="btn btn-done" data-action="done" data-wk="${wk}" data-day="${day}" data-u="${esc(item.u)}">${T('done')}</button>`}
    </article>`).join('');
  const allDone = items.length && items.every(x => x.item.d);
  const empty = `<div class="card empty"><span class="big-emoji" aria-hidden="true">🌤️</span><p>${T('noToday')}</p>
    <div class="btn-row"><button type="button" class="btn btn-primary btn-big" data-action="quickplan-home">${T('makeWeek')}</button>
    <button type="button" class="btn btn-ghost" data-action="open-add" data-wk="${wk}" data-day="${day}">${T('addOne')}</button></div></div>`;
  return `<section class="card hero"><h1 class="greet">${T(greetingKey(), { name: c.name })} <span aria-hidden="true">☀️</span></h1>
      <p class="muted">${T('todayIs', { date: fmtDate(todayDate(), true) })}${day === 'sun' ? ' · 👨‍👩‍👧 ' + T('familyDay') : ''}</p></section>
    <section aria-labelledby="todayH"><h2 id="todayH">${T('todayTitle')}</h2>
      ${items.length ? `<div class="today-list">${cards}</div>${allDone ? `<p class="center"><strong>${T('allDoneToday')}</strong></p>` : ''}` : empty}</section>
    <div class="section-gap">${levelBlock(c)}</div>
    ${sug ? suggestionCard(sug) : ''}`;
}

/* ---------- Week plan ---------- */
function viewWeek() {
  const wk = weekKeyFor(ui.weekOffset);
  const w = getWeek(wk);
  if (ui.dayIdx === null) ui.dayIdx = ui.weekOffset === 0 ? dayIndexOf(todayDate()) : 0;
  const todayK = todayKey();
  const chips = DAYS.map((d, i) => `<button type="button" class="day-chip ${w[d].length ? 'has-items' : ''}" data-action="pick-day" data-idx="${i}" aria-pressed="${i === ui.dayIdx}">${esc(dayShort(d))}<small>${dateOfDay(wk, d).getDate()}</small></button>`).join('');
  const days = DAYS.map((d, i) => {
    const mins = dayMinutes(w, d);
    const items = w[d].map(item => {
      const a = getActivity(item.a);
      if (!a) return '';
      return `<li class="plan-item subj-${esc(a.subject)} ${item.d ? 'is-done' : ''}" draggable="true" data-drag="1" data-wk="${wk}" data-day="${d}" data-u="${esc(item.u)}">
        <a class="pi-title" href="#/activity/${esc(a.id)}"><span aria-hidden="true">${esc(subjectInfo(a.subject).emoji)}</span> ${esc(actTitle(a))}</a>
        <span class="pi-meta">⏱ ${T('minutes', { n: a.duration })}${a.screen ? ' · 📱' : ''}</span>
        <div class="pi-actions">
          <button type="button" class="icon-btn ${item.d ? 'on' : ''}" data-action="${item.d ? 'undone' : 'done'}" data-wk="${wk}" data-day="${d}" data-u="${esc(item.u)}" aria-pressed="${item.d}" aria-label="${esc((item.d ? t('markNotDone') : t('markDone')) + ': ' + actTitle(a))}">✓</button>
          <button type="button" class="icon-btn" data-action="move-item" data-wk="${wk}" data-day="${d}" data-u="${esc(item.u)}" aria-label="${esc(t('move') + ': ' + actTitle(a))}">⇄</button>
          <button type="button" class="icon-btn danger" data-action="remove-item" data-wk="${wk}" data-day="${d}" data-u="${esc(item.u)}" aria-label="${esc(t('remove') + ': ' + actTitle(a))}">✕</button>
        </div></li>`;
    }).join('');
    const isToday = dateKey(dateOfDay(wk, d)) === todayK;
    return `<section class="day ${i === ui.dayIdx ? 'is-current' : ''} ${d === 'sun' ? 'is-sunday' : ''} ${isToday ? 'is-today' : ''}" data-drop-day="${d}" data-wk="${wk}" aria-labelledby="dh-${d}">
      <div class="day-head">
        <button type="button" class="icon-btn phone-only" data-action="day-step" data-n="-1" aria-label="${T('prevDay')}">${arrow('prev')}</button>
        <h2 id="dh-${d}">${esc(dayName(d))}<small>${esc(fmtDate(dateOfDay(wk, d)))}</small></h2>
        <button type="button" class="icon-btn phone-only" data-action="day-step" data-n="1" aria-label="${T('nextDay')}">${arrow('next')}</button>
      </div>
      ${d === 'sun' ? `<p class="family-tag">👨‍👩‍👧 ${T('familyDay')}</p>` : ''}
      ${items ? `<ul class="day-items">${items}</ul>` : `<p class="day-empty">${T('emptyDay')}</p>`}
      <p class="day-total ${mins > MAX_DAY_MINUTES ? 'over' : ''}">⏱ ${T('minutes', { n: mins })}</p>
      <button type="button" class="btn btn-ghost btn-small" data-action="open-add" data-wk="${wk}" data-day="${d}">${T('addActivity')}</button>
    </section>`;
  }).join('');
  return `<div class="page-head"><h1>${T('weekTitle')}</h1>
      <div class="week-nav"><button type="button" class="icon-btn" data-action="week-step" data-n="-1" aria-label="${T('prevWeek')}">${arrow('prev')}</button>
      <span class="week-label" aria-live="polite">${ui.weekOffset === 0 ? T('thisWeek') + ' · ' : ''}${esc(weekRangeLabel(wk))}</span>
      <button type="button" class="icon-btn" data-action="week-step" data-n="1" aria-label="${T('nextWeek')}">${arrow('next')}</button></div></div>
    <button type="button" class="btn btn-primary btn-big" data-action="quickplan" data-wk="${wk}">${T('makeWeek')}</button>
    <div class="week-tools">
      <button type="button" class="btn btn-ghost btn-small" data-action="copy-week" data-wk="${wk}">${T('copyLastWeek')}</button>
      <button type="button" class="btn btn-ghost btn-small" data-action="clear-week" data-wk="${wk}">${T('clearWeek')}</button>
      <button type="button" class="btn btn-ghost btn-small" data-action="print-week">${T('printWeek')}</button>
    </div>
    <div class="day-chips phone-only" role="group" aria-label="${T('weekTitle')}">${chips}</div>
    <div class="week-grid" id="weekGrid">${days}</div>
    <p class="muted small drag-hint">${T('dragHint')}</p>`;
}

/* ---------- Activities ---------- */
function filterChipsHtml() {
  const chips = [];
  ui.bands.forEach(b => chips.push({ g: 'f-band', v: b, label: t('ages', { band: b }) }));
  ui.times.forEach(k => chips.push({ g: 'f-time', v: k, label: t(k) }));
  ui.screens.forEach(k => chips.push({ g: 'f-screen', v: k, label: k === 'yes' ? t('screenYes') : t('screenNo') }));
  return chips.map(c => `<button type="button" class="chip" data-action="${c.g}" data-v="${esc(c.v)}" aria-label="${esc(t('removeFilter', { f: c.label }))}">${esc(c.label)} ✕</button>`).join('');
}
function resultsHtml() {
  const list = filterActivities(visibleActivities(), ui);
  return `<p class="results-count" aria-live="polite">${T('resultsCount', { n: list.length })}</p>
    ${list.length ? `<div class="grid-cards">${list.map(a => actCard(a)).join('')}</div>` : `<div class="card empty"><span class="big-emoji" aria-hidden="true">🔍</span><p>${T('noResults')}</p></div>`}`;
}
function viewActivities() {
  const c = currentChild();
  if (ui.filtersFor !== c.id) {  // first visit for this child: show their age band (visible, removable chip)
    ui.filtersFor = c.id;
    ui.bands = new Set([bandOf(c.age)]); ui.subjects.clear(); ui.times.clear(); ui.screens.clear(); ui.q = '';
  }
  const subjButtons = SUBJECTS.map(s => `<button type="button" class="subj-btn subj-${s.key}" data-action="subject" data-subject="${s.key}" aria-pressed="${ui.subjects.has(s.key)}"><span class="ico" aria-hidden="true">${s.emoji}</span><span>${esc(subjName(s.key))}</span></button>`).join('');
  const group = (title, action, values, labelFn) => `<div class="filter-group" role="group" aria-label="${esc(title)}"><h3>${esc(title)}</h3><div class="chip-list">
    ${values.map(v => `<button type="button" class="chip" data-action="${action}" data-v="${esc(v)}" aria-pressed="false">${esc(labelFn(v))}</button>`).join('')}</div></div>`;
  return `<div class="page-head"><h1>${T('actTitle')}</h1>
      <button type="button" class="btn btn-ghost btn-small" data-action="create-custom">${T('createOwn')}</button></div>
    <div class="toolbar">
      <label class="search"><span class="sr-only">${T('searchLabel')}</span><input class="input" type="search" id="q" data-input="search" maxlength="60" autocomplete="off" value="${esc(ui.q)}" placeholder="${T('searchPlaceholder')}"></label>
      <button type="button" class="btn btn-ghost" data-action="toggle-filter" id="filterBtn" aria-expanded="${ui.filterOpen}" aria-controls="filterPanel">⚙️ ${T('filterBtn')}</button>
    </div>
    <div class="subject-grid" role="group" aria-label="${T('fSubject')}">
      <button type="button" class="subj-btn subj-all" data-action="subject" data-subject="" aria-pressed="${ui.subjects.size === 0}"><span class="ico" aria-hidden="true">🌈</span><span>${T('allSubjects')}</span></button>${subjButtons}</div>
    <div class="card filter-panel" id="filterPanel" ${ui.filterOpen ? '' : 'hidden'}>
      <h2>${T('filtersTitle')}</h2><p class="muted small">${T('filterHelp')}</p>
      ${group(t('ageGroup'), 'f-band', BANDS, b => t('ages', { band: b }))}
      ${group(t('timeGroup'), 'f-time', TIME_GROUPS.map(g => g.key), k => t(k))}
      ${group(t('screenGroup'), 'f-screen', ['no', 'yes'], k => (k === 'yes' ? t('screenYes') : t('screenNo')))}
      <button type="button" class="btn btn-ghost btn-small" data-action="clear-filters">${T('clearFilters')}</button>
    </div>
    <div class="active-filters" id="activeFilters">${filterChipsHtml()}</div>
    <div id="results">${resultsHtml()}</div>`;
}
/* Update the Activities screen in place (keeps keyboard focus where it is). */
function refreshActivities() {
  document.querySelectorAll('[data-action="subject"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.subject ? ui.subjects.has(b.dataset.subject) : ui.subjects.size === 0)));
  const sets = { 'f-band': ui.bands, 'f-time': ui.times, 'f-screen': ui.screens };
  Object.keys(sets).forEach(g => document.querySelectorAll(`#filterPanel [data-action="${g}"]`).forEach(b => b.setAttribute('aria-pressed', String(sets[g].has(b.dataset.v)))));
  const n = ui.bands.size + ui.times.size + ui.screens.size;
  const fb = $('#filterBtn');
  if (fb) { fb.textContent = `⚙️ ${t('filterBtn')}${n ? ` (${n})` : ''}`; fb.setAttribute('aria-expanded', String(ui.filterOpen)); }
  const panel = $('#filterPanel');
  if (panel) panel.hidden = !ui.filterOpen;
  const af = $('#activeFilters');
  if (af) af.innerHTML = filterChipsHtml();
  const r = $('#results');
  if (r) r.innerHTML = resultsHtml();
}

/* ---------- Activity detail ---------- */
function viewDetail(id) {
  const a = getActivity(id);
  if (!a) return `<div class="card empty"><span class="big-emoji" aria-hidden="true">🤔</span><h1>${T('notFound')}</h1><a class="btn btn-primary" href="#/activities">${T('tabActivities')}</a></div>`;
  const s = subjectInfo(a.subject);
  // In Urdu the headings are Urdu (right-to-left) but the step-by-step text stays English (left-to-right).
  const enBody = lang() === 'ur' && !a.custom;
  const inner = enBody ? ' lang="en" dir="ltr"' : (a.custom ? ' dir="auto"' : '');
  const orUse = enBody ? 'or use' : t('orUse');
  const sec = (key, html, cls) => `<section class="sec ${cls || ''}"><h2>${T(key)}</h2><div${inner}>${html}</div></section>`;
  const ul = arr => `<ul>${arr.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const meta = `<div class="meta-row">${subjTag(a.subject)}<span class="tag">${T('ages', { band: a.ageBand })}</span><span class="tag">⏱ ${T('minutes', { n: a.duration })}</span><span class="tag">${a.screen ? '📱 ' + T('screenYes') : '📵 ' + T('screenNo')}</span>${a.custom ? `<span class="tag mine-tag">${T('myActivity')}</span>` : ''}</div>`;
  const actions = a.custom
    ? `<button type="button" class="btn btn-primary" data-action="add-to-plan" data-id="${esc(a.id)}">${T('addToPlan')}</button>
       <button type="button" class="btn btn-ghost" data-action="print-activity">${T('printActivity')}</button>
       <button type="button" class="btn btn-ghost" data-action="edit-custom" data-id="${esc(a.id)}">${T('edit')}</button>
       <button type="button" class="btn btn-ghost" data-action="delete-custom" data-id="${esc(a.id)}">${T('del')}</button>`
    : `<button type="button" class="btn btn-primary" data-action="add-to-plan" data-id="${esc(a.id)}">${T('addToPlan')}</button>
       <button type="button" class="btn btn-ghost" data-action="print-activity">${T('printActivity')}</button>
       <button type="button" class="btn btn-ghost" data-action="hide-activity" data-id="${esc(a.id)}">${T('notForUs')}</button>`;
  let body;
  if (a.custom) {
    body = `<div class="detail-grid">
      ${a.materials.length ? sec('secMaterials', ul(a.materials)) : ''}
      ${sec('secSteps', `<ol class="steps-list">${a.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`, 'span-2')}</div>
      <p class="note note-info">${T('customNote')}</p>`;
  } else {
    body = `<div class="detail-grid">
      ${sec('secWhy', `<p>${esc(a.whyItMatters)}</p>`)}
      ${sec('secMaterials', `<ul>${a.materials.map(m => `<li>${esc(m.item)} <span class="sub">(${esc(orUse)}: ${esc(m.sub)})</span></li>`).join('')}</ul>`)}
      ${sec('secPrepare', ul(a.prepare))}
      ${sec('secSafety', `<p>⚠️ ${esc(a.safety)}</p>`, 'safety')}
      ${sec('secSteps', `<ol class="steps-list">${a.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`, 'span-2')}
      ${sec('secScript', `<ul>${a.parentScript.map(x => `<li>💬 ${esc(x)}</li>`).join('')}</ul>`)}
      ${sec('secTalk', ul(a.talkAbout))}
      ${sec('secEasier', `<p>🟢 ${esc(a.easier)}</p>`)}
      ${sec('secHarder', `<p>🔵 ${esc(a.harder)}</p>`)}
      ${sec('secSuccess', `<p>🌟 ${esc(a.successSigns)}</p>`, 'span-2')}</div>`;
  }
  return `<article class="detail">
    <p class="print-only print-brand">LearnNest · ${esc(a.id)}</p>
    <a class="back-link btn btn-ghost btn-small" href="#/activities">${T('backToList')}</a>
    <div class="card section-gap">
      <div class="detail-head subj-${esc(a.subject)}"><span class="act-emoji" aria-hidden="true">${esc(s.emoji)}</span>
        <div><h1 class="detail-title">${esc(actTitle(a))}</h1>${lang() === 'ur' && !a.custom ? `<p class="muted small" lang="en" dir="ltr">${esc(a.title)}</p>` : ''}${meta}</div></div>
      ${a.custom ? '' : `<p class="note note-info"><strong>${T('secGoal')}:</strong> ${esc(actGoal(a))}</p>`}
      ${a.subject === 'deen' ? `<p class="note note-warn" data-verify="1">📖 ${T('deenVerify')}</p>` : ''}
      ${lang() === 'ur' && !a.custom ? `<p class="note note-info screen-only">${T('stepsEnglishNote')}</p>` : ''}
    </div>
    <div class="detail-actions">${actions}</div>
    ${body}
  </article>`;
}

/* ---------- Progress ---------- */
function ringSvg(pct) {
  const r = 52, C = 2 * Math.PI * r;
  return `<svg class="ring" viewBox="0 0 140 140" role="img" aria-label="${T('weekDonePct', { pct })}">
    <circle class="ring-bg" cx="70" cy="70" r="${r}" fill="none" stroke-width="16"></circle>
    <circle class="ring-fg" cx="70" cy="70" r="${r}" fill="none" stroke-width="16" stroke-linecap="round" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C * (1 - pct / 100)).toFixed(2)}" transform="rotate(-90 70 70)"></circle>
    <text class="ring-num" x="70" y="80" text-anchor="middle">${pct}%</text></svg>`;
}
function viewProgress() {
  const c = currentChild();
  const wk = weekKeyFor(0);
  const entries = weekEntries(wk);
  const doneN = entries.filter(e => e.item.d).length;
  const pct = entries.length ? Math.round(doneN / entries.length * 100) : 0;
  const counts = {};
  SUBJECT_KEYS.forEach(k => { counts[k] = 0; });
  entries.forEach(e => { counts[e.act.subject]++; });
  const maxCount = Math.max(1, ...Object.values(counts));
  const shown = SUBJECTS.filter(s => s.key !== 'digital' || c.age >= 9);
  const bars = shown.map(s => `<div class="balance-row subj-${s.key}"><span class="lbl">${s.emoji} ${esc(subjName(s.key, true))}</span>
    <div class="bar" aria-hidden="true"><span class="bar-fill" data-w="${Math.round(counts[s.key] / maxCount * 100)}"></span></div><span class="num">${counts[s.key]}</span></div>`).join('');
  const tips = suggestions(c, wk).slice(0, 2);
  const li = levelInfo(c);
  const streak = currentStreak(c);
  const earned = BADGES.filter(b => c.badges.includes(b.id));
  const nextBadge = BADGES.find(b => b.level === li.level + 1);
  const badges = earned.map(b => `<div class="badge"><span class="b-emoji" aria-hidden="true">${b.emoji}</span>${esc(badgeName(b))}</div>`).join('')
    + (nextBadge ? `<div class="badge locked"><span class="b-emoji" aria-hidden="true">${nextBadge.emoji}</span>${esc(badgeName(nextBadge))}<br><small>${T('locked')}</small></div>` : '');
  return `<div class="page-head"><h1>${T('progressTitle')}</h1>
      <button type="button" class="btn btn-ghost btn-small" data-action="print-week-now">${T('printWeek')}</button></div>
    <div class="progress-top">
      <section class="card ring-wrap">${ringSvg(pct)}<p><strong>${T('weekDonePct', { pct })}</strong><br><span class="muted">${T('weekDoneCount', { done: doneN, total: entries.length })}</span></p></section>
      <section class="card" aria-labelledby="balH"><h2 id="balH">${T('balanceTitle')}</h2>${bars}</section>
    </div>
    <section class="card" aria-labelledby="tipH"><h2 id="tipH">${T('tipsTitle')} <span class="rules-note">${T('rulesNote')}</span></h2>
      ${tips.length ? tips.map(suggestionCard).join('') : `<p>${T('noTips')}</p>`}</section>
    <section class="card" aria-labelledby="lvH"><h2 id="lvH">${T('levelTitle')}</h2>
      <p class="level-pill">⭐ ${T('levelN', { n: li.level })} · ${streak ? T('streak', { n: streak }) : T('streakNone')}</p>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${li.into}" aria-label="${T('levelProgress', { into: li.into, next: li.next })}"><span class="bar-fill" data-w="${li.into * 10}"></span></div>
      <p>${T('levelProgress', { into: li.into, next: li.next })} · ${T('totalDone', { n: c.done })}</p>
      <h3>${T('badgesTitle')}</h3>${earned.length ? '' : `<p class="muted">${T('noBadges')}</p>`}<div class="badge-grid">${badges}</div></section>`;
}

/* ---------- Parent settings ---------- */
function viewLocked() {
  const wait = Math.ceil((ui.pinLockUntil - Date.now()) / 1000);
  return `<section class="card"><h1>🔒 ${T('settingsLocked')}</h1>
    <form data-form="pin-unlock" novalidate><label class="field"><span>${T('pinEnter')}</span>
      <input class="input" id="pinInput" type="password" inputmode="numeric" autocomplete="off" maxlength="6" pattern="[0-9]*"></label>
      <p class="error" id="pinErr" role="alert">${wait > 0 ? T('pinLocked', { s: wait }) : ''}</p>
      <button class="btn btn-primary" type="submit">${T('pinUnlock')}</button></form>
    <p class="muted small section-gap">${T('pinForgot')}</p></section>`;
}
function viewSettings() {
  if (state.pin && !ui.unlocked) return viewLocked();
  const kids = state.children.map(c => `<li><span><strong>${esc(c.name)}</strong> · ${T('yearsOld', { n: c.age })} · ${T('ages', { band: bandOf(c.age) })}</span>
    <span class="btn-row"><button type="button" class="btn btn-ghost btn-small" data-action="edit-child" data-id="${esc(c.id)}">${T('editChild')}</button>
    <button type="button" class="btn btn-ghost btn-small" data-action="remove-child" data-id="${esc(c.id)}">${T('removeChild')}</button></span></li>`).join('');
  const mine = state.custom.map(a => `<li><a href="#/activity/${esc(a.id)}">${esc(subjectInfo(a.subject).emoji)} ${esc(a.title)}</a>
    <span class="btn-row"><button type="button" class="btn btn-ghost btn-small" data-action="edit-custom" data-id="${esc(a.id)}">${T('edit')}</button>
    <button type="button" class="btn btn-ghost btn-small" data-action="delete-custom" data-id="${esc(a.id)}">${T('del')}</button></span></li>`).join('');
  const hidden = state.hidden.map(id => getActivity(id)).filter(Boolean).map(a => `<li><span>${esc(subjectInfo(a.subject).emoji)} ${esc(actTitle(a))}</span>
    <button type="button" class="btn btn-ghost btn-small" data-action="restore-hidden" data-id="${esc(a.id)}">${T('restore')}</button></li>`).join('');
  return `<div class="page-head"><h1>${T('settingsTitle')}</h1>${state.pin ? `<button type="button" class="btn btn-ghost btn-small" data-action="lock">${T('lock')}</button>` : ''}</div>
    <section class="card settings-sec"><h2>🌐 ${T('language')}</h2><div class="btn-row">
      <button type="button" class="chip" data-action="set-lang" data-v="en" aria-pressed="${lang() === 'en'}" lang="en">English</button>
      <button type="button" class="chip" data-action="set-lang" data-v="ur" aria-pressed="${lang() === 'ur'}" lang="ur">اردو</button></div></section>
    <section class="card settings-sec"><h2>👧 ${T('children')}</h2><ul class="list-plain">${kids}</ul>
      <button type="button" class="btn btn-ghost section-gap" data-action="add-child">${T('addChild')}</button></section>
    <section class="card settings-sec"><h2>🔐 ${T('pinTitle')}</h2><p>${state.pin ? T('pinOn') : T('pinOff')}</p>
      <div class="btn-row"><button type="button" class="btn btn-ghost" data-action="set-pin">${state.pin ? T('changePin') : T('setPin')}</button>
      ${state.pin ? `<button type="button" class="btn btn-ghost" data-action="remove-pin">${T('removePin')}</button>` : ''}</div>
      <p class="muted small">${T('pinNote')}</p></section>
    <section class="card settings-sec"><h2>✏️ ${T('myActivities')}</h2>${mine ? `<ul class="list-plain">${mine}</ul>` : `<p class="muted">${T('noMyActivities')}</p>`}
      <button type="button" class="btn btn-ghost section-gap" data-action="create-custom">${T('createOwn')}</button></section>
    <section class="card settings-sec" id="hiddenSec"><h2>🙈 ${T('hiddenTitle')}</h2>${hidden ? `<ul class="list-plain">${hidden}</ul>
      <button type="button" class="btn btn-ghost section-gap" data-action="restore-all">${T('restoreAll')}</button>` : `<p class="muted">${T('noHidden')}</p>`}</section>
    <section class="card settings-sec"><h2>🍃 ${T('motionTitle')}</h2><label class="chip"><input type="checkbox" data-input="motion" ${state.reduceMotion ? 'checked' : ''}> ${T('motionLabel')}</label></section>
    <section class="card settings-sec"><h2>💬 ${T('feedbackTitle')}</h2><p>${state.feedback.length ? T('feedbackCount', { n: state.feedback.length }) : T('noFeedback')}</p>
      <button type="button" class="btn btn-ghost" data-action="export-feedback" ${state.feedback.length ? '' : 'disabled'}>${T('exportFeedback')}</button></section>
    <section class="card settings-sec"><h2>💾 ${T('dataTitle')}</h2><p>${T('dataNote')}</p>
      <div class="btn-row"><button type="button" class="btn btn-ghost" data-action="export-all">${T('exportAll')}</button>
      <button type="button" class="btn btn-ghost" data-action="import-all">${T('importAll')}</button>
      <button type="button" class="btn btn-danger" data-action="delete-all">${T('deleteAll')}</button></div></section>`;
}

/* ---------- Help, About & Ethics, How it works ---------- */
function pageItems(list) { return list.map(x => x[lang()]); }
function viewHelp() {
  return `<div class="prose"><h1>❓ ${T('helpTitle')}</h1><div class="faq">${pageItems(PAGES.help).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></div>`;
}
function viewAbout() {
  return `<div class="prose"><h1>🤝 ${T('aboutTitle')}</h1>${pageItems(PAGES.about).map(([h, p]) => `<section class="card"><h2>${esc(h)}</h2><p>${esc(p)}</p></section>`).join('')}
    <p class="muted small">LearnNest ${esc(APP_VERSION)} · ${LIBRARY.length} activities</p></div>`;
}
function viewHow() {
  return `<div class="prose"><h1>🧭 ${T('howTitle')}</h1>
    <ol class="how-steps">${PAGES.how.map(s => `<li><span class="big-emoji" aria-hidden="true">${s.emoji}</span><h2>${esc(s[lang()][0])}</h2><p>${esc(s[lang()][1])}</p></li>`).join('')}</ol>
    <section class="card section-gap"><h2>💡 ${T('tipsTitle')} <span class="rules-note">${T('rulesNote')}</span></h2><p>${esc(PAGES.howRules[lang()])}</p></section>
    <section class="card"><h2>🔒 ${T('dataTitle')}</h2><p>${esc(PAGES.howData[lang()])}</p></section></div>`;
}

/* ---------- Project report (hidden under More) ---------- */
const CONCEPTS = [
  ['Variables, arrays and objects', 'Activity library, subjects list, saved state', '1 DATA, 4 STORAGE'],
  ['Functions and modular design', 'Each feature is a small named function in a labelled section', 'All sections'],
  ['Selection (if / else)', 'Suggestion rules, validation, filters', '5 LOGIC'],
  ['Iteration (loops)', 'Building the week, counting subjects, drawing charts', '5 LOGIC, 6 CHARTS'],
  ['Algorithms: shuffle and greedy round-robin', '"Make my week for me" quick plan', 'quickPlan()'],
  ['Boolean logic (AND / OR / NOT)', 'Filters: OR inside a group, AND between groups', 'filterActivities()'],
  ['Binary and logic gates', 'Demo on this page; Digital Literacy activities', 'Report page'],
  ['Data structures: JSON document', 'Everything saved as one JSON document in localStorage', '4 STORAGE'],
  ['Relational modelling (tables, keys)', 'The same data shown as linked tables', 'Report page'],
  ['Event-driven programming', 'One delegated click handler, forms, swipes, drag and drop', '8 EVENTS'],
  ['DOM and templating', 'Screens built from HTML strings with escaped values', '7 UI'],
  ['Responsive design', 'Bottom bar and one day at a time on phones; 7-column grid on laptops', 'styles.css'],
  ['Accessibility (WCAG ideas)', '44 px touch targets, contrast, focus, ARIA labels, reduce motion', 'styles.css, 7 UI'],
  ['Internationalisation and RTL', 'English / Urdu toggle with right-to-left layout', '2 TRANSLATIONS'],
  ['Input validation and sanitisation', 'Strip < >, control characters, length limits; re-validate storage on load', '3 SECURITY, 4 STORAGE'],
  ['Output escaping (XSS prevention)', 'esc() on every value placed in HTML', '3 SECURITY'],
  ['Hashing with salt (SHA-256)', 'Optional parent PIN', '3 SECURITY'],
  ['Content-Security-Policy', 'Blocks outgoing data and unknown scripts (hash-based)', '<head>, build.py'],
  ['Data visualisation', 'Survey charts, progress ring, subject bars', '6 CHARTS, 7 UI'],
  ['Automated testing', 'Playwright browser tests for every main feature', 'tests/test_learnnest.py'],
  ['Data analysis (Python)', 'analyze_survey.py turns survey CSV into survey_for_app.json', 'analyze_survey.py'],
  ['Build automation', 'build.py validates 125 activities and builds index.html + CSV', 'build.py'],
  ['Ethics: consent, anonymity, privacy by design', 'Nickname only, anonymous optional feedback, no tracking', 'About & Ethics'],
];
function flowchartSvg() {
  const rows = [
    ['start', 'Start: open Home or Progress'],
    ['q', 'Week empty?', 'Tip: "Make my week" (stop)'],
    ['q', 'No Social activity?', 'Tip: add Social'],
    ['q', 'Screen time > 30%?', 'Tip: less screen time'],
    ['q', 'Age ≤ 12 and no Motor?', 'Tip: add Motor'],
    ['q', 'Core subject missing 2 weeks?', 'Tip: add that subject'],
    ['q', 'Any day > 3 hours?', 'Tip: move something'],
    ['q', 'Empty weekday?', 'Tip: fill that day'],
    ['q', 'Sunday empty?', 'Tip: add family activity'],
    ['end', 'Show first 2 tips (Progress) or 1 (Home)'],
  ];
  const rowH = 74, cx = 150, W = 560, H = rows.length * rowH + 10;
  let g = '';
  rows.forEach((r, i) => {
    const y = 10 + i * rowH;
    if (r[0] === 'q') {
      g += `<polygon points="${cx},${y} ${cx + 125},${y + 26} ${cx},${y + 52} ${cx - 125},${y + 26}" fill="#FFF3D6" stroke="#B7791F" stroke-width="2"></polygon>
        <text x="${cx}" y="${y + 30}" text-anchor="middle" font-size="12">${esc(r[1])}</text>
        <line x1="${cx + 125}" y1="${y + 26}" x2="${cx + 160}" y2="${y + 26}" stroke="#1F2430" stroke-width="2" marker-end="url(#ah)"></line>
        <text x="${cx + 130}" y="${y + 20}" font-size="11" font-weight="700">Yes</text>
        <rect x="${cx + 165}" y="${y + 8}" width="235" height="36" rx="10" fill="#D7F2EE" stroke="#0F766E" stroke-width="2"></rect>
        <text x="${cx + 282}" y="${y + 31}" text-anchor="middle" font-size="12">${esc(r[2])}</text>`;
    } else {
      g += `<rect x="${cx - 125}" y="${y + 6}" width="${r[0] === 'end' ? 380 : 250}" height="40" rx="20" fill="${r[0] === 'end' ? '#E6F4EA' : '#EEF2FF'}" stroke="#1F2430" stroke-width="2"></rect>
        <text x="${r[0] === 'end' ? cx + 65 : cx}" y="${y + 31}" text-anchor="middle" font-size="12" font-weight="700">${esc(r[1])}</text>`;
    }
    if (i < rows.length - 1) {
      g += `<line x1="${cx}" y1="${y + (r[0] === 'q' ? 52 : 46)}" x2="${cx}" y2="${y + rowH}" stroke="#1F2430" stroke-width="2" marker-end="url(#ah)"></line>`;
      if (r[0] === 'q') g += `<text x="${cx + 6}" y="${y + 66}" font-size="11" font-weight="700">No</text>`;
    }
  });
  return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Flowchart of the suggestion rules" direction="ltr">
    <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#1F2430"></path></marker></defs>${g}</svg>`;
}
function binaryDemoHtml() {
  const v = ui.bitValue;
  const bits = [128, 64, 32, 16, 8, 4, 2, 1].map(b => `<button type="button" class="bit" data-action="bit" data-bit="${b}" aria-pressed="${(v & b) !== 0}" aria-label="bit ${b}">${(v & b) ? 1 : 0}<small>${b}</small></button>`).join('');
  const ch = v >= 32 && v <= 126 ? String.fromCharCode(v) : '–';
  const A = ui.gateA, B = ui.gateB;
  const out = x => `<span class="${x ? 'v1' : 'v0'}">${x}</span>`;
  return `<div id="binaryDemo"><div class="bits">${bits}</div>
    <p class="gate-out">${T('number')}: <span id="binNum">${v}</span> · Binary: <span dir="ltr">${v.toString(2).padStart(8, '0')}</span> · ${T('letter')} (ASCII): <span dir="ltr">${esc(ch)}</span></p>
    <div class="btn-row"><button type="button" class="chip" data-action="gate" data-gate="A" aria-pressed="${!!A}">A = ${A}</button>
      <button type="button" class="chip" data-action="gate" data-gate="B" aria-pressed="${!!B}">B = ${B}</button></div>
    <p class="gate-out" dir="ltr">A AND B = ${out(A & B)} · A OR B = ${out(A | B)} · NOT A = ${out(A ? 0 : 1)} · A XOR B = ${out(A ^ B)}</p>
    <div class="table-wrap"><table class="data" dir="ltr"><thead><tr><th>A</th><th>B</th><th>AND</th><th>OR</th><th>XOR</th></tr></thead><tbody>
    ${[[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td><td>${a & b}</td><td>${a | b}</td><td>${a ^ b}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function viewReport() {
  const data = surveyData();
  const sample = {
    v: 2, lang: 'en', activeChild: 'c1a2b3c4d5e6f',
    children: [{ id: 'c1a2b3c4d5e6f', name: 'Ali', age: 7, interests: ['science'], done: 14, streak: 3, levelSeen: 2, badges: ['lvl2', 'streak3'] }],
    plans: { c1a2b3c4d5e6f: { '2026-12-07': { mon: [{ u: 'i0f1e2d3c4b5a', a: 'MAT-04', d: true, t: '2026-12-07' }], tue: [], sun: [] } } },
    custom: [], hidden: ['CRE-01'], feedback: [{ date: '2026-12-10', rating: 5, ease: 'very_easy', clarity: 'yes', again: 'yes', comment: '' }],
  };
  const tables = [
    ['children', ['child_id (PK)', 'nickname', 'age'], ['c1a2…', 'Ali', '7']],
    ['activities', ['activity_id (PK)', 'title', 'subject', 'age_band', 'minutes'], ['MAT-04', 'Rupee Shop Role-Play', 'math', '6-8', '30']],
    ['plan_items', ['item_id (PK)', 'child_id (FK)', 'activity_id (FK)', 'week_start', 'day', 'done'], ['i0f1…', 'c1a2…', 'MAT-04', '2026-12-07', 'mon', 'true']],
    ['feedback', ['feedback_id (PK)', 'date', 'rating', 'ease', 'clarity', 'again'], ['1', '2026-12-10', '5', 'very_easy', 'yes', 'yes']],
  ].map(([name, cols, row]) => `<h3 dir="ltr">${name}</h3><div class="table-wrap"><table class="data" dir="ltr"><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody><tr>${row.map(c => `<td>${esc(c)}</td>`).join('')}</tr></tbody></table></div>`).join('');
  const grid = SUBJECTS.map(s => `<tr><td>${s.emoji} ${esc(s.en)}</td>${BANDS.map(b => `<td>${LIBRARY.filter(a => a.subject === s.key && a.ageBand === b).length}</td>`).join('')}<td><strong>${LIBRARY.filter(a => a.subject === s.key).length}</strong></td></tr>`).join('');
  return `<div class="page-head"><h1>📊 ${T('reportTitle')}</h1></div>
    <p class="note note-info">${T('reportNote')}</p>${lang() === 'ur' ? `<p class="note note-info">${T('reportEnglishNote')}</p>` : ''}
    <section class="section-gap" aria-labelledby="svH"><h2 id="svH">${T('surveyTitle')}</h2>
      ${data && data.placeholder ? `<p class="report-banner" role="alert" id="placeholderBanner">${T('placeholderBanner')}</p>` : ''}
      ${data ? `<p><strong>${esc(data.title)}</strong>${data.respondents ? ' · ' + T('respondents', { n: data.respondents }) : ''}${data.collected ? ' · ' + esc(data.collected) : ''}</p>${data.source ? `<p class="muted small">${esc(data.source)}</p>` : ''}` : ''}
      <div class="btn-row"><button type="button" class="btn btn-ghost" data-action="import-survey">${T('importSurvey')}</button>
        ${state.report ? `<button type="button" class="btn btn-ghost" data-action="reset-survey">${T('resetSurvey')}</button>` : ''}</div>
      <p class="muted small" id="chartEngine">${T('engineFallback')}</p>
      <div class="chart-grid" id="chartGrid">${data ? data.charts.map(chartCard).join('') : ''}</div></section>
    <section class="card section-gap" aria-labelledby="ccH"><h2 id="ccH">${T('conceptsTitle')}</h2><div class="table-wrap"><table class="data" lang="en" dir="ltr">
      <thead><tr><th>Concept</th><th>Where it is used in LearnNest</th><th>Code section</th></tr></thead>
      <tbody>${CONCEPTS.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
    <section class="section-gap" aria-labelledby="hwH" lang="en"><h2 id="hwH">${T('howTechTitle')}</h2>
      <div class="card"><h3>${T('workflowTitle')}</h3><ol class="flow" dir="ltr">
        <li><strong>1. Welcome</strong>nickname, age (3-15), interests → age band</li>
        <li><strong>2. Make my week</strong>rule-based quick plan, Sunday family day</li>
        <li><strong>3. Week Plan</strong>add, move, remove + Undo, copy, clear</li>
        <li><strong>4. Home</strong>today's cards, one big Done button</li>
        <li><strong>5. Levels</strong>10 done = new level, badge, streak; feedback card once after Level 1</li>
        <li><strong>6. Progress</strong>ring, subject balance, simple-rule tips</li>
        <li><strong>Storage</strong>every change → validated JSON in localStorage</li></ol></div>
      <div class="card"><h3>${T('flowTitle')}</h3>${flowchartSvg()}</div>
      <div class="card"><h3>${T('jsonTitle')}</h3><div class="two-col"><div><p>LearnNest saves <strong>one JSON document</strong> (key <code>learnnest.v2</code>). It is simple, works offline, and is read and written in one step. It is re-validated on every load.</p>
        <pre class="code">${esc(JSON.stringify(sample, null, 2))}</pre></div>
        <div><p>A <strong>relational database</strong> would split the same data into tables linked by keys (PK = primary key, FK = foreign key). This avoids repeated data and allows queries such as "how many Social activities were done per week?".</p>${tables}</div></div></div>
      <div class="card"><h3>${T('binaryTitle')}</h3><p>Tap the bits to make a number. Computers store everything as 0s and 1s; logic gates combine them.</p>${binaryDemoHtml()}</div>
      <div class="card"><h3>${T('libraryTitle')}</h3><div class="table-wrap"><table class="data" dir="ltr"><thead><tr><th>Subject</th>${BANDS.map(b => `<th>${b}</th>`).join('')}<th>Total</th></tr></thead>
        <tbody>${grid}<tr><th>Total</th>${BANDS.map(b => `<th>${LIBRARY.filter(a => a.ageBand === b).length}</th>`).join('')}<th>${LIBRARY.length}</th></tr></tbody></table></div></div>
    </section>`;
}

/* ---------- Dialogs ---------- */
function openModal(html, opts) {
  const o = opts || {};
  const root = $('#modal-root');
  if (!root.firstChild) ui.lastFocus = document.activeElement;
  root.innerHTML = `<div class="overlay" data-overlay="1"><div class="modal ${o.wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(o.label || '')}" tabindex="-1">${html}</div></div>`;
  ui.modalOnClose = o.onClose || null;
  ui.modalNoDismiss = !!o.noDismiss;
  document.body.classList.add('modal-open');
  const m = root.querySelector('.modal');
  const f = m.querySelector('[autofocus]') || m.querySelector('input, select, textarea') || m.querySelector('button');
  (f || m).focus();
}
function setModalContent(html) { const m = $('#modal-root .modal'); if (m) m.innerHTML = html; }
function closeModal() {
  const root = $('#modal-root');
  if (!root.firstChild) return;
  root.innerHTML = '';
  document.body.classList.remove('modal-open');
  const cb = ui.modalOnClose;
  ui.modalOnClose = null;
  ui.picker = null;
  if (ui.lastFocus && document.contains(ui.lastFocus)) ui.lastFocus.focus();
  if (cb) cb();
}
function closeBtn() { return `<button type="button" class="icon-btn modal-close" data-action="close-modal" aria-label="${T('close')}">✕</button>`; }
function confirmDialog(message, onYes, danger) {
  ui.confirmYes = onYes;
  openModal(`<h2>${esc(message)}</h2><div class="btn-row section-gap">
    <button type="button" class="btn btn-ghost" data-action="close-modal" autofocus>${T('noGoBack')}</button>
    <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-action="confirm-yes">${T('yes')}</button></div>`, { label: message });
}
function toast(message, opts) {
  const withUndo = !!(opts && opts.undo);
  if (!withUndo) ui.undo = null;
  const root = $('#toast-root');
  clearTimeout(ui.toastTimer);
  root.innerHTML = `<div class="toast"><span>${esc(message)}</span>${withUndo ? `<button type="button" class="btn btn-small" data-action="undo">${T('undo')}</button>` : ''}</div>`;
  ui.toastTimer = setTimeout(() => { root.innerHTML = ''; if (withUndo) ui.undo = null; }, withUndo ? UNDO_MS : 3200);
}
function openMoreMenu() {
  const items = [['settings', 'menuSettings'], ['help', 'menuHelp'], ['about', 'menuAbout'], ['how', 'menuHow'], ['report', 'menuReport']];
  openModal(`${closeBtn()}<h2>${T('moreTitle')}</h2><div class="menu-list">${items.map(([r, k]) => `<button type="button" class="btn btn-ghost btn-big" data-action="nav" data-to="${r}">${T(k)}${r === 'settings' && state.pin ? ' 🔒' : ''}</button>`).join('')}</div>`, { label: t('moreTitle') });
}
function openChildMenu() {
  openModal(`${closeBtn()}<h2>${T('childMenuTitle')}</h2><div class="menu-list">
    ${state.children.map(c => `<button type="button" class="btn btn-ghost btn-big" data-action="pick-child" data-id="${esc(c.id)}" aria-pressed="${c.id === state.activeChild}">${c.id === state.activeChild ? '✅' : '👤'} ${esc(c.name)} · ${T('yearsOld', { n: c.age })}</button>`).join('')}
    <button type="button" class="btn btn-primary btn-big" data-action="add-child">${T('addChild')}</button></div>`, { label: t('childMenuTitle') });
}
/* Day picker: used to ADD an activity to a day, or to MOVE a planned activity. */
function renderDayPicker() {
  const p = ui.picker;
  const wk = weekKeyFor(p.wkOffset);
  const a = getActivity(p.id);
  const title = p.mode === 'move' ? t('moveTitle', { title: actTitle(a) }) : t('addTitle');
  setModalContent(`${closeBtn()}<h2>${esc(title)}</h2>${p.mode === 'add' ? `<p class="muted">${esc(subjectInfo(a.subject).emoji)} ${esc(actTitle(a))}</p>` : ''}
    <div class="week-nav"><button type="button" class="icon-btn" data-action="pk-week" data-n="-1" aria-label="${T('prevWeek')}">${arrow('prev')}</button>
      <span class="week-label">${p.wkOffset === 0 ? T('thisWeek') + ' · ' : ''}${esc(weekRangeLabel(wk))}</span>
      <button type="button" class="icon-btn" data-action="pk-week" data-n="1" aria-label="${T('nextWeek')}">${arrow('next')}</button></div>
    <div class="day-pick">${DAYS.map(d => {
      const same = p.mode === 'move' && wk === p.wk && d === p.day;
      return `<button type="button" class="btn btn-ghost" data-action="pk-day" data-day="${d}" ${same ? 'disabled aria-disabled="true"' : ''}>${esc(dayName(d))}<small>${esc(fmtDate(dateOfDay(wk, d)))}${same ? ' · ' + T('sameDay') : ''}</small></button>`;
    }).join('')}</div>`);
}
function openDayPicker(activityId) {
  if (!getActivity(activityId)) return;
  openModal('', { label: t('addTitle') });
  ui.picker = { mode: 'add', id: activityId, wkOffset: Math.max(0, ui.weekOffset) };
  renderDayPicker();
}
function openMoveDialog(wk, day, u) {
  const f = findItem(wk, day, u);
  if (!f.item) return;
  openModal('', { label: t('move') });
  ui.picker = { mode: 'move', id: f.item.a, wk, day, u, wkOffset: weekOffsetOf(wk) };
  renderDayPicker();
}
/* Add picker: choose an activity for a given day. */
function addPickerList() {
  const p = ui.picker;
  const c = currentChild();
  const f = { q: p.q, subjects: new Set(p.subject ? [p.subject] : []), bands: new Set(p.allAges ? [] : [bandOf(c.age)]), times: new Set(), screens: new Set() };
  const list = filterActivities(visibleActivities(), f).slice(0, 80);
  if (!list.length) return `<p class="muted">${T('noResults')}</p>`;
  return `<ul class="pick-list">${list.map(a => `<li><button type="button" class="btn subj-${esc(a.subject)}" data-action="pk-add" data-id="${esc(a.id)}">${esc(subjectInfo(a.subject).emoji)} ${esc(actTitle(a))} · ${T('minutes', { n: a.duration })}</button></li>`).join('')}</ul>`;
}
function renderAddPicker() {
  const p = ui.picker;
  const c = currentChild();
  const chips = [`<button type="button" class="chip" data-action="pk-subject" data-subject="" aria-pressed="${!p.subject}">🌈 ${T('allSubjects')}</button>`]
    .concat(SUBJECTS.filter(s => s.key !== 'digital' || p.allAges || c.age >= 9).map(s => `<button type="button" class="chip" data-action="pk-subject" data-subject="${s.key}" aria-pressed="${p.subject === s.key}">${s.emoji} ${esc(subjName(s.key, true))}</button>`)).join('');
  setModalContent(`${closeBtn()}<h2>${T('addToDayTitle', { day: dayName(p.day) })}</h2>
    <label class="search"><span class="sr-only">${T('searchLabel')}</span><input class="input" type="search" id="pkQ" data-input="pk-q" maxlength="60" autocomplete="off" value="${esc(p.q)}" placeholder="${T('searchPlaceholder')}"></label>
    <div class="chip-list section-gap">${chips}<button type="button" class="chip" data-action="pk-allages" aria-pressed="${p.allAges}">${p.allAges ? T('showAllAges') : T('onlyAges', { band: bandOf(c.age) })}</button></div>
    <div id="pkList">${addPickerList()}</div>`);
}
function openAddPicker(wk, day, subject) {
  openModal('', { label: t('addActivity'), wide: true });
  ui.picker = { mode: 'pick', wk, day: DAYS.includes(day) ? day : emptiestDay(wk), subject: SUBJECT_KEYS.includes(subject) ? subject : '', q: '', allAges: false };
  renderAddPicker();
  const q = $('#pkQ');
  if (q) q.focus();
}
function openCustomForm(id) {
  const a = id ? getActivity(id) : null;
  const c = currentChild();
  const band = a ? a.ageBand : bandOf(c.age);
  openModal(`${closeBtn()}<h2>${a ? T('customEdit') : T('customNew')}</h2>
    <form data-form="custom" data-id="${a ? esc(a.id) : ''}" novalidate>
      <label class="field"><span>${T('fTitle')}</span><input class="input" name="title" maxlength="60" value="${a ? esc(a.title) : ''}" autocomplete="off"></label>
      <label class="field"><span>${T('fSubject')}</span><select class="input" name="subject">${SUBJECTS.map(s => `<option value="${s.key}" ${(a ? a.subject : 'life') === s.key ? 'selected' : ''}>${s.emoji} ${esc(subjName(s.key))}</option>`).join('')}</select></label>
      <label class="field"><span>${T('fBand')}</span><select class="input" name="band">${BANDS.map(b => `<option value="${b}" ${band === b ? 'selected' : ''}>${T('ages', { band: b })}</option>`).join('')}</select></label>
      <label class="field"><span>${T('fMinutes')}</span><input class="input" name="minutes" type="number" inputmode="numeric" min="5" max="240" value="${a ? a.duration : 20}"></label>
      <label class="field"><span>${T('fMaterials')}</span><textarea class="input" name="materials" maxlength="2000">${a ? esc(a.materials.join('\n')) : ''}</textarea></label>
      <label class="field"><span>${T('fSteps')}</span><textarea class="input" name="steps" maxlength="3500">${a ? esc(a.steps.join('\n')) : ''}</textarea></label>
      <p class="error" id="customErr" role="alert"></p>
      <div class="btn-row"><button type="button" class="btn btn-ghost" data-action="close-modal">${T('cancel')}</button><button type="submit" class="btn btn-primary">${T('save')}</button></div>
    </form>`, { label: a ? t('customEdit') : t('customNew'), wide: true });
}
function openEditChild(id) {
  const c = state.children.find(x => x.id === id);
  if (!c) return;
  const ages = [];
  for (let a = 3; a <= 15; a++) ages.push(`<option value="${a}" ${c.age === a ? 'selected' : ''}>${a}</option>`);
  openModal(`${closeBtn()}<h2>${T('editChildTitle')}</h2><form data-form="edit-child" data-id="${esc(c.id)}" novalidate>
    <label class="field"><span>${T('nameLabel')}</span><input class="input" name="name" maxlength="20" value="${esc(c.name)}" autocomplete="off"></label>
    <label class="field"><span>${T('ageLabel')}</span><select class="input" name="age">${ages.join('')}</select></label>
    <p class="error" id="childErr" role="alert"></p>
    <div class="btn-row"><button type="button" class="btn btn-ghost" data-action="close-modal">${T('cancel')}</button><button type="submit" class="btn btn-primary">${T('save')}</button></div></form>`, { label: t('editChildTitle') });
}
function openPinForm() {
  openModal(`${closeBtn()}<h2>${state.pin ? T('changePin') : T('setPin')}</h2><form data-form="pin-set" novalidate>
    <label class="field"><span>${T('pinNew')}</span><input class="input" name="pin1" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label>
    <label class="field"><span>${T('pinRepeat')}</span><input class="input" name="pin2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label>
    <p class="error" id="pinSetErr" role="alert"></p><p class="muted small">${T('pinNote')}</p>
    <div class="btn-row"><button type="button" class="btn btn-ghost" data-action="close-modal">${T('cancel')}</button><button type="submit" class="btn btn-primary">${T('save')}</button></div></form>`, { label: t('setPin') });
}
function celebrate(level) {
  const c = currentChild();
  const b = BADGES.find(x => x.level === level);
  openModal(`<div class="celebrate">${'<span class="confetti" aria-hidden="true"></span>'.repeat(10)}
    <span class="big" aria-hidden="true">${b ? b.emoji : '🏆'}</span><h2>${T('levelUp', { n: level })}</h2>
    <p>${T('levelUpText', { name: c.name, count: c.done })}</p>${b ? `<p><strong>${T('newBadge', { badge: badgeName(b) })}</strong></p>` : ''}
    <button type="button" class="btn btn-primary btn-big" data-action="close-modal" autofocus>${T('yay')}</button></div>`,
  { label: t('levelUp', { n: level }), onClose: () => { if (level === 2 && !state.feedbackAsked) openFeedbackCard(); } });
}
/* Feedback card: shown ONCE, after Level 1 is finished. Anonymous and skippable. */
function feedbackHtml() {
  const f = ui.fb;
  const choice = (q, opts) => `<div class="chip-list" role="group">${opts.map(([v, k]) => `<button type="button" class="chip" data-action="fb-choose" data-q="${q}" data-v="${v}" aria-pressed="${f[q] === v}">${T(k)}</button>`).join('')}</div>`;
  return `<h2>${T('fbTitle')}</h2><p>${T('fbIntro')}</p>
    <div class="fb-q"><p>1. ${T('fbQ1')}</p><div class="stars" role="group" aria-label="${T('fbQ1')}">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="star ${f.rating >= n ? 'on' : ''}" data-action="fb-star" data-v="${n}" aria-pressed="${f.rating === n}" aria-label="${T('fbStar', { n })}">★</button>`).join('')}</div></div>
    <div class="fb-q"><p>2. ${T('fbQ2')}</p>${choice('ease', [['very_easy', 'fbVeryEasy'], ['okay', 'fbOkay'], ['hard', 'fbHard']])}</div>
    <div class="fb-q"><p>3. ${T('fbQ3')}</p>${choice('clarity', [['yes', 'fbYes'], ['mostly', 'fbMostly'], ['no', 'fbNo']])}</div>
    <div class="fb-q"><p>4. ${T('fbQ4')}</p>${choice('again', [['yes', 'fbYes'], ['maybe', 'fbMaybe'], ['no', 'fbNo']])}</div>
    <label class="fb-q field"><span>5. ${T('fbQ5')}</span><textarea class="input" id="fbComment" maxlength="500">${esc(f.comment)}</textarea></label>
    <p class="error" id="fbErr" role="alert"></p>
    <div class="btn-row"><button type="button" class="btn btn-ghost" data-action="fb-skip">${T('fbSkip')}</button><button type="button" class="btn btn-primary" data-action="fb-save">${T('fbSave')}</button></div>`;
}
function openFeedbackCard() {
  ui.fb = { rating: 0, ease: '', clarity: '', again: '', comment: '' };
  openModal(feedbackHtml(), { label: t('fbTitle'), noDismiss: true, wide: true });
}

/* ---------- Printing ---------- */
function printActivity() { document.body.classList.add('print-activity'); window.print(); }
function printWeek() {
  const c = currentChild();
  const wk = weekKeyFor(ui.weekOffset);
  const w = getWeek(wk);
  const sheet = $('#print-sheet');
  sheet.innerHTML = `<h1>LearnNest · ${esc(c.name)} · ${esc(t('weekOfLabel', { date: weekRangeLabel(wk) }))}</h1>
    <table><thead><tr>${DAYS.map(d => `<th>${esc(dayName(d))}<br>${esc(fmtDate(dateOfDay(wk, d)))}${d === 'sun' ? '<br>' + T('familyDay') : ''}</th>`).join('')}</tr></thead>
    <tbody><tr>${DAYS.map(d => `<td><ul>${w[d].map(it => { const a = getActivity(it.a); return a ? `<li><span class="box"></span>${esc(subjectInfo(a.subject).emoji)} ${esc(actTitle(a))} (${T('minutes', { n: a.duration })})</li>` : ''; }).join('')}</ul></td>`).join('')}</tr></tbody></table>`;
  document.body.classList.add('print-week');
  window.print();
}

/* ---------- Files (download / upload), all local ---------- */
function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast(t('downloaded'));
}
function feedbackCsv() {
  const head = ['response_id', 'date', 'app_rating', 'easy_to_use', 'instructions_clear', 'use_again', 'comment'];
  const rows = state.feedback.map((f, i) => [i + 1, f.date, f.rating, f.ease, f.clarity, f.again, f.comment].map(csvCell).join(','));
  return '﻿' + [head.join(',')].concat(rows).join('\r\n') + '\r\n';
}
function pickFile(accept, onText) {
  const input = $('#fileInput');
  input.value = '';
  input.accept = accept;
  input.onchange = () => {
    const file = input.files && input.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast(t('importBad')); return; }
    const reader = new FileReader();
    reader.onload = () => onText(String(reader.result || ''));
    reader.onerror = () => toast(t('importBad'));
    reader.readAsText(file);
  };
  input.click();
}
