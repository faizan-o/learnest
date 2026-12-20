/* ===================== 2. TRANSLATIONS (English / Urdu) =====================
   t('key', {name: 'Ali'}) returns plain text. T(...) returns HTML-escaped text.
   Every interface label lives here, so the whole app switches language at once. */
const I18N = {
  en: {
    skipLink: 'Skip to content', mainNav: 'Main', more: 'More', moreTitle: 'More options', switchLang: 'Switch language',
    tabHome: 'Home', tabWeek: 'Week Plan', tabActivities: 'Activities', tabProgress: 'Progress',
    close: 'Close', cancel: 'Cancel', back: 'Back', save: 'Save', next: 'Next', undo: 'Undo', yes: 'Yes', noGoBack: 'No, go back',
    minutes: '{n} min', ages: 'Ages {band}', screenYes: 'Uses a screen', screenNo: 'No screen',
    // Welcome
    welcomeTitle: 'Welcome to LearnNest!', welcomeIntro: 'A simple planner for learning at home. Three quick steps and you are ready.',
    addChildTitle: 'Add another child', stepOf: 'Step {n} of 3',
    askName: 'What should we call your child?', nameHint: 'A nickname is enough. Please do not use a full name.',
    namePlaceholder: 'e.g. Ali', nameRequired: 'Please type a nickname (1 to 20 letters).', symbolsRemoved: 'We removed some symbols that are not allowed.', haveBackup: 'Moving from another device?',
    askAge: 'How old is {name}?', ageBand: 'Age band: {band} years', ageRequired: 'Please choose an age.',
    askInterests: 'What does {name} enjoy?', interestsHint: 'Tick any. This helps "Make my week for me" choose activities. You can skip this.',
    startBtn: 'Start planning', privacyNote: 'Only a nickname and age are saved, and only on this device.', childAdded: '{name} was added.',
    // Home
    greetMorning: 'Good morning, {name}!', greetAfternoon: 'Good afternoon, {name}!', greetEvening: 'Good evening, {name}!',
    todayIs: 'Today is {date}', todayTitle: "Today's activities", familyDay: 'Family day',
    noToday: 'Nothing planned for today yet.', makeWeek: '✨ Make my week for me', addOne: '➕ Add an activity',
    done: '✓ Done', doneShort: 'Done!', notDoneYet: 'Not done yet', wellDone: 'Well done! ⭐',
    levelN: 'Level {n}', levelProgress: '{into} of 10 activities to Level {next}', tipTitle: 'Friendly tip',
    allDoneToday: 'All done for today! 🌟',
    // Week
    weekTitle: 'Week Plan', thisWeek: 'This week', prevWeek: 'Previous week', nextWeek: 'Next week',
    prevDay: 'Previous day', nextDay: 'Next day', addActivity: '➕ Add activity', move: 'Move', remove: 'Remove',
    markDone: 'Mark as done', markNotDone: 'Mark as not done', copyLastWeek: '📋 Copy last week', clearWeek: '🧹 Clear week',
    printWeek: '🖨️ Print weekly plan', confirmReplace: 'This week already has activities. Replace them with a new plan?',
    confirmClear: 'Remove all activities from this week?', confirmCopy: "Copy last week's plan into this week? This replaces what is here now.",
    lastWeekEmpty: 'Last week has no activities to copy.', weekReady: 'Your week is ready! You can change anything.',
    weekCleared: 'Week cleared.', weekCopied: 'Last week copied.', removed: 'Removed "{title}".', moved: 'Moved to {day}.',
    added: 'Added to {day}.', emptyDay: 'Free day', dayFull: 'This day is full (12 activities).', dragHint: 'Tip: on a laptop you can also drag an activity to another day.',
    moveTitle: 'Move "{title}" to…', addTitle: 'Add to which day?', addToDayTitle: 'Add an activity to {day}', weekOfLabel: 'Week of {date}',
    showAllAges: 'Show all ages', onlyAges: 'Only ages {band}', sameDay: 'Same day',
    // Activities
    actTitle: 'Activities', searchLabel: 'Search activities', searchPlaceholder: 'Search, e.g. counting', allSubjects: 'All subjects',
    filterBtn: 'Filter', filtersTitle: 'More filters', ageGroup: 'Age', timeGroup: 'Time', screenGroup: 'Screen',
    t15: 'Up to 15 min', t30: '16–30 min', t60: '31–60 min', t61: 'Over 60 min', clearFilters: 'Clear all filters',
    filterHelp: 'Inside a group, any choice can match. Between groups, every group must match.',
    resultsCount: '{n} activities', noResults: 'No activities match. Try fewer filters.', createOwn: '✏️ Create my own activity',
    myActivity: 'My activity', add: '➕ Add', removeFilter: 'Remove filter: {f}',
    // Detail
    addToPlan: '➕ Add to plan', printActivity: '🖨️ Print this activity', notForUs: '🙈 Not for us', edit: '✏️ Edit', del: '🗑️ Delete',
    hiddenToast: 'Hidden. You can bring it back in Parent Settings.', secGoal: 'What your child will learn', secWhy: 'Why it matters',
    secMaterials: 'What you need', secPrepare: 'Before you start', secSteps: 'Steps', secScript: 'Things you can say',
    secEasier: 'Make it easier', secHarder: 'Make it harder', secSafety: 'Safety', secSuccess: 'Signs it worked',
    secTalk: 'Talk about it afterwards', orUse: 'or use', deenVerify: 'Please verify with a trusted teacher.',
    stepsEnglishNote: 'Detailed steps are in English in this version.', notFound: 'Sorry, this activity was not found.',
    customNote: 'This is your own activity.', backToList: '← Back',
    // Custom form
    customNew: 'Create my own activity', customEdit: 'Edit my activity', fTitle: 'Activity name', fSubject: 'Subject',
    fBand: 'Age band', fMinutes: 'Minutes', fMaterials: 'Materials (one per line)', fSteps: 'Steps (one per line)',
    errTitle: 'Please give the activity a name.', errMinutes: 'Minutes must be a number from 5 to 240.', errSteps: 'Please write at least one step.',
    customSaved: 'Saved!', confirmDeleteCustom: 'Delete "{title}"? It will also be removed from your plans.', customDeleted: 'Deleted.',
    // Progress
    progressTitle: 'Progress', weekDonePct: '{pct}% of this week done', weekDoneCount: '{done} of {total} activities done',
    balanceTitle: 'Subject balance this week', tipsTitle: 'Suggestions', rulesNote: 'Simple rules, not AI/ML',
    noTips: 'This week looks well balanced. 🌈', levelTitle: 'Level, streak and badges', streak: '🔥 {n}-day streak',
    streakNone: 'Do an activity today to start a streak!', totalDone: '{n} activities done in total', badgesTitle: 'Badges',
    noBadges: 'Finish 10 activities to earn the first badge!', locked: 'Not yet',
    // Suggestions (simple rules)
    sugEmpty: 'This week is empty. Shall LearnNest make a plan for you?', sugSocial: 'This week has no Social activity: add one?',
    sugMotor: 'This week has no Motor activity: add one to keep bodies moving?', sugScreen: 'Screen time is {pct}% of this week. Try to keep it under 30%.',
    sugCore: '{subject} has been missing for two weeks: add one?', sugOverload: '{day} has more than 3 hours planned. Move something?',
    sugEmptyDays: 'No activities on {days} yet.', sugSunday: 'Sunday is family day. Add a family activity?',
    actAddOne: 'Add one', actOpenWeek: 'Open week', actMakePlan: 'Make a plan',
    // Celebration and feedback
    levelUp: 'Level {n}!', levelUpText: '{name} has finished {count} activities. Amazing!', newBadge: 'New badge: {badge}', yay: 'Yay! Continue',
    fbTitle: 'Quick feedback (optional)', fbIntro: 'You finished Level 1! Please help us improve LearnNest. It is anonymous: no names, no contact details.',
    fbQ1: 'How many stars would you give LearnNest?', fbStar: '{n} stars', fbQ2: 'Was it easy to use?', fbVeryEasy: 'Very easy', fbOkay: 'Okay', fbHard: 'Hard',
    fbQ3: 'Were the activity instructions clear?', fbYes: 'Yes', fbMostly: 'Mostly', fbNo: 'No', fbQ4: 'Would you use LearnNest again?', fbMaybe: 'Maybe',
    fbQ5: 'Any comment? (optional, please do not write names)', fbSave: 'Save feedback', fbSkip: 'Skip', fbNeedRating: 'Please choose a star rating, or tap Skip.',
    fbThanks: 'Thank you! Your feedback is saved on this device only.',
    // Settings
    settingsTitle: 'Parent Settings', language: 'Language', children: 'Children', editChild: 'Edit', removeChild: 'Remove',
    confirmRemoveChild: 'Remove {name} and all of their plans?', addChild: '➕ Add another child', childMenuTitle: 'Choose a child',
    editChildTitle: 'Edit child', nameLabel: 'Nickname', ageLabel: 'Age', yearsOld: '{n} years',
    pinTitle: 'Parent PIN', pinOff: 'No PIN is set. A PIN stops children from changing settings.', pinOn: 'PIN is on.',
    setPin: 'Set PIN', changePin: 'Change PIN', removePin: 'Remove PIN', pinNew: 'New PIN (4 to 6 digits)', pinRepeat: 'Type the PIN again',
    pinBad: 'The PIN must be 4 to 6 digits.', pinMismatch: 'The two PINs are not the same.', pinSaved: 'PIN saved.', pinRemoved: 'PIN removed.',
    pinEnter: 'Enter the parent PIN', pinUnlock: 'Unlock', pinWrong: 'Wrong PIN. Please try again.', pinLocked: 'Too many tries. Please wait {s} seconds.',
    pinForgot: 'Forgot the PIN? Clearing this site’s data in your browser resets LearnNest (all data is deleted).',
    pinNote: 'The PIN is a simple lock for children, not strong security.', lock: '🔒 Lock settings', settingsLocked: 'Parent Settings are locked',
    myActivities: 'My own activities', noMyActivities: 'You have not created any activities yet.',
    hiddenTitle: 'Hidden activities ("Not for us")', noHidden: 'No hidden activities.', restore: 'Restore', restoreAll: 'Restore all', restored: 'Restored.',
    motionTitle: 'Calm mode', motionLabel: 'Reduce motion (fewer animations)',
    feedbackTitle: 'Feedback', feedbackCount: '{n} feedback answer(s) saved on this device.', exportFeedback: '⬇️ Export feedback as CSV', noFeedback: 'No feedback saved yet.',
    dataTitle: 'Your data', dataNote: 'Everything stays on this device. Nothing is sent anywhere.', exportAll: '⬇️ Download a backup', importAll: '⬆️ Restore from backup',
    importDone: 'Backup restored.', importBad: 'That file could not be read. Nothing was changed.', confirmImport: 'Replace all current data with the backup?',
    deleteAll: '🗑️ Delete all data', confirmDeleteAll: 'Delete ALL LearnNest data on this device? This cannot be undone.', deleted: 'All data deleted.',
    storageOff: 'Your browser is blocking storage, so data will be lost when you close this page.',
    dataRepaired: 'Some saved data was damaged or not valid. LearnNest repaired what it could.', saveFailed: 'Could not save. Storage may be full.',
    downloaded: 'File downloaded.',
    // More menu pages
    menuSettings: '⚙️ Parent Settings', menuHelp: '❓ Help', menuAbout: '🤝 About & Ethics', menuHow: '🧭 How it works', menuReport: '📊 Project Report',
    helpTitle: 'Help', aboutTitle: 'About & Ethics', howTitle: 'How LearnNest works',
    // Report
    reportTitle: 'Project Report', reportNote: 'For the project team, teachers and assessors. Parents do not need this page.',
    reportEnglishNote: '', surveyTitle: 'Survey Insights',
    placeholderBanner: '⚠️ PLACEHOLDER DATA: these are not real survey results. Replace them with your own survey data before reporting.',
    importSurvey: '⬆️ Import survey JSON', resetSurvey: 'Use built-in data', surveyImported: 'Survey data imported.', surveyBad: 'That file is not a valid survey JSON. Nothing was changed.',
    engineChartjs: 'Charts drawn with Chart.js.', engineFallback: 'Charts drawn by the built-in offline chart code (Chart.js not loaded).',
    respondents: 'Respondents: {n}', showNumbers: 'Show the numbers', conceptsTitle: 'Course concepts used', howTechTitle: 'How it works (technical)',
    workflowTitle: 'App workflow', flowTitle: 'Suggestion algorithm (flowchart)', jsonTitle: 'JSON document vs relational tables',
    binaryTitle: 'Binary and logic demo', libraryTitle: 'Activity library summary', number: 'Number', letter: 'Letter',
  },
  ur: {
    skipLink: 'مواد پر جائیں', mainNav: 'مرکزی', more: 'مزید', moreTitle: 'مزید اختیارات', switchLang: 'زبان بدلیں',
    tabHome: 'ہوم', tabWeek: 'ہفتے کا پلان', tabActivities: 'سرگرمیاں', tabProgress: 'پیش رفت',
    close: 'بند کریں', cancel: 'منسوخ', back: 'واپس', save: 'محفوظ کریں', next: 'آگے', undo: 'واپس لائیں', yes: 'ہاں', noGoBack: 'نہیں، واپس جائیں',
    minutes: '{n} منٹ', ages: 'عمر {band} سال', screenYes: 'اسکرین استعمال ہوتی ہے', screenNo: 'اسکرین کے بغیر',
    welcomeTitle: 'لرن نیسٹ میں خوش آمدید!', welcomeIntro: 'گھر پر سیکھنے کے لیے ایک آسان منصوبہ ساز۔ تین آسان قدم اور آپ تیار ہیں۔',
    addChildTitle: 'ایک اور بچہ شامل کریں', stepOf: 'قدم {n} از 3',
    askName: 'ہم آپ کے بچے کو کس نام سے پکاریں؟', nameHint: 'صرف عرفی نام کافی ہے۔ براہِ کرم پورا نام نہ لکھیں۔',
    namePlaceholder: 'مثلاً علی', nameRequired: 'براہِ کرم عرفی نام لکھیں (1 سے 20 حروف)۔', symbolsRemoved: 'ہم نے کچھ غیر مجاز نشانات ہٹا دیے ہیں۔', haveBackup: 'کسی اور ڈیوائس سے آ رہے ہیں؟',
    askAge: '{name} کی عمر کتنی ہے؟', ageBand: 'عمر کا گروپ: {band} سال', ageRequired: 'براہِ کرم عمر منتخب کریں۔',
    askInterests: '{name} کو کیا پسند ہے؟', interestsHint: 'جو پسند ہو اس پر نشان لگائیں۔ اس سے "میرا ہفتہ بنا دیں" کو سرگرمیاں چننے میں مدد ملتی ہے۔ آپ اسے چھوڑ بھی سکتے ہیں۔',
    startBtn: 'منصوبہ بندی شروع کریں', privacyNote: 'صرف عرفی نام اور عمر محفوظ ہوتے ہیں، اور صرف اسی ڈیوائس پر۔', childAdded: '{name} شامل ہو گیا۔',
    greetMorning: 'السلام علیکم، {name}!', greetAfternoon: 'السلام علیکم، {name}!', greetEvening: 'السلام علیکم، {name}!',
    todayIs: 'آج {date} ہے', todayTitle: 'آج کی سرگرمیاں', familyDay: 'خاندانی دن',
    noToday: 'آج کے لیے ابھی کچھ طے نہیں ہوا۔', makeWeek: '✨ میرا ہفتہ بنا دیں', addOne: '➕ سرگرمی شامل کریں',
    done: '✓ ہو گیا', doneShort: 'ہو گیا!', notDoneYet: 'ابھی نہیں ہوا', wellDone: 'شاباش! ⭐',
    levelN: 'لیول {n}', levelProgress: 'لیول {next} تک 10 میں سے {into} سرگرمیاں', tipTitle: 'مشورہ',
    allDoneToday: 'آج کا سارا کام مکمل! 🌟',
    weekTitle: 'ہفتے کا پلان', thisWeek: 'یہ ہفتہ', prevWeek: 'پچھلا ہفتہ', nextWeek: 'اگلا ہفتہ',
    prevDay: 'پچھلا دن', nextDay: 'اگلا دن', addActivity: '➕ سرگرمی شامل کریں', move: 'منتقل کریں', remove: 'ہٹائیں',
    markDone: 'مکمل کا نشان لگائیں', markNotDone: 'نامکمل کا نشان لگائیں', copyLastWeek: '📋 پچھلا ہفتہ نقل کریں', clearWeek: '🧹 ہفتہ خالی کریں',
    printWeek: '🖨️ ہفتہ وار پلان پرنٹ کریں', confirmReplace: 'اس ہفتے میں پہلے سے سرگرمیاں ہیں۔ کیا انہیں نئے پلان سے بدل دیں؟',
    confirmClear: 'اس ہفتے کی تمام سرگرمیاں ہٹا دیں؟', confirmCopy: 'پچھلے ہفتے کا پلان اس ہفتے میں نقل کریں؟ موجودہ پلان بدل جائے گا۔',
    lastWeekEmpty: 'پچھلے ہفتے میں نقل کرنے کو کچھ نہیں۔', weekReady: 'آپ کا ہفتہ تیار ہے! آپ کچھ بھی بدل سکتے ہیں۔',
    weekCleared: 'ہفتہ خالی کر دیا گیا۔', weekCopied: 'پچھلا ہفتہ نقل ہو گیا۔', removed: '"{title}" ہٹا دی گئی۔', moved: '{day} پر منتقل کر دی گئی۔',
    added: '{day} میں شامل کر دی گئی۔', emptyDay: 'خالی دن', dayFull: 'یہ دن بھر گیا ہے (12 سرگرمیاں)۔', dragHint: 'مشورہ: لیپ ٹاپ پر آپ سرگرمی کو کھینچ کر دوسرے دن پر بھی لے جا سکتے ہیں۔',
    moveTitle: '"{title}" کو کہاں منتقل کریں؟', addTitle: 'کس دن شامل کریں؟', addToDayTitle: '{day} میں سرگرمی شامل کریں', weekOfLabel: '{date} سے شروع ہونے والا ہفتہ',
    showAllAges: 'تمام عمروں کی دکھائیں', onlyAges: 'صرف عمر {band} سال', sameDay: 'یہی دن',
    actTitle: 'سرگرمیاں', searchLabel: 'سرگرمیاں تلاش کریں', searchPlaceholder: 'تلاش کریں، مثلاً گنتی', allSubjects: 'تمام مضامین',
    filterBtn: 'فلٹر', filtersTitle: 'مزید فلٹر', ageGroup: 'عمر', timeGroup: 'وقت', screenGroup: 'اسکرین',
    t15: '15 منٹ تک', t30: '16 سے 30 منٹ', t60: '31 سے 60 منٹ', t61: '60 منٹ سے زیادہ', clearFilters: 'سارے فلٹر ہٹائیں',
    filterHelp: 'ایک گروپ کے اندر کوئی بھی انتخاب چل سکتا ہے۔ مختلف گروپوں میں ہر گروپ کی شرط پوری ہونی چاہیے۔',
    resultsCount: '{n} سرگرمیاں', noResults: 'کوئی سرگرمی نہیں ملی۔ کم فلٹر آزمائیں۔', createOwn: '✏️ اپنی سرگرمی بنائیں',
    myActivity: 'میری سرگرمی', add: '➕ شامل کریں', removeFilter: 'فلٹر ہٹائیں: {f}',
    addToPlan: '➕ پلان میں شامل کریں', printActivity: '🖨️ یہ سرگرمی پرنٹ کریں', notForUs: '🙈 ہمارے لیے نہیں', edit: '✏️ ترمیم', del: '🗑️ حذف کریں',
    hiddenToast: 'چھپا دی گئی۔ والدین کی ترتیبات سے واپس لا سکتے ہیں۔', secGoal: 'بچہ کیا سیکھے گا', secWhy: 'یہ کیوں اہم ہے',
    secMaterials: 'کیا چاہیے', secPrepare: 'شروع کرنے سے پہلے', secSteps: 'مراحل', secScript: 'آپ یہ کہہ سکتے ہیں',
    secEasier: 'آسان بنائیں', secHarder: 'مشکل بنائیں', secSafety: 'حفاظت', secSuccess: 'کامیابی کی نشانیاں',
    secTalk: 'بعد میں بات چیت', orUse: 'یا استعمال کریں', deenVerify: 'براہِ کرم کسی معتبر استاد سے تصدیق کر لیں۔',
    stepsEnglishNote: 'اس ورژن میں تفصیلی ہدایات انگریزی میں ہیں۔', notFound: 'معذرت، یہ سرگرمی نہیں ملی۔',
    customNote: 'یہ آپ کی اپنی سرگرمی ہے۔', backToList: 'واپس →',
    customNew: 'اپنی سرگرمی بنائیں', customEdit: 'اپنی سرگرمی میں ترمیم', fTitle: 'سرگرمی کا نام', fSubject: 'مضمون',
    fBand: 'عمر کا گروپ', fMinutes: 'منٹ', fMaterials: 'سامان (ہر سطر میں ایک)', fSteps: 'مراحل (ہر سطر میں ایک)',
    errTitle: 'براہِ کرم سرگرمی کا نام لکھیں۔', errMinutes: 'منٹ 5 سے 240 کے درمیان ہونے چاہییں۔', errSteps: 'براہِ کرم کم از کم ایک مرحلہ لکھیں۔',
    customSaved: 'محفوظ ہو گیا!', confirmDeleteCustom: '"{title}" حذف کریں؟ یہ آپ کے پلانز سے بھی ہٹ جائے گی۔', customDeleted: 'حذف ہو گیا۔',
    progressTitle: 'پیش رفت', weekDonePct: 'اس ہفتے کا {pct}٪ مکمل', weekDoneCount: '{total} میں سے {done} سرگرمیاں مکمل',
    balanceTitle: 'اس ہفتے مضامین کا توازن', tipsTitle: 'تجاویز', rulesNote: 'آسان اصول، مصنوعی ذہانت نہیں',
    noTips: 'یہ ہفتہ اچھا متوازن ہے۔ 🌈', levelTitle: 'لیول، سلسلہ اور بیجز', streak: '🔥 {n} دن لگاتار',
    streakNone: 'سلسلہ شروع کرنے کے لیے آج ایک سرگرمی کریں!', totalDone: 'کل {n} سرگرمیاں مکمل', badgesTitle: 'بیجز',
    noBadges: 'پہلا بیج پانے کے لیے 10 سرگرمیاں مکمل کریں!', locked: 'ابھی نہیں',
    sugEmpty: 'یہ ہفتہ خالی ہے۔ کیا لرن نیسٹ آپ کے لیے پلان بنا دے؟', sugSocial: 'اس ہفتے کوئی سماجی سرگرمی نہیں: ایک شامل کریں؟',
    sugMotor: 'اس ہفتے کوئی جسمانی سرگرمی نہیں: جسم کو متحرک رکھنے کے لیے ایک شامل کریں؟', sugScreen: 'اس ہفتے اسکرین کا وقت {pct}٪ ہے۔ کوشش کریں کہ یہ 30٪ سے کم رہے۔',
    sugCore: '{subject} دو ہفتوں سے شامل نہیں: ایک شامل کریں؟', sugOverload: '{day} کو 3 گھنٹے سے زیادہ کام رکھا گیا ہے۔ کچھ منتقل کریں؟',
    sugEmptyDays: '{days} کو ابھی کوئی سرگرمی نہیں۔', sugSunday: 'اتوار خاندانی دن ہے۔ کوئی خاندانی سرگرمی شامل کریں؟',
    actAddOne: 'شامل کریں', actOpenWeek: 'ہفتہ کھولیں', actMakePlan: 'پلان بنائیں',
    levelUp: 'لیول {n}!', levelUpText: '{name} نے {count} سرگرمیاں مکمل کر لیں۔ زبردست!', newBadge: 'نیا بیج: {badge}', yay: 'زبردست! جاری رکھیں',
    fbTitle: 'مختصر رائے (اختیاری)', fbIntro: 'آپ نے لیول 1 مکمل کر لیا! لرن نیسٹ کو بہتر بنانے میں ہماری مدد کریں۔ یہ گمنام ہے: نہ نام، نہ رابطے کی معلومات۔',
    fbQ1: 'آپ لرن نیسٹ کو کتنے ستارے دیں گے؟', fbStar: '{n} ستارے', fbQ2: 'کیا اسے استعمال کرنا آسان تھا؟', fbVeryEasy: 'بہت آسان', fbOkay: 'ٹھیک', fbHard: 'مشکل',
    fbQ3: 'کیا سرگرمیوں کی ہدایات واضح تھیں؟', fbYes: 'ہاں', fbMostly: 'زیادہ تر', fbNo: 'نہیں', fbQ4: 'کیا آپ لرن نیسٹ دوبارہ استعمال کریں گے؟', fbMaybe: 'شاید',
    fbQ5: 'کوئی تبصرہ؟ (اختیاری، براہِ کرم نام نہ لکھیں)', fbSave: 'رائے محفوظ کریں', fbSkip: 'چھوڑ دیں', fbNeedRating: 'براہِ کرم ستارے منتخب کریں، یا "چھوڑ دیں" دبائیں۔',
    fbThanks: 'شکریہ! آپ کی رائے صرف اسی ڈیوائس پر محفوظ ہے۔',
    settingsTitle: 'والدین کی ترتیبات', language: 'زبان', children: 'بچے', editChild: 'ترمیم', removeChild: 'ہٹائیں',
    confirmRemoveChild: '{name} اور ان کے تمام پلان ہٹا دیں؟', addChild: '➕ ایک اور بچہ شامل کریں', childMenuTitle: 'بچہ منتخب کریں',
    editChildTitle: 'بچے کی معلومات میں ترمیم', nameLabel: 'عرفی نام', ageLabel: 'عمر', yearsOld: '{n} سال',
    pinTitle: 'والدین کا پن', pinOff: 'کوئی پن نہیں لگا۔ پن بچوں کو ترتیبات بدلنے سے روکتا ہے۔', pinOn: 'پن فعال ہے۔',
    setPin: 'پن لگائیں', changePin: 'پن بدلیں', removePin: 'پن ہٹائیں', pinNew: 'نیا پن (4 سے 6 ہندسے)', pinRepeat: 'پن دوبارہ لکھیں',
    pinBad: 'پن 4 سے 6 ہندسوں کا ہونا چاہیے۔', pinMismatch: 'دونوں پن ایک جیسے نہیں۔', pinSaved: 'پن محفوظ ہو گیا۔', pinRemoved: 'پن ہٹا دیا گیا۔',
    pinEnter: 'والدین کا پن درج کریں', pinUnlock: 'کھولیں', pinWrong: 'غلط پن۔ دوبارہ کوشش کریں۔', pinLocked: 'بہت زیادہ کوششیں۔ {s} سیکنڈ انتظار کریں۔',
    pinForgot: 'پن بھول گئے؟ براؤزر میں اس سائٹ کا ڈیٹا صاف کرنے سے لرن نیسٹ ری سیٹ ہو جائے گا (تمام ڈیٹا حذف ہو جائے گا)۔',
    pinNote: 'پن بچوں کے لیے ایک سادہ تالا ہے، مضبوط حفاظتی نظام نہیں۔', lock: '🔒 ترتیبات بند کریں', settingsLocked: 'والدین کی ترتیبات بند ہیں',
    myActivities: 'میری اپنی سرگرمیاں', noMyActivities: 'آپ نے ابھی کوئی سرگرمی نہیں بنائی۔',
    hiddenTitle: 'چھپائی گئی سرگرمیاں ("ہمارے لیے نہیں")', noHidden: 'کوئی چھپی ہوئی سرگرمی نہیں۔', restore: 'واپس لائیں', restoreAll: 'سب واپس لائیں', restored: 'واپس آ گئی۔',
    motionTitle: 'پرسکون موڈ', motionLabel: 'حرکت کم کریں (کم اینیمیشن)',
    feedbackTitle: 'رائے', feedbackCount: 'اس ڈیوائس پر {n} آراء محفوظ ہیں۔', exportFeedback: '⬇️ رائے CSV فائل میں نکالیں', noFeedback: 'ابھی کوئی رائے محفوظ نہیں۔',
    dataTitle: 'آپ کا ڈیٹا', dataNote: 'سب کچھ اسی ڈیوائس پر رہتا ہے۔ کچھ بھی کہیں نہیں بھیجا جاتا۔', exportAll: '⬇️ بیک اپ ڈاؤن لوڈ کریں', importAll: '⬆️ بیک اپ سے بحال کریں',
    importDone: 'بیک اپ بحال ہو گیا۔', importBad: 'یہ فائل پڑھی نہیں جا سکی۔ کچھ نہیں بدلا۔', confirmImport: 'موجودہ تمام ڈیٹا کو بیک اپ سے بدل دیں؟',
    deleteAll: '🗑️ تمام ڈیٹا حذف کریں', confirmDeleteAll: 'اس ڈیوائس سے لرن نیسٹ کا تمام ڈیٹا حذف کریں؟ یہ واپس نہیں ہو سکتا۔', deleted: 'تمام ڈیٹا حذف ہو گیا۔',
    storageOff: 'آپ کا براؤزر اسٹوریج روک رہا ہے، اس لیے صفحہ بند کرنے پر ڈیٹا ضائع ہو جائے گا۔',
    dataRepaired: 'کچھ محفوظ ڈیٹا خراب یا غلط تھا۔ لرن نیسٹ نے جو ممکن تھا ٹھیک کر دیا۔', saveFailed: 'محفوظ نہیں ہو سکا۔ اسٹوریج بھر گئی ہو سکتی ہے۔',
    downloaded: 'فائل ڈاؤن لوڈ ہو گئی۔',
    menuSettings: '⚙️ والدین کی ترتیبات', menuHelp: '❓ مدد', menuAbout: '🤝 تعارف اور اخلاقیات', menuHow: '🧭 یہ کیسے کام کرتا ہے', menuReport: '📊 پروجیکٹ رپورٹ',
    helpTitle: 'مدد', aboutTitle: 'تعارف اور اخلاقیات', howTitle: 'لرن نیسٹ کیسے کام کرتا ہے',
    reportTitle: 'پروجیکٹ رپورٹ', reportNote: 'یہ صفحہ پروجیکٹ ٹیم، اساتذہ اور جانچنے والوں کے لیے ہے۔ والدین کو اس کی ضرورت نہیں۔',
    reportEnglishNote: 'اس رپورٹ کا تکنیکی مواد انگریزی میں ہے۔', surveyTitle: 'سروے کے نتائج',
    placeholderBanner: '⚠️ فرضی ڈیٹا: یہ اصل سروے کے نتائج نہیں۔ رپورٹ سے پہلے اپنے سروے کا ڈیٹا شامل کریں۔',
    importSurvey: '⬆️ سروے JSON درآمد کریں', resetSurvey: 'پہلے سے موجود ڈیٹا استعمال کریں', surveyImported: 'سروے کا ڈیٹا درآمد ہو گیا۔', surveyBad: 'یہ درست سروے JSON فائل نہیں۔ کچھ نہیں بدلا۔',
    engineChartjs: 'چارٹ Chart.js سے بنائے گئے۔', engineFallback: 'چارٹ لرن نیسٹ کے اپنے آف لائن کوڈ سے بنائے گئے (Chart.js لوڈ نہیں ہوا)۔',
    respondents: 'جواب دہندگان: {n}', showNumbers: 'اعداد دکھائیں', conceptsTitle: 'استعمال شدہ کورس کے تصورات', howTechTitle: 'یہ کیسے کام کرتا ہے (تکنیکی)',
    workflowTitle: 'ایپ کا طریقۂ کار', flowTitle: 'تجاویز کا الگورتھم (فلو چارٹ)', jsonTitle: 'JSON دستاویز بمقابلہ تعلقاتی جدولیں',
    binaryTitle: 'بائنری اور منطق کا نمونہ', libraryTitle: 'سرگرمیوں کی لائبریری کا خلاصہ', number: 'عدد', letter: 'حرف',
  },
};

/* Day names (full and short) */
const DAY_NAMES = {
  en: { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' },
  ur: { mon: 'پیر', tue: 'منگل', wed: 'بدھ', thu: 'جمعرات', fri: 'جمعہ', sat: 'ہفتہ', sun: 'اتوار' },
};
const DAY_SHORT = {
  en: { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' },
  ur: DAY_NAMES.ur,
};

/* Longer page texts (Help, About & Ethics, How it works), in both languages. */
const PAGES = {
  help: [
    { en: ['How do I plan a week?', 'Open "Week Plan" and tap "Make my week for me". LearnNest picks a balanced week for your child’s age. You can change anything afterwards.'],
      ur: ['میں ہفتے کا پلان کیسے بناؤں؟', '"ہفتے کا پلان" کھولیں اور "میرا ہفتہ بنا دیں" دبائیں۔ لرن نیسٹ آپ کے بچے کی عمر کے مطابق متوازن ہفتہ بنا دے گا۔ بعد میں آپ کچھ بھی بدل سکتے ہیں۔'] },
    { en: ['How do I add an activity?', 'Tap "Add activity" under any day. Or open "Activities", choose one, and tap "Add to plan".'],
      ur: ['میں سرگرمی کیسے شامل کروں؟', 'کسی بھی دن کے نیچے "سرگرمی شامل کریں" دبائیں۔ یا "سرگرمیاں" کھولیں، ایک منتخب کریں اور "پلان میں شامل کریں" دبائیں۔'] },
    { en: ['How do I remove or move an activity?', 'In "Week Plan", tap ✕ to remove it. You then have 5 seconds to tap "Undo". Tap ⇄ to move it to another day.'],
      ur: ['سرگرمی کیسے ہٹاؤں یا منتقل کروں؟', '"ہفتے کا پلان" میں ✕ دبا کر ہٹائیں۔ پھر 5 سیکنڈ تک "واپس لائیں" دبا سکتے ہیں۔ ⇄ دبا کر دوسرے دن منتقل کریں۔'] },
    { en: ['What do levels mean?', 'Tap "Done" when an activity is finished. Every 10 finished activities gives your child a new level and a badge.'],
      ur: ['لیول کا کیا مطلب ہے؟', 'سرگرمی ختم ہونے پر "ہو گیا" دبائیں۔ ہر 10 مکمل سرگرمیوں پر بچے کو نیا لیول اور ایک بیج ملتا ہے۔'] },
    { en: ['Can I make my own activity?', 'Yes. Open "Activities" and tap "Create my own activity". You can edit or delete it later.'],
      ur: ['کیا میں اپنی سرگرمی بنا سکتا ہوں؟', 'جی ہاں۔ "سرگرمیاں" کھولیں اور "اپنی سرگرمی بنائیں" دبائیں۔ بعد میں اس میں ترمیم یا اسے حذف کر سکتے ہیں۔'] },
    { en: ['I do not like an activity.', 'Open it and tap "Not for us". It will be hidden. You can bring it back in Parent Settings.'],
      ur: ['مجھے کوئی سرگرمی پسند نہیں۔', 'اسے کھولیں اور "ہمارے لیے نہیں" دبائیں۔ وہ چھپ جائے گی۔ والدین کی ترتیبات سے اسے واپس لا سکتے ہیں۔'] },
    { en: ['How do I print?', 'Open an activity and tap "Print this activity". To print the week, tap "Print weekly plan" in Week Plan or Progress.'],
      ur: ['میں پرنٹ کیسے کروں؟', 'سرگرمی کھولیں اور "یہ سرگرمی پرنٹ کریں" دبائیں۔ ہفتہ پرنٹ کرنے کے لیے "ہفتہ وار پلان پرنٹ کریں" دبائیں۔'] },
    { en: ['Is my data safe?', 'Everything stays on this device. Nothing is sent to the internet. In Parent Settings you can download a backup or delete everything.'],
      ur: ['کیا میرا ڈیٹا محفوظ ہے؟', 'سب کچھ اسی ڈیوائس پر رہتا ہے۔ انٹرنیٹ پر کچھ نہیں بھیجا جاتا۔ والدین کی ترتیبات میں آپ بیک اپ لے سکتے ہیں یا سب کچھ حذف کر سکتے ہیں۔'] },
    { en: ['I have more than one child.', 'Tap the child’s name at the top, then "Add another child". Each child has their own plan and levels.'],
      ur: ['میرے ایک سے زیادہ بچے ہیں۔', 'اوپر بچے کے نام پر دبائیں، پھر "ایک اور بچہ شامل کریں"۔ ہر بچے کا اپنا پلان اور لیول ہوتا ہے۔'] },
  ],
  about: [
    { en: ['Our promise', 'LearnNest supports, but does not replace, certified education. For formal schooling and exams, please work with qualified teachers.'],
      ur: ['ہمارا وعدہ', 'لرن نیسٹ باقاعدہ تعلیم میں مدد کرتا ہے، اس کی جگہ نہیں لیتا۔ باقاعدہ تعلیم اور امتحانات کے لیے مستند اساتذہ سے رجوع کریں۔'] },
    { en: ['Consent and anonymity', 'We only ask for a nickname and an age. The feedback card is optional and anonymous: no names and no contact details. It stays on this device unless a parent chooses to export it.'],
      ur: ['رضامندی اور گمنامی', 'ہم صرف عرفی نام اور عمر پوچھتے ہیں۔ رائے کا کارڈ اختیاری اور گمنام ہے: نہ نام، نہ رابطے کی معلومات۔ یہ اسی ڈیوائس پر رہتا ہے جب تک والدین خود اسے برآمد نہ کریں۔'] },
    { en: ['Privacy', 'No accounts, no tracking and no adverts. Data is saved in your browser (localStorage). A security rule (Content-Security-Policy) blocks the app from sending data anywhere. The only optional internet request is the Chart.js library on the Project Report page.'],
      ur: ['رازداری', 'نہ اکاؤنٹ، نہ نگرانی، نہ اشتہارات۔ ڈیٹا آپ کے براؤزر (لوکل اسٹوریج) میں محفوظ ہوتا ہے۔ ایک حفاظتی اصول (کنٹینٹ سیکیورٹی پالیسی) ایپ کو کہیں بھی ڈیٹا بھیجنے سے روکتا ہے۔ صرف پروجیکٹ رپورٹ کے صفحے پر Chart.js لائبریری انٹرنیٹ سے آ سکتی ہے۔'] },
    { en: ['Accuracy', 'Activities were written with care, but mistakes are possible. Deen content is basic and widely agreed: please verify with a trusted teacher. First aid and health notes are not medical advice.'],
      ur: ['درستگی', 'سرگرمیاں احتیاط سے لکھی گئی ہیں، مگر غلطی ممکن ہے۔ دینی مواد بنیادی اور متفقہ ہے: براہِ کرم کسی معتبر استاد سے تصدیق کر لیں۔ ابتدائی طبی امداد اور صحت کی معلومات طبی مشورہ نہیں۔'] },
    { en: ['Adult supervision', 'An adult should supervise science experiments, cooking, cutting, water play and outdoor activities. Please read the Safety section before you start.'],
      ur: ['بڑوں کی نگرانی', 'سائنس کے تجربات، کھانا پکانے، کاٹنے، پانی کے کھیل اور باہر کی سرگرمیوں میں بڑوں کی نگرانی ضروری ہے۔ شروع کرنے سے پہلے "حفاظت" والا حصہ ضرور پڑھیں۔'] },
    { en: ['Copyright and credits', 'All activity text, the design and the logo are original work by the LearnNest team. Emojis come from your device. Charts can use Chart.js (MIT licence). No copyrighted images or characters are used.'],
      ur: ['حقوق اور اعتراف', 'سرگرمیوں کا تمام متن، ڈیزائن اور لوگو لرن نیسٹ ٹیم کا اپنا کام ہے۔ ایموجی آپ کی ڈیوائس سے آتے ہیں۔ چارٹ کے لیے Chart.js (ایم آئی ٹی لائسنس) استعمال ہو سکتی ہے۔ کوئی کاپی رائٹ تصاویر یا کردار استعمال نہیں کیے گئے۔'] },
    { en: ['Your child comes first', 'Keep learning fun. Skip any activity that does not suit your child, and rest when needed.'],
      ur: ['بچہ سب سے پہلے', 'سیکھنے کو خوشگوار رکھیں۔ جو سرگرمی آپ کے بچے کے لیے مناسب نہ ہو اسے چھوڑ دیں، اور ضرورت ہو تو آرام کریں۔'] },
  ],
  how: [
    { emoji: '📝', en: ['1. Tell us about your child', 'A nickname, an age and some interests. That is all.'], ur: ['1. بچے کے بارے میں بتائیں', 'عرفی نام، عمر اور کچھ پسندیدہ چیزیں۔ بس اتنا ہی۔'] },
    { emoji: '✨', en: ['2. Make the week', 'Tap "Make my week for me". Simple rules pick a balanced mix for your child’s age, with Sunday as family day.'], ur: ['2. ہفتہ بنائیں', '"میرا ہفتہ بنا دیں" دبائیں۔ آسان اصول عمر کے مطابق متوازن سرگرمیاں چنتے ہیں، اور اتوار خاندانی دن ہوتا ہے۔'] },
    { emoji: '✅', en: ['3. Do it and tap Done', 'Open an activity for clear steps, then tap "Done" on the Home screen.'], ur: ['3. سرگرمی کریں اور "ہو گیا" دبائیں', 'واضح مراحل کے لیے سرگرمی کھولیں، پھر ہوم پر "ہو گیا" دبائیں۔'] },
    { emoji: '🌱', en: ['4. Watch your child grow', 'Every 10 activities gives a new level and a badge. Progress shows the balance of subjects and friendly tips.'], ur: ['4. بچے کو بڑھتا دیکھیں', 'ہر 10 سرگرمیوں پر نیا لیول اور بیج۔ پیش رفت کا صفحہ مضامین کا توازن اور مفید مشورے دکھاتا ہے۔'] },
  ],
  howRules: {
    en: 'Suggestions use simple, fixed rules (not AI). For example: no Social activity this week; no Motor activity for children up to 12; screen time over 30%; a core subject missing for two weeks; an empty weekday; a day with more than 3 hours; an empty Sunday. At most two tips are shown at a time.',
    ur: 'تجاویز آسان اور طے شدہ اصولوں سے بنتی ہیں (مصنوعی ذہانت نہیں)۔ مثلاً: اس ہفتے کوئی سماجی سرگرمی نہیں؛ 12 سال تک کے بچوں کے لیے کوئی جسمانی سرگرمی نہیں؛ اسکرین کا وقت 30٪ سے زیادہ؛ کوئی بنیادی مضمون دو ہفتوں سے غائب؛ کوئی خالی دن؛ 3 گھنٹے سے زیادہ والا دن؛ خالی اتوار۔ ایک وقت میں زیادہ سے زیادہ دو مشورے دکھائے جاتے ہیں۔',
  },
  howData: {
    en: 'Your data is saved only in this browser on this device. Nothing is uploaded. Use Parent Settings to download a backup, or to delete everything.',
    ur: 'آپ کا ڈیٹا صرف اسی ڈیوائس کے اسی براؤزر میں محفوظ ہوتا ہے۔ کچھ بھی اپ لوڈ نہیں ہوتا۔ بیک اپ لینے یا سب کچھ حذف کرنے کے لیے والدین کی ترتیبات استعمال کریں۔',
  },
};

function lang() { return state && state.lang === 'ur' ? 'ur' : 'en'; }
function t(key, vars) {
  const dict = I18N[lang()];
  let s = (dict && dict[key] !== undefined) ? dict[key] : (I18N.en[key] !== undefined ? I18N.en[key] : key);
  // Words put into a sentence (names, titles, days) are "isolated" (U+2068 ... U+2069) so that an
  // English nickname inside an Urdu sentence keeps its punctuation in the right place.
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => {
    if (vars[k] === undefined) return m;
    const v = String(vars[k]);
    return /\p{L}/u.test(v) ? '\u2068' + v + '\u2069' : v;
  });
  return s;
}
function T(key, vars) { return esc(t(key, vars)); }
function subjectInfo(key) { return SUBJECTS.find(s => s.key === key) || SUBJECTS[0]; }
function subjName(key, short) { const s = subjectInfo(key); return lang() === 'ur' ? (short ? s.urShort : s.ur) : (short ? s.short : s.en); }
function dayName(d) { return DAY_NAMES[lang()][d] || d; }
function dayShort(d) { return DAY_SHORT[lang()][d] || d; }
function actTitle(a) { return lang() === 'ur' && a.titleUr ? a.titleUr : a.title; }
function actGoal(a) { return lang() === 'ur' && a.learningGoalUr ? a.learningGoalUr : (a.learningGoal || ''); }
function badgeName(b) { return lang() === 'ur' ? b.ur : b.en; }
function listJoin(arr) { return arr.join(lang() === 'ur' ? '، ' : ', '); }
function fmtDate(d, long) {
  const m = MONTHS[lang()][d.getMonth()];
  if (!long) return `${d.getDate()} ${m}`;
  const dn = dayName(DAYS[(d.getDay() + 6) % 7]);
  return lang() === 'ur' ? `${dn}، ${d.getDate()} ${m}` : `${dn}, ${d.getDate()} ${m}`;
}
