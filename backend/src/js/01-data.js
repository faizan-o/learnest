/* =====================================================================
   LearnNest app code. The build joins src/js/01..09 into one <script>.
   Sections: 1 DATA · 2 TRANSLATIONS · 3 SECURITY · 4 STORAGE · 5 LOGIC
             6 CHARTS · 7 UI · 8 EVENTS · 9 START-UP
   Rule: this file only DEFINES things. Nothing reads saved data until
   section 9 (start-up) runs, after every helper function exists.
   ===================================================================== */
'use strict';

/* ===================== 1. DATA (fixed lists and settings) ===================== */
const APP_VERSION = '2.0';
const STORAGE_KEY = 'learnnest.v2';
const DAMAGED_KEY = 'learnnest.v2.damaged';

/* 11 subjects: key, emoji, English and Urdu names (full + short). Social first = most prominent. */
const SUBJECTS = [
  { key: 'social',     emoji: '🤝', en: 'Social & Communication', short: 'Social',    ur: 'سماجی رابطہ اور گفتگو', urShort: 'سماجی' },
  { key: 'math',       emoji: '🔢', en: 'Mathematics',            short: 'Maths',     ur: 'ریاضی',                urShort: 'ریاضی' },
  { key: 'science',    emoji: '🔬', en: 'Science',                short: 'Science',   ur: 'سائنس',                urShort: 'سائنس' },
  { key: 'deen',       emoji: '🕌', en: 'Deen / Islamic Studies', short: 'Deen',      ur: 'دین / اسلامیات',        urShort: 'دین' },
  { key: 'urdu',       emoji: '✍️', en: 'Urdu',                   short: 'Urdu',      ur: 'اردو',                 urShort: 'اردو' },
  { key: 'english',    emoji: '🔤', en: 'English',                short: 'English',   ur: 'انگریزی',              urShort: 'انگریزی' },
  { key: 'motor',      emoji: '🤸', en: 'Motor Skills',           short: 'Motor',     ur: 'جسمانی مہارتیں',        urShort: 'جسمانی' },
  { key: 'cognitive',  emoji: '🧩', en: 'Cognitive Skills',       short: 'Thinking',  ur: 'ذہنی مہارتیں',          urShort: 'ذہنی' },
  { key: 'creativity', emoji: '🎨', en: 'Creativity',             short: 'Creative',  ur: 'تخلیقی کام',            urShort: 'تخلیقی' },
  { key: 'life',       emoji: '🧺', en: 'Life Skills',            short: 'Life',      ur: 'زندگی کی مہارتیں',      urShort: 'زندگی' },
  { key: 'digital',    emoji: '💻', en: 'Digital Literacy',       short: 'Digital',   ur: 'ڈیجیٹل خواندگی',        urShort: 'ڈیجیٹل' },
];
const SUBJECT_KEYS = SUBJECTS.map(s => s.key);
const BANDS = ['3-5', '6-8', '9-12', '13-15'];
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri'];
const CORE_SUBJECTS = ['math', 'english', 'urdu', 'science', 'deen'];
const LEVEL_SIZE = 10;            // activities per level
const MAX_DAY_MINUTES = 180;      // "overloaded day" rule: more than 3 hours
const SCREEN_LIMIT = 0.30;        // "too much screen time" rule: more than 30 %
const UNDO_MS = 5000;             // Undo window after removing an activity
const MAX_ITEMS_PER_DAY = 12;
const TIME_GROUPS = [
  { key: 't15', min: 0,  max: 15 },
  { key: 't30', min: 16, max: 30 },
  { key: 't60', min: 31, max: 60 },
  { key: 't61', min: 61, max: 10000 },
];
/* Badges: one per level (2-10) plus streak badges. Original names. */
const BADGES = [
  { id: 'lvl2',  level: 2,  emoji: '🐣', en: 'Hatchling',        ur: 'ننھا چوزہ' },
  { id: 'lvl3',  level: 3,  emoji: '🐝', en: 'Busy Bee',         ur: 'محنتی مکھی' },
  { id: 'lvl4',  level: 4,  emoji: '🌱', en: 'Growing Sprout',   ur: 'بڑھتا پودا' },
  { id: 'lvl5',  level: 5,  emoji: '⭐', en: 'Bright Star',      ur: 'چمکتا ستارہ' },
  { id: 'lvl6',  level: 6,  emoji: '🦉', en: 'Wise Owl',         ur: 'دانا الو' },
  { id: 'lvl7',  level: 7,  emoji: '🚀', en: 'Rocket Learner',   ur: 'راکٹ کی رفتار' },
  { id: 'lvl8',  level: 8,  emoji: '🌈', en: 'Rainbow Explorer', ur: 'قوسِ قزح کا مسافر' },
  { id: 'lvl9',  level: 9,  emoji: '🏔️', en: 'Mountain Climber', ur: 'کوہ پیما' },
  { id: 'lvl10', level: 10, emoji: '🦅', en: 'Soaring Eagle',    ur: 'اونچا اڑتا عقاب' },
  { id: 'streak3', streak: 3, emoji: '🔥', en: '3-day streak',   ur: 'تین دن لگاتار' },
  { id: 'streak7', streak: 7, emoji: '🌟', en: '7-day streak',   ur: 'سات دن لگاتار' },
];
const BADGE_IDS = BADGES.map(b => b.id);
const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ur: ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'],
};
/* Optional chart library, loaded ONLY when the Project Report is opened.
   Subresource Integrity (SRI) makes the browser refuse a changed file. */
const CHART_URL = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.js';
const CHART_SRI = 'sha384-zYPBGXwO4633CABX/5Spf6emCKUJCfoOkhOMYyxMsatqQZPnDblmmOewfjsIVWCM';
const CHART_TIMEOUT_MS = 4000;
const PALETTE = ['#0F766E', '#E5484D', '#3B6FE0', '#D99A00', '#9B4DDB', '#2F9E44', '#D9408F', '#3F5872', '#B85C2E', '#0E9F8E'];

/* Values filled in at start-up (section 9). Declared here so every function can see them. */
let LIBRARY = [];              // built-in activities (from the activity-data JSON block)
let LIB_BY_ID = new Map();
let BUILTIN_SURVEY = null;     // SURVEY_DATA JSON block
let state = null;              // saved data (see defaultState in section 4)
let canStore = true;           // false if the browser blocks localStorage

/* Temporary screen state: never saved. */
const ui = {
  weekOffset: 0, dayIdx: null,
  q: '', subjects: new Set(), bands: new Set(), times: new Set(), screens: new Set(),
  filterOpen: false, filtersFor: null,
  unlocked: false, pinFails: 0, pinLockUntil: 0,
  welcome: null, undo: null, toastTimer: null, lastFocus: null, lastRoute: '',
  modalOnClose: null, modalNoDismiss: false, confirmYes: null,
  picker: null, fb: null, dataNotice: '', chartEngine: 'fallback', bitValue: 65, gateA: 1, gateB: 0,
};
