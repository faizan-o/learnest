/* ===================== 9. START-UP =====================
   Runs LAST, after every constant and helper above exists. This order is
   what fixes the old "used before it was defined" loading bug. */

function readJsonBlock(id) {
  const el = document.getElementById(id);
  if (!el) return null;
  try { return JSON.parse(el.textContent); } catch (e) { return null; }
}

function startApp() {
  LIBRARY = prepareLibrary(readJsonBlock('activity-data'));
  LIB_BY_ID = new Map(LIBRARY.map(a => [a.id, a]));
  BUILTIN_SURVEY = readJsonBlock('survey-data');
  state = loadState();                     // read + re-validate saved data
  if (ui.dataNotice === 'dataRepaired') saveState();   // keep only the cleaned version
  bindEvents();
  if (!location.hash) history.replaceState(null, '', '#/home');
  render();
  if (ui.dataNotice) toast(t(ui.dataNotice));
}

startApp();
