// Exam practice — single-page app (no build step). Works on GitHub Pages.
// Each exam lives in data/exams/<examId>/ (exam.json + concepts, notes, pool, sets); data/exams.json lists them.
(function () {
  const CFG = window.CTET_CONFIG || {};
  const Store = window.Store;
  const app = document.getElementById("app");
  const modal = document.getElementById("modal");
  let PASS = CFG.passPercent || 60;   // replaced by the current exam's passPercent once exam.json loads
  const SITE = CFG.siteName || "Exam Crack";
  // Results and runs saved before exams existed belong to CTET Paper 1, and keep their old storage keys.
  const LEGACY_EXAM = "ctet-p1";

  // ---------- text ----------
  const T = {
    en: {
      hello: "Hello", sub: "Pick a set. Each answer is checked straight away, with the reason and the concept behind it.",
      name: "Name", save: "Save", mode: "Mode", instant: "Instant feedback", exam: "Exam mode",
      instantHelp: "See right/wrong and the explanation after every question.",
      examHelp: "Answer all questions first, like the real exam. Feedback comes at the end.",
      sets: "Question sets", questions: "questions", start: "Start", resume: "Resume", again: "Try again",
      best: "Best", attempts: "attempts", notTried: "Not attempted yet", last: "Last", attemptOne: "attempt",
      inProgress: "In progress", answeredN: "answered", restart: "Start over", confirmRestart: "Start over? Your answers in this attempt will be cleared.",
      modesHelp: "⚡ feedback after each question · 📝 feedback at the end", seeResult: "All done! See your result", history: "My progress", tabConcepts: "Concepts", tabResults: "Results",
      weakTitle: "Concepts to practise", weakHelp: "From your past attempts. Tap one to practise similar questions.",
      q: "Question", of: "of", next: "Next", prev: "Back", finish: "Finish", submit: "Submit test",
      correct: "Correct!", wrong: "Not quite", correctAns: "Correct answer", yourAns: "Your answer", why: "Why",
      concept: "Concept", practiceSimilar: "Practise similar questions", time: "Time",
      unanswered: "unanswered", confirmSubmit: "Submit now? Unanswered questions will be marked wrong.",
      result: "Result", score: "Score", passMsg: "Above the {exam} pass mark", failMsg: "Below the {exam} pass mark",
      bySection: "By section", feedback: "Feedback", review: "Review answers", home: "Home",
      practice: "Practise", skipped: "Skipped", noMore: "No more practice questions for this concept right now.",
      anotherQ: "Another question", close: "Close", similarFor: "Practice", savedDB: "Result saved to the database.",
      savedLocal: "Result saved on this device.", dbOff: "Database not connected yet — results are saved on this device only.",
      historyEmpty: "No attempts yet.", view: "View", dur: "Time taken", min: "min",
      fbGreat: "Excellent work! You are well above the pass mark. Keep revising so the score holds on exam day.",
      fbPass: "Good — you are above the pass mark. A little more work on the weak concepts below will make it safe.",
      fbNear: "You are close to the pass mark. Focus on the concepts below and try this set again.",
      fbLow: "This needs more practice. Read the concept notes below, practise similar questions, then retry the set.",
      fbWeakest: "Weakest section", fbStrongest: "Strongest section",
      allRight: "No weak concepts in this set — well done!",
      loadErr: "Could not load the questions. If you opened index.html directly, run it from a web server or GitHub Pages.",
      login: "Log in", signup: "Sign up", logout: "Log out", email: "Email", password: "Password",
      loginTitle: "Log in to practise", signupTitle: "Create your account",
      authSub: "Your results are saved to your account, so you can see them on any phone or computer.",
      noAccount: "New here?", haveAccount: "Already have an account?", createAcc: "Create an account", toLogin: "Log in",
      pwHelp: "At least 6 characters.", forgot: "Forgot your password?",
      forgotHelp: "Call or WhatsApp us and we will reset it for you.", contactUs: "Contact us", call: "Call",
      loggedInAs: "Logged in as", profile: "Profile", progress: "Your progress", testsN: "tests", avg: "Avg", noTests: "No tests yet. Pick a set below to begin.", wait: "Please wait…",
      errFill: "Please fill in all the fields.", errBadEmail: "Please enter a valid email address.",
      errShortPw: "The password must have at least 6 characters.",
      err_badLogin: "Wrong email or password.", err_exists: "An account with this email already exists. Please log in.",
      err_weakPw: "This password is too weak. Use at least 6 characters.", err_badEmail: "Please enter a valid email address.",
      err_notConfirmed: "This account is not confirmed yet. Please contact us.",
      err_confirmOn: "Account created, but it needs email confirmation before you can log in. Please contact us.",
      err_rateLimit: "Too many tries. Please wait a few minutes and try again.",
      err_network: "No internet connection. Please check it and try again.",
      err_unknown: "Something went wrong. Please try again.",
      tools: "Exam practice", mockTitle: "Full mock test", mockDesc: "{n} questions · {m} minutes",
      left: "left", timeUp: "Time is up. Your test was submitted automatically.", allQs: "All questions",
      weakQuiz: "Daily weak-area quiz", weakQuizDesc: "10 quick questions on the concepts you miss most",
      weakNeedData: "Finish a set first. Then this quiz picks your weak concepts.", doneToday: "Done today",
      forYou: "For you · updates after every answer", smartTitle: "Smart practice", smartBtn: "Start · {n} questions",
      focusLbl: "Today's focus:", plusStrong: "+ a few strong ones to keep sharp",
      coldStart: "First time? It starts with a mix of every topic to find your level.",
      paperTitle: "Smart paper", paperBtn: "Smart paper · {n} q · {m} min", drillTitle: "Concept drill",
      resumeN: "Resume {a}/{b}", myConcepts: "My concepts",
      lvl_weak: "Weak", lvl_improving: "Improving", lvl_strong: "Strong", lvl_new: "New",
      conceptsHelp: "How well you know each topic. The score is how often you answer it right, and recent answers count more. It starts at 50 and settles after a few answers.",
      weakestFirst: "Weakest first", answersN: "{n} answers", oneAnswer: "1 answer", notTriedC: "Not tried yet",
      practiseBtn: "Practise", notesBtn: "Notes", practiseWeak: "Practise my weak concepts",
      why_weak: "Picked because {c} is one of your weak concepts ({p}%).", why_improving: "{c} is improving ({p}%). One more push.",
      why_new: "New topic for you: {c}.", why_strong: "Keeping a strong concept sharp: {c} ({p}%).", why_review: "You missed this one before. Try it again.",
      moved: "Concepts that moved", nextSmart: "Next smart practice", nextUp: "Next up:", noMoved: "No change yet.",
      notes: "Revision notes", notesDesc: "One-page summaries for every section", open: "Open",
      notesMissing: "The revision notes are not ready yet. Please check back soon.", allNotes: "All notes", examTip: "Exam tip",
      bankTitle: "Subject-wise practice · past papers", bankHelp: "Real questions from the last {n} CTET papers ({list}), repeats counted once. {c} at a time: new ones first, then the ones you got wrong.",
      bankNew: "{n} questions · not started", bankDone: "{a}/{b} practised", bankRight: "{p}% right",
      bankBtn: "Practise {n}", bankPast: "past papers", bankScore: "Your {s} score so far", bankScoreHelp: "Latest answer to each question in this subject's past-paper bank.",
      bankNext: "Next {n} questions", fromPaper: "CTET {d}",
      topicsN: "topics", recommended: "Recommended",
      wsExamples: "Examples", wsRevise: "Quick revision", wsLearn: "Full lesson and practice",
      readMore: "Read more", readMoreHelp: "Free official teacher-training books (PDF). They open in a new tab.",
      wsTitle: "Worksheets", wsDesc: "Read a chapter's theory, answer a few questions on it, then go to the next chapter.",
      wsChapter: "Chapter", wsChapterOf: "Chapter {a} of {b}", wsDoneN: "{a}/{b} chapters done", wsDoneSome: "{n} chapters done",
      wsContinue: "Continue", wsTheory: "Theory", wsQuestions: "Questions", wsKeyIdeas: "Key ideas", wsRead: "Read",
      wsPractise: "Practise {n} questions", wsResumeQ: "Continue questions ({a}/{b})", wsSeeScore: "See chapter score", wsNextQ: "Next question",
      wsNextCh: "Next chapter", wsNextSub: "Next subject, {s}", wsAllDone: "You have finished every worksheet. Well done! 🎉",
      wsRetry: "Practise {n} new questions", wsReread: "Read the theory again", wsAll: "All worksheets", wsReview: "Check these again",
      wsNoQ: "There are no questions for this chapter yet.", wsGood: "Well done! You can move on to the next chapter.",
      wsLow: "Read the key ideas once more, then try new questions, or move on and come back later.",
      changeExam: "Change exam", chooseExam: "Choose your exam", chooseHelp: "Your sets, mock tests, notes and results are kept separately for each exam.",
      comingSoon: "Coming soon", current: "Current", daysLeft: "{n} days to the exam", dayLeft: "1 day to the exam", examToday: "Exam day today. Best of luck!",
      marks: "Marks", negInfo: "{w} mark cut for each wrong answer"
    },
    hi: {
      hello: "नमस्ते", sub: "एक सेट चुनें। हर उत्तर तुरंत जाँचा जाएगा, साथ में कारण और उससे जुड़ी अवधारणा भी।",
      name: "नाम", save: "सेव", mode: "मोड", instant: "तुरंत फ़ीडबैक", exam: "परीक्षा मोड",
      instantHelp: "हर प्रश्न के बाद सही/गलत और व्याख्या देखें।",
      examHelp: "असली परीक्षा की तरह पहले सभी प्रश्न हल करें। फ़ीडबैक अंत में मिलेगा।",
      sets: "प्रश्न सेट", questions: "प्रश्न", start: "शुरू करें", resume: "जारी रखें", again: "फिर से करें",
      best: "सर्वश्रेष्ठ", attempts: "प्रयास", notTried: "अभी तक प्रयास नहीं किया", last: "पिछला", attemptOne: "प्रयास",
      inProgress: "जारी है", answeredN: "हल किए", restart: "नए सिरे से शुरू करें", confirmRestart: "नए सिरे से शुरू करें? इस प्रयास के आपके उत्तर हट जाएँगे।",
      modesHelp: "⚡ हर प्रश्न के बाद फ़ीडबैक · 📝 अंत में फ़ीडबैक", seeResult: "सब हो गया! अपना परिणाम देखें", history: "मेरी प्रगति", tabConcepts: "अवधारणाएँ", tabResults: "परिणाम",
      weakTitle: "अभ्यास के लिए अवधारणाएँ", weakHelp: "आपके पिछले प्रयासों से। मिलते-जुलते प्रश्नों के अभ्यास के लिए किसी पर टैप करें।",
      q: "प्रश्न", of: "/", next: "अगला", prev: "पिछला", finish: "समाप्त करें", submit: "टेस्ट जमा करें",
      correct: "सही!", wrong: "गलत", correctAns: "सही उत्तर", yourAns: "आपका उत्तर", why: "कारण",
      concept: "अवधारणा", practiceSimilar: "मिलते-जुलते प्रश्नों का अभ्यास", time: "समय",
      unanswered: "बिना उत्तर", confirmSubmit: "अभी जमा करें? बिना उत्तर वाले प्रश्न गलत माने जाएँगे।",
      result: "परिणाम", score: "अंक", passMsg: "{exam} उत्तीर्ण अंक से ऊपर", failMsg: "{exam} उत्तीर्ण अंक से नीचे",
      bySection: "खंड के अनुसार", feedback: "फ़ीडबैक", review: "उत्तरों की समीक्षा", home: "होम",
      practice: "अभ्यास", skipped: "छोड़ा गया", noMore: "इस अवधारणा के और अभ्यास प्रश्न अभी उपलब्ध नहीं हैं।",
      anotherQ: "एक और प्रश्न", close: "बंद करें", similarFor: "अभ्यास", savedDB: "परिणाम डेटाबेस में सेव हो गया।",
      savedLocal: "परिणाम इस डिवाइस पर सेव हो गया।", dbOff: "डेटाबेस अभी जुड़ा नहीं है — परिणाम केवल इस डिवाइस पर सेव हैं।",
      historyEmpty: "अभी कोई प्रयास नहीं।", view: "देखें", dur: "लगा समय", min: "मिनट",
      fbGreat: "बहुत बढ़िया! आप उत्तीर्ण अंक से काफ़ी ऊपर हैं। दोहराते रहें ताकि परीक्षा के दिन भी यही स्कोर रहे।",
      fbPass: "अच्छा — आप उत्तीर्ण अंक से ऊपर हैं। नीचे दी गई कमज़ोर अवधारणाओं पर थोड़ा और काम करने से स्कोर सुरक्षित हो जाएगा।",
      fbNear: "आप उत्तीर्ण अंक के करीब हैं। नीचे दी गई अवधारणाओं पर ध्यान दें और यह सेट फिर से करें।",
      fbLow: "इसमें और अभ्यास चाहिए। नीचे अवधारणा नोट्स पढ़ें, मिलते-जुलते प्रश्नों का अभ्यास करें, फिर सेट दोबारा करें।",
      fbWeakest: "सबसे कमज़ोर खंड", fbStrongest: "सबसे मज़बूत खंड",
      allRight: "इस सेट में कोई कमज़ोर अवधारणा नहीं — शाबाश!",
      loadErr: "प्रश्न लोड नहीं हो सके। यदि आपने index.html सीधे खोला है, तो इसे वेब सर्वर या GitHub Pages से चलाएँ।",
      login: "लॉग इन", signup: "साइन अप", logout: "लॉग आउट", email: "ईमेल", password: "पासवर्ड",
      loginTitle: "अभ्यास के लिए लॉग इन करें", signupTitle: "अपना खाता बनाएँ",
      authSub: "आपके परिणाम आपके खाते में सेव होते हैं, ताकि आप उन्हें किसी भी फ़ोन या कंप्यूटर पर देख सकें।",
      noAccount: "नए हैं?", haveAccount: "पहले से खाता है?", createAcc: "खाता बनाएँ", toLogin: "लॉग इन करें",
      pwHelp: "कम से कम 6 अक्षर।", forgot: "पासवर्ड भूल गए?",
      forgotHelp: "हमें कॉल या WhatsApp करें, हम आपका पासवर्ड रीसेट कर देंगे।", contactUs: "संपर्क करें", call: "कॉल करें",
      loggedInAs: "लॉग इन:", profile: "प्रोफ़ाइल", progress: "आपकी प्रगति", testsN: "टेस्ट", avg: "औसत", noTests: "अभी कोई टेस्ट नहीं। शुरू करने के लिए नीचे एक सेट चुनें।", wait: "कृपया प्रतीक्षा करें…",
      errFill: "कृपया सभी जानकारी भरें।", errBadEmail: "कृपया सही ईमेल पता लिखें।",
      errShortPw: "पासवर्ड में कम से कम 6 अक्षर होने चाहिए।",
      err_badLogin: "ईमेल या पासवर्ड गलत है।", err_exists: "इस ईमेल से पहले ही खाता बना हुआ है। कृपया लॉग इन करें।",
      err_weakPw: "यह पासवर्ड बहुत कमज़ोर है। कम से कम 6 अक्षर रखें।", err_badEmail: "कृपया सही ईमेल पता लिखें।",
      err_notConfirmed: "यह खाता अभी पुष्टि नहीं हुआ है। कृपया हमसे संपर्क करें।",
      err_confirmOn: "खाता बन गया, लेकिन लॉग इन से पहले ईमेल पुष्टि ज़रूरी है। कृपया हमसे संपर्क करें।",
      err_rateLimit: "बहुत अधिक प्रयास हो गए। कुछ मिनट रुककर फिर से कोशिश करें।",
      err_network: "इंटरनेट कनेक्शन नहीं है। कृपया जाँचें और फिर से कोशिश करें।",
      err_unknown: "कुछ गड़बड़ हो गई। कृपया फिर से कोशिश करें।",
      tools: "परीक्षा अभ्यास", mockTitle: "पूर्ण मॉक टेस्ट", mockDesc: "{n} प्रश्न · {m} मिनट",
      left: "बाकी", timeUp: "समय समाप्त। आपका टेस्ट अपने-आप जमा हो गया।", allQs: "सभी प्रश्न",
      weakQuiz: "दैनिक कमज़ोर-क्षेत्र क्विज़", weakQuizDesc: "जिन अवधारणाओं में सबसे ज़्यादा गलती होती है, उन पर 10 छोटे प्रश्न",
      weakNeedData: "पहले कोई सेट पूरा करें। फिर यह क्विज़ आपकी कमज़ोर अवधारणाएँ चुनेगा।", doneToday: "आज हो गया",
      forYou: "आपके लिए · हर उत्तर के बाद अपडेट", smartTitle: "स्मार्ट अभ्यास", smartBtn: "शुरू करें · {n} प्रश्न",
      focusLbl: "आज का फोकस:", plusStrong: "+ कुछ मज़बूत अवधारणाएँ भी",
      coldStart: "पहली बार? शुरुआत हर विषय के मिले-जुले प्रश्नों से होगी, ताकि आपका स्तर पता चले।",
      paperTitle: "स्मार्ट पेपर", paperBtn: "स्मार्ट पेपर · {n} प्रश्न · {m} मिनट", drillTitle: "अवधारणा अभ्यास",
      resumeN: "जारी रखें {a}/{b}", myConcepts: "मेरी अवधारणाएँ",
      lvl_weak: "कमज़ोर", lvl_improving: "सुधार पर", lvl_strong: "मज़बूत", lvl_new: "नई",
      conceptsHelp: "आप हर विषय कितना जानते हैं। स्कोर बताता है कि आप कितनी बार सही उत्तर देते हैं, हाल के उत्तर ज़्यादा गिने जाते हैं। यह 50 से शुरू होता है और कुछ उत्तरों के बाद स्थिर होता है।",
      weakestFirst: "सबसे कमज़ोर पहले", answersN: "{n} उत्तर", oneAnswer: "1 उत्तर", notTriedC: "अभी तक नहीं किया",
      practiseBtn: "अभ्यास", notesBtn: "नोट्स", practiseWeak: "मेरी कमज़ोर अवधारणाओं का अभ्यास",
      why_weak: "यह प्रश्न इसलिए चुना गया क्योंकि {c} आपकी कमज़ोर अवधारणा है ({p}%)।", why_improving: "{c} में सुधार हो रहा है ({p}%)। थोड़ा और।",
      why_new: "आपके लिए नया विषय: {c}।", why_strong: "मज़बूत अवधारणा को ताज़ा रखने के लिए: {c} ({p}%)।", why_review: "यह प्रश्न पहले गलत हुआ था। फिर से कोशिश करें।",
      moved: "जिन अवधारणाओं में बदलाव हुआ", nextSmart: "अगला स्मार्ट अभ्यास", nextUp: "आगे:", noMoved: "अभी कोई बदलाव नहीं।",
      notes: "रिवीज़न नोट्स", notesDesc: "हर खंड का एक पेज का सारांश", open: "खोलें",
      notesMissing: "रिवीज़न नोट्स अभी तैयार नहीं हैं। कृपया थोड़ी देर बाद देखें।", allNotes: "सभी नोट्स", examTip: "परीक्षा टिप",
      bankTitle: "विषयवार अभ्यास · पिछले पेपर", bankHelp: "पिछले {n} CTET पेपरों ({list}) के असली प्रश्न, दोहराए गए प्रश्न एक बार। एक बार में {c}: पहले नए, फिर जिनमें गलती हुई।",
      bankNew: "{n} प्रश्न · अभी शुरू नहीं किया", bankDone: "{a}/{b} हल किए", bankRight: "{p}% सही",
      bankBtn: "{n} प्रश्न हल करें", bankPast: "पिछले पेपर", bankScore: "{s} में अब तक आपका स्कोर", bankScoreHelp: "इस विषय के पिछले-पेपर प्रश्नों में हर प्रश्न का आपका आख़िरी उत्तर।",
      bankNext: "अगले {n} प्रश्न", fromPaper: "CTET {d}",
      topicsN: "विषय", recommended: "सुझाया गया",
      wsExamples: "उदाहरण", wsRevise: "त्वरित दोहराव", wsLearn: "पूरा पाठ और अभ्यास",
      readMore: "और पढ़ें", readMoreHelp: "मुफ़्त आधिकारिक शिक्षक-प्रशिक्षण पुस्तकें (PDF), नए टैब में खुलेंगी।",
      wsTitle: "वर्कशीट", wsDesc: "पहले अध्याय की थ्योरी पढ़ें, फिर उस पर कुछ प्रश्न हल करें, फिर अगले अध्याय पर जाएँ।",
      wsChapter: "अध्याय", wsChapterOf: "अध्याय {a} / {b}", wsDoneN: "{a}/{b} अध्याय पूरे", wsDoneSome: "{n} अध्याय पूरे",
      wsContinue: "जारी रखें", wsTheory: "थ्योरी", wsQuestions: "प्रश्न", wsKeyIdeas: "मुख्य अवधारणाएँ", wsRead: "पढ़ लिया",
      wsPractise: "{n} प्रश्न हल करें", wsResumeQ: "प्रश्न जारी रखें ({a}/{b})", wsSeeScore: "अध्याय का स्कोर देखें", wsNextQ: "अगला प्रश्न",
      wsNextCh: "अगला अध्याय", wsNextSub: "अगला विषय, {s}", wsAllDone: "आपने सारी वर्कशीट पूरी कर लीं। शाबाश! 🎉",
      wsRetry: "{n} नए प्रश्न हल करें", wsReread: "थ्योरी फिर से पढ़ें", wsAll: "सभी वर्कशीट", wsReview: "इन्हें फिर से देखें",
      wsNoQ: "इस अध्याय के लिए अभी प्रश्न नहीं हैं।", wsGood: "बहुत अच्छे! अब अगले अध्याय पर जाएँ।",
      wsLow: "मुख्य अवधारणाएँ एक बार फिर पढ़ें, फिर नए प्रश्न हल करें, या आगे बढ़ें और बाद में लौटें।",
      changeExam: "परीक्षा बदलें", chooseExam: "अपनी परीक्षा चुनें", chooseHelp: "हर परीक्षा के सेट, मॉक टेस्ट, नोट्स और परिणाम अलग-अलग रखे जाते हैं।",
      comingSoon: "जल्द आ रहा है", current: "चालू", daysLeft: "परीक्षा में {n} दिन बाकी", dayLeft: "परीक्षा में 1 दिन बाकी", examToday: "आज परीक्षा है। शुभकामनाएँ!",
      marks: "अंक", negInfo: "हर गलत उत्तर पर {w} अंक कटेगा"
    }
  };

  const S = {
    lang: Store.local.get("ctet_lang", CFG.defaultLanguage || "hi"),
    mode: Store.local.get("ctet_mode", "instant"),
    student: Store.local.get("ctet_student", ""),
    user: Store.auth.user(),   // {id, email, name} when logged in (only possible when Supabase is configured)
    index: null, concepts: null, pool: null, setCache: {}, run: null, timer: null,
    remote: null,   // {userId, list}: this account's attempts from the database, for the home cards
    flags: Store.cachedSetFlags ? Store.cachedSetFlags() : null,   // set_flags rows from the database (last good copy)
    exams: null,     // data/exams.json
    examId: Store.local.get("ctet_exam", null),   // the exam the user last used (also kept on the account)
    exam: null       // data/exams/<examId>/exam.json
  };
  const t = k => (T[S.lang] && T[S.lang][k]) || T.en[k] || k;
  const L = obj => (obj && typeof obj === "object") ? (obj[S.lang] || obj.en || "") : (obj || "");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const secName = id => { const s = S.exam && (S.exam.sections || []).find(x => x.id === id); return s ? L(s.name) : id; };
  // A section with "onlyFor": ["hi"] in exam.json (CTET: the Hindi language paper) is only used when the user's
  // language is one of those. Someone reading in English then never gets Hindi-paper questions, concepts or notes.
  const sectionOn = id => {
    const s = S.exam && (S.exam.sections || []).find(x => x.id === id);
    return !s || !Array.isArray(s.onlyFor) || s.onlyFor.includes(S.lang);
  };
  const qOn = q => q && sectionOn(q.section);
  const fill = (str, vals) => String(str).replace(/\{(\w+)\}/g, (m, k) => (k in vals ? vals[k] : m));
  const examShort = () => S.exam ? L(S.exam.short || S.exam.name) : "";
  const examOf = a => (a && a.exam_id) || LEGACY_EXAM;
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "a" + Date.now() + Math.random().toString(16).slice(2));
  const fmtTime = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  async function getJSON(path) {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(path + " " + res.status);
    return res.json();
  }
  // ---------- exams ----------
  const examPath = file => "data/exams/" + S.examId + "/" + file;
  const liveExams = () => ((S.exams && S.exams.exams) || []).filter(e => e && e.id && e.live !== false);
  // Pick the exam to show: the one asked for, else the last one used, else the default in exams.json.
  async function loadExams() {
    if (!S.exams) S.exams = await getJSON("data/exams.json");
    const live = liveExams();
    const ok = id => live.some(e => e.id === id);
    // Logged in: the account's last exam wins, so every device opens the same one.
    const fromAccount = S.user && S.user.exam;
    const id = [fromAccount, S.examId, S.exams.defaultExam, live[0] && live[0].id].find(ok);
    if (!id) throw new Error("No exam is listed in data/exams.json");
    if (id !== S.examId || !S.exam) await useExam(id);
  }
  // Switch to an exam: load its exam.json and forget the previous exam's questions.
  async function useExam(id) {
    const exam = await getJSON("data/exams/" + id + "/exam.json");
    S.examId = id; S.exam = exam;
    Store.local.set("ctet_exam", id);
    S.index = S.concepts = S.pool = S.allQ = S.notes = null; S.banks = undefined; S.setCache = {};
    PASS = Number(exam.passPercent) || CFG.passPercent || 60;
    const langs = Array.isArray(exam.languages) && exam.languages.length ? exam.languages : ["hi", "en"];
    // The language the user picked wins when this exam has it; otherwise the exam's default.
    const pref = Store.local.get("ctet_lang", CFG.defaultLanguage || "hi");
    S.lang = langs.includes(pref) ? pref : (exam.defaultLanguage && langs.includes(exam.defaultLanguage) ? exam.defaultLanguage : langs[0]);
    paintLang();
  }
  async function loadBase() {
    await loadExams();
    if (!S.index) S.index = await getJSON(examPath("sets/index.json"));
    if (!S.concepts) S.concepts = await getJSON(examPath("concepts.json"));
    // Subject-wise past-paper banks (optional file; built by tools/build_banks.py).
    if (S.banks === undefined) S.banks = await getJSON(examPath("banks.json")).catch(() => null);
  }
  async function loadPool() { if (!S.pool) S.pool = (await getJSON(examPath("practice-pool.json"))).questions; return S.pool; }
  async function loadSet(id) {
    if (vt(id)) {   // generated test (mock, smart practice, subject bank…): the question list lives in the saved run
      const run = Store.local.get(runKey(id, vt(id).mode), null);
      return buildVirtual(id, (run && run.qids) || [], run && run.concept);
    }
    if (S.setCache[id]) return withLang(S.setCache[id]);
    await loadBase();
    const meta = S.index.sets.find(s => s.id === id);
    if (!meta) throw new Error("Unknown set " + id);
    const data = await getJSON(examPath("sets/" + meta.file));
    S.setCache[id] = data;
    return withLang(data);
  }

  // A fixed set without the questions of sections turned off for the user's language (see sectionOn).
  function withLang(data) {
    const qs = data.questions || [];
    return qs.every(qOn) ? data : { ...data, questions: qs.filter(qOn) };
  }

  // ---------- generated tests (full mock, daily weak-area quiz) ----------
  // They are not files in data/sets: questions are drawn from every set and the practice pool when
  // the test starts, and the chosen ids are kept in the run (run.qids) and in the attempt's answers.
  const VIRTUAL = {
    mock: { mode: "exam", title: { en: "Full mock test", hi: "पूर्ण मॉक टेस्ट" } },   // length and time come from exam.json
    // Personalised tests built from the user's concept mastery (see "concept mastery" below).
    smart: { mode: "instant", title: { en: "Smart practice", hi: "स्मार्ट अभ्यास" } },
    paper: { mode: "exam", title: { en: "Smart paper", hi: "स्मार्ट पेपर" } },
    drill: { mode: "instant", title: { en: "Concept drill", hi: "अवधारणा अभ्यास" } },
    // Old daily weak-area quiz: replaced by Smart practice. Kept so its saved results still show.
    weak: { mode: "instant", legacy: true, title: { en: "Daily weak-area quiz", hi: "दैनिक कमज़ोर-क्षेत्र क्विज़" } }
  };
  const SMART_COUNT = 15, DRILL_COUNT = 10, PAPER_MAX = 50;
  // Subject-wise past-paper banks (banks.json): one generated test per subject, id "bank_<section>".
  const BANK_COUNT = 15;
  const bankOf = id => { const m = /^bank_([A-Za-z0-9]+)$/.exec(id || ""); return (m && S.banks && (S.banks.subjects || []).find(b => b.section === m[1])) || null; };
  const bankIds = () => ((S.banks && S.banks.subjects) || []).map(b => "bank_" + b.section);
  // A generated test's description (mode, title), or null for a fixed set.
  function vt(id) {
    if (VIRTUAL[id]) return VIRTUAL[id];
    const b = bankOf(id); if (!b) return null;
    const sec = ((S.exam && S.exam.sections) || []).find(x => x.id === b.section) || { name: { en: b.section } };
    return { mode: "instant", bank: b, title: { en: sec.name.en + " · past papers", hi: (sec.name.hi || sec.name.en) + " · पिछले पेपर" } };
  }
  // Latest answer per question from every answer event: {qid: {at, ok}}.
  function latestByQ() {
    const last = {};
    answerEvents().forEach(e => {
      const at = Date.parse(e.answered_at) || 0, p = last[e.question_id];
      if (!p || at >= p.at) last[e.question_id] = { at, ok: Boolean(e.correct) };
    });
    return last;
  }
  // A subject bank's progress: questions practised and how many of them were right the last time.
  function bankStats(b, last) {
    const items = b.items.filter(i => last[i.id]);
    return { total: b.items.length, done: items.length, right: items.filter(i => last[i.id].ok).length };
  }
  // The next questions from a subject bank: never answered first, then the ones last answered wrong
  // (oldest first), then the rest (longest ago first).
  async function pickBank(b) {
    const all = await allQuestions(), last = latestByQ();
    const rank = q => { const l = last[q.id]; return !l ? [0, 0] : [l.ok ? 2 : 1, l.at]; };
    const qs = shuffle(b.items.map(i => all[i.id]).filter(qOn))
      .sort((x, y) => { const a = rank(x), c = rank(y); return a[0] - c[0] || a[1] - c[1]; });
    return { qids: qs.slice(0, BANK_COUNT).map(q => q.id) };
  }
  // The exam's mock pattern: [{section, count}] in paper order, and the time in minutes.
  // Without a "mock" block in exam.json: 30 per section, one minute per question.
  function mockPattern() {
    const m = (S.exam && S.exam.mock) || {};
    const pattern = (Array.isArray(m.pattern) && m.pattern.length ? m.pattern : (S.exam.sections || []).map(x => ({ section: x.id, count: 30 })))
      .filter(p => p && p.section && p.count > 0);
    const full = pattern.reduce((n, p) => n + p.count, 0);
    const mine = pattern.filter(p => sectionOn(p.section));   // e.g. no Hindi paper for someone reading in English
    const total = mine.reduce((n, p) => n + p.count, 0);
    const minutes = Number(m.minutes) || full;
    return { pattern: mine, total, minutes: full ? Math.max(1, Math.round(minutes * total / full)) : minutes };
  }

  // Every question in the listed sets plus the practice pool, by id.
  async function allQuestions() {
    if (S.allQ) return S.allQ;
    await loadBase();
    const map = {};
    for (const s of S.index.sets) {
      try { (await loadSet(s.id)).questions.forEach(q => { map[q.id] = map[q.id] || q; }); } catch (e) { console.warn(e); }
    }
    try { (await loadPool()).forEach(q => { map[q.id] = map[q.id] || q; }); } catch (e) { console.warn(e); }
    return (S.allQ = map);
  }
  async function buildVirtual(id, qids, concept) {
    const all = await allQuestions();
    let title = vt(id).title;
    const c = concept && S.concepts && S.concepts[concept];
    if (id === "drill" && c) title = { en: title.en + " · " + (c.name.en || concept), hi: title.hi + " · " + (c.name.hi || c.name.en || concept) };
    return { id, title, virtual: true, questions: qids.map(x => all[x]).filter(qOn) };
  }
  // Latest result per question id across past attempts (newest first): {qid: correct}.
  function lastAnswers() {
    const seen = {};
    homeAttempts().forEach(a => (a.answers || []).forEach(r => { if (!(r.qid in seen)) seen[r.qid] = Boolean(r.correct); }));
    return seen;
  }
  // The exam's pattern (e.g. CTET: 30 per section in paper order), questions not seen before first. If a
  // section is short, the gap is filled from the other sections so the paper keeps its length when the bank allows it.
  async function pickMock() {
    const all = Object.values(await allQuestions());
    const seen = lastAnswers();
    const fresh = qs => shuffle(qs).sort((x, y) => (x.id in seen) - (y.id in seen));
    const { pattern } = mockPattern();
    const order = pattern.map(p => p.section);
    const bySec = {}, picked = {};
    pattern.forEach(p => { bySec[p.section] = fresh(all.filter(q => q.section === p.section)); picked[p.section] = bySec[p.section].splice(0, p.count); });
    let gap = pattern.reduce((n, p) => n + p.count - picked[p.section].length, 0);
    while (gap > 0) {
      const donor = order.filter(s => bySec[s].length).sort((x, y) => bySec[y].length - bySec[x].length)[0];
      if (!donor) break;
      picked[donor].push(bySec[donor].shift()); gap--;
    }
    return order.flatMap(s => picked[s].map(q => q.id));
  }
  // ---------- concept mastery (the adaptive loop) ----------
  // Every answered question (any mode, plus "Practise similar") is an answer event. A concept's mastery is a
  // smoothed, recency-weighted accuracy:
  //   weight of an answer w = 0.5 ^ (age in days / 21)           (a 3-week-old answer counts half)
  //   mastery m = (2 + Σ w·correct) / (4 + Σ w)                  (starts at 50%; one lucky answer can't make it 100%)
  //   confidence n = Σ w                                          (effective number of recent answers)
  // Levels: New (n < 3), Weak (m < 50%), Strong (m ≥ 75% and n ≥ 5), otherwise Improving.
  const HALF_LIFE_DAYS = 21, PRIOR_RIGHT = 2, PRIOR_TOTAL = 4, DAY = 86400000;
  const EXPLORE_SHARE = 0.2;   // share of a smart set drawn from Strong concepts
  const BLANK = { m: 0.5, n: 0, count: 0, right: 0, last: 0 };

  // All answer events for the current user and exam: events logged on this device and in the database
  // (answer_events), plus older history that has no events yet: finished attempts' answers and
  // "Practise similar" answers. Skipped questions don't count.
  function answerEvents() {
    const u = who();
    const map = new Map();
    const remote = S.remoteEvents && S.user && S.remoteEvents.key === S.user.id + "|" + S.examId ? S.remoteEvents.list : [];
    remote.concat(Store.answerLog(u).filter(e => examOf(e) === S.examId)).forEach(e => map.set(e.id, e));
    const list = [...map.values()];
    const runs = new Set(list.map(e => e.run_id).filter(Boolean));
    const keys = new Set(list.map(e => e.question_id + "|" + e.answered_at));
    homeAttempts().forEach(a => {
      if (runs.has(a.id)) return;
      (a.answers || []).forEach(r => {
        if (r.choice === null || r.choice === undefined) return;
        list.push({ question_id: r.qid, concept: r.concept, section: r.section, correct: Boolean(r.correct), answered_at: a.created_at, run_id: a.id });
      });
    });
    Store.practiceLog(u).filter(p => examOf(p) === S.examId && !keys.has(p.question_id + "|" + p.created_at))
      .forEach(p => list.push({ question_id: p.question_id, concept: p.concept, correct: Boolean(p.correct), answered_at: p.created_at, run_id: null }));
    return list;
  }
  function masteryFrom(events) {
    const now = Date.now(), out = {};
    events.forEach(e => {
      if (!e.concept) return;
      const tm = Date.parse(e.answered_at) || now;
      const w = Math.pow(0.5, Math.max(0, now - tm) / DAY / HALF_LIFE_DAYS);
      const c = out[e.concept] || (out[e.concept] = { w: 0, wr: 0, count: 0, right: 0, last: 0 });
      c.w += w; c.count++;
      if (e.correct) { c.wr += w; c.right++; }
      if (tm > c.last) c.last = tm;
    });
    Object.values(out).forEach(c => { c.m = (PRIOR_RIGHT + c.wr) / (PRIOR_TOTAL + c.w); c.n = c.w; });
    return out;
  }
  const mastery = () => masteryFrom(answerEvents());
  const levelOf = c => (!c || c.n < 3) ? "new" : c.m < 0.5 ? "weak" : (c.m >= 0.75 && c.n >= 5) ? "strong" : "improving";
  const scoreOf = c => Math.round(100 * (c ? c.m : 0.5));
  const LEVEL_COLOR = { weak: "var(--red)", improving: "var(--amber)", strong: "var(--green)", new: "#98a2b3" };
  const LEVEL_PILL = { weak: "red", improving: "amber", strong: "green", new: "" };
  // How much a concept needs practice: weak, rarely answered and long-unpractised concepts score higher.
  function needOf(c) {
    const s = c || BLANK;
    const stale = s.last ? Math.min(1, (Date.now() - s.last) / DAY / 14) : 1;
    return Math.pow(1 - s.m, 2) + 0.3 / (1 + s.n) + 0.2 * stale;
  }
  // Concepts that have questions in this exam's bank (counts come from the loaded sets, else every concept counts).
  function bankConcepts() {
    const ids = Object.keys(S.concepts || {}).filter(c => sectionOn(S.concepts[c].section));
    if (!S.allQ) return ids;
    const has = new Set(Object.values(S.allQ).filter(qOn).map(q => q.concept));
    return ids.filter(c => has.has(c));
  }
  // The 3 concepts the next smart practice will lean on most (among concepts already tried).
  function focusConcepts(M) {
    return bankConcepts().filter(c => M[c] && levelOf(M[c]) !== "strong")
      .sort((x, y) => needOf(M[y]) - needOf(M[x])).slice(0, 3);
  }

  // Build a personalised list of questions.
  //  count: how many; opts.sections: only these sections; opts.concept: only this concept (concept drill).
  // About 80% of slots go to concepts drawn by need (weighted random, so two sets differ), 20% to Strong concepts.
  // No concept takes more than ~30% of a set (max 4). Inside a concept: questions answered wrong and due again
  // (a day or more ago) first, then never-seen ones, then the oldest-seen; questions seen in the last 3 days or in
  // the last 2 personalised tests come last.
  async function pickAdaptive(count, opts) {
    opts = opts || {};
    const all = Object.values(await allQuestions());
    const events = answerEvents();
    const M = masteryFrom(events);
    const now = Date.now();
    const hist = {};
    events.forEach(e => {
      const tm = Date.parse(e.answered_at) || 0, h = hist[e.question_id];
      if (!h || tm > h.t) hist[e.question_id] = { t: tm, correct: Boolean(e.correct) };
    });
    const recent = new Set(homeAttempts().filter(a => ["smart", "paper", "drill", "weak"].includes(a.set_id)).slice(0, 2)
      .flatMap(a => (a.answers || []).map(r => r.qid)));
    const rank = q => {
      const h = hist[q.id];
      if (recent.has(q.id)) return 4;
      if (!h) return 1;
      const age = (now - h.t) / DAY;
      if (!h.correct) return age >= 1 ? 0 : 3;
      return age < 3 ? 4 : 2;
    };
    const pool = {};
    all.forEach(q => {
      if (!S.concepts[q.concept] || !qOn(q)) return;
      if (opts.sections && !opts.sections.includes(q.section)) return;
      if (opts.concept && q.concept !== opts.concept) return;
      (pool[q.concept] = pool[q.concept] || []).push(q);
    });
    Object.keys(pool).forEach(c => {
      pool[c] = shuffle(pool[c]).sort((x, y) => rank(x) - rank(y) || ((hist[x.id] || {}).t || 0) - ((hist[y.id] || {}).t || 0));
    });
    const concepts = Object.keys(pool);
    let cap = opts.concept ? count : Math.max(2, Math.ceil(count * 0.3));
    if (count <= 15) cap = Math.min(cap, 4);
    const used = {}, qids = [], reasons = {};
    const take = c => {
      const q = pool[c].shift();
      used[c] = (used[c] || 0) + 1;
      const lvl = levelOf(M[c]);
      reasons[q.id] = [rank(q) === 0 ? "review" : lvl, scoreOf(M[c])];
      qids.push(q.id);
    };
    // Weighted draw; each pick of a concept halves its weight so the set spreads over several concepts.
    const draw = (cands, ignoreCap) => {
      const ok = cands.filter(c => pool[c].length && (ignoreCap || (used[c] || 0) < cap));
      if (!ok.length) return null;
      const w = ok.map(c => needOf(M[c]) * Math.pow(0.5, used[c] || 0) + 1e-6);
      let r = Math.random() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < ok.length; i++) { r -= w[i]; if (r <= 0) return ok[i]; }
      return ok[ok.length - 1];
    };
    const strong = concepts.filter(c => levelOf(M[c]) === "strong");
    const exploreN = !opts.concept && strong.length ? Math.round(count * EXPLORE_SHARE) : 0;
    const mainPool = concepts.filter(c => !strong.includes(c));
    for (let i = 0; i < count - exploreN; i++) { const c = draw(mainPool.length ? mainPool : concepts); if (!c) break; take(c); }
    for (let i = 0; qids.length < count && i < exploreN; i++) { const c = draw(strong); if (!c) break; take(c); }
    while (qids.length < count) { const c = draw(concepts) || draw(concepts, true); if (!c) break; take(c); }
    return { qids: shuffle(qids), reasons };
  }
  // Smart paper: the exam's mock pattern scaled down to at most 50 questions (time scaled the same way),
  // each section filled by pickAdaptive.
  function paperPlan() {
    const m = mockPattern();
    const f = m.total > PAPER_MAX ? PAPER_MAX / m.total : 1;
    const pattern = m.pattern.map(p => ({ section: p.section, count: Math.max(1, Math.floor(p.count * f)) }));
    const total = pattern.reduce((n, p) => n + p.count, 0);
    return { pattern, total, minutes: Math.max(1, Math.round(m.minutes * total / m.total)) };
  }
  async function pickPaper() {
    const plan = paperPlan(), qids = [], reasons = {};
    for (const p of plan.pattern) {
      const r = await pickAdaptive(p.count, { sections: [p.section] });
      qids.push(...r.qids); Object.assign(reasons, r.reasons);
    }
    return { qids, reasons, minutes: plan.minutes };
  }
  // "1 Mar 2026" for a question from a real past paper (from banks.json), else "".
  function paperOf(qid) {
    if (!S.banks) return "";
    if (!S.paperIdx) {
      const names = Object.fromEntries((S.banks.sittings || []).map(x => [x.id, x.name]));
      S.paperIdx = { banks: S.banks, map: {} };
      (S.banks.subjects || []).forEach(b => b.items.forEach(i => { S.paperIdx.map[i.id] = names[i.src]; }));
    }
    if (S.paperIdx.banks !== S.banks) { S.paperIdx = null; return paperOf(qid); }
    return L(S.paperIdx.map[qid]) || "";
  }
  // Log one answer as an answer event (this device first, then the database).
  function logAnswer(q, correct, run, at) {
    Store.logAnswer({
      id: uid(), exam_id: S.examId, user_id: S.user ? S.user.id : null, student: S.student,
      question_id: q.id, concept: q.concept, section: q.section, correct: Boolean(correct),
      mode: run ? run.mode : "instant", set_id: run ? run.set_id : "similar", run_id: run ? run.id : null,
      answered_at: at || new Date().toISOString()
    });
  }
  // A concept's score before and after logging one answer: [before, after], for the little "42 → 48" chip.
  function logWithDelta(q, correct, run, at) {
    const before = scoreOf(mastery()[q.concept]);
    logAnswer(q, correct, run, at);
    return [before, scoreOf(mastery()[q.concept])];
  }
  function deltaChip(concept, d) {
    if (!d) return "";
    const c = S.concepts[concept];
    const up = d[1] >= d[0];
    return `<div class="delta ${up ? "up" : "down"}">${up ? "📈" : "📉"} ${esc(c ? L(c.name) : concept)} ${d[0]} → ${d[1]}</div>`;
  }

  // ---------- language button ----------
  const langBtn = document.getElementById("langBtn");
  // The exam lists the languages its content has; with only one, the button is hidden.
  const examLangs = () => (S.exam && Array.isArray(S.exam.languages) && S.exam.languages.length ? S.exam.languages : ["hi", "en"]);
  function paintLang() {
    langBtn.textContent = S.lang === "hi" ? "English" : "हिंदी";
    langBtn.classList.toggle("hidden", examLangs().length < 2);
    document.documentElement.lang = S.lang;
  }
  // Top bar: "Hello, <name> 👋" once we know who is practising, otherwise the site name.
  const brand = document.querySelector(".brand");
  function paintBrand() {
    const name = needLogin() ? "" : ((S.user && S.user.name) || S.student);
    const [first, ...rest] = SITE.split(" ");
    brand.innerHTML = name ? `${esc(t("hello"))}, <span>${esc(name)}</span> 👋` : `${esc(first)}${rest.length ? ` <span>${esc(rest.join(" "))}</span>` : ""}`;
    brand.title = SITE;
  }
  // Profile icon (top right, only when logged in). Tapping it opens a small menu with the email and Log out.
  const actions = document.createElement("div");
  actions.className = "top-actions";
  langBtn.replaceWith(actions);
  const profileBtn = document.createElement("button");
  profileBtn.type = "button"; profileBtn.className = "avatar hidden"; profileBtn.setAttribute("aria-haspopup", "menu");
  actions.append(langBtn, profileBtn);
  const menu = document.createElement("div");
  menu.className = "profile-menu hidden"; menu.setAttribute("role", "menu");
  document.body.appendChild(menu);
  function closeMenu() { menu.classList.add("hidden"); profileBtn.setAttribute("aria-expanded", "false"); }
  function paintProfile() {
    closeMenu();
    const show = Boolean(S.user) && !needLogin();
    profileBtn.classList.toggle("hidden", !show);
    if (!show) return;
    const name = S.user.name || S.student || S.user.email || "";
    profileBtn.textContent = (name.trim()[0] || "👤").toUpperCase();
    profileBtn.setAttribute("aria-label", t("profile"));
    profileBtn.title = t("profile");
  }
  profileBtn.addEventListener("click", e => {
    e.stopPropagation();
    if (!menu.classList.contains("hidden")) return closeMenu();
    menu.innerHTML = `<div class="pm-who">${S.user.name ? `<b>${esc(S.user.name)}</b>` : ""}<span>${esc(S.user.email || "")}</span></div>
      <a role="menuitem" class="pm-item pm-link" href="#concepts">📊 ${esc(t("history"))}</a>
      <button type="button" role="menuitem" class="pm-item" id="pmLogout">${esc(t("logout"))}</button>`;
    menu.classList.remove("hidden"); profileBtn.setAttribute("aria-expanded", "true");
    menu.querySelectorAll(".pm-link").forEach(l => l.onclick = () => closeMenu());
    menu.querySelector("#pmLogout").onclick = async ev => {
      ev.currentTarget.disabled = true;
      await Store.auth.signOut();
      S.user = null; closeMenu();
      go("#login");
    };
  });
  document.addEventListener("click", e => { if (!menu.contains(e.target)) closeMenu(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });

  langBtn.addEventListener("click", () => {
    const langs = examLangs();
    S.lang = langs[(langs.indexOf(S.lang) + 1) % langs.length] || "hi"; Store.local.set("ctet_lang", S.lang); paintLang(); route();
  });

  // ---------- routing ----------
  window.addEventListener("hashchange", route);
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  async function route() {
    stopTimer(); closeModal();
    S.user = Store.auth.user(); // the session can end (e.g. refresh token expired)
    paintBrand(); paintProfile();
    // Routes use plain names (#home, #history, #quiz-set1-3, #result-<id>) so they also work inside claude.ai previews.
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    try {
      // With a database, every page needs a login. Without one, the site works as before with a typed name.
      if (needLogin()) return renderAuth(h === "signup" ? "signup" : "login");
      if (h === "login" || h === "signup") { history.replaceState(null, "", "#home"); }
      let m;
      // #exam-<id>: open that exam's home page (a link that can be shared for one exam).
      if ((m = h.match(/^exam-([A-Za-z0-9_-]+)$/))) {
        await loadExams();
        if (liveExams().some(e => e.id === m[1]) && m[1] !== S.examId) await chooseExam(m[1]);
        history.replaceState(null, "", "#home");
      }
      await loadBase();
      if ((m = h.match(/^quiz-([A-Za-z0-9_]+)-(\d+)$/))) return renderQuiz(m[1], parseInt(m[2], 10));
      if (h.startsWith("result-")) return renderResult(h.slice(7));
      if (h === "exams") return openExamPicker(true);
      if (h === "history") return renderHistory();
      if (h === "concepts") return renderConcepts();
      if (h === "notes") return renderNotes(null);
      if ((m = h.match(/^notes-([A-Za-z0-9_]+)$/))) return renderNotes(m[1]);
      if (h === "worksheet") return renderWorksheets();
      if ((m = h.match(/^ws-([A-Za-z0-9_]+_\d+)$/))) return renderWsTheory(m[1]);
      if ((m = h.match(/^wsq-([A-Za-z0-9_]+_\d+)$/))) return renderWsQuiz(m[1]);
      await finalizeCompletedRuns();
      return renderHome();
    } catch (e) {
      console.error(e);
      app.innerHTML = `<div class="card"><b>⚠️</b> ${esc(t("loadErr"))}<div class="muted small">${esc(e.message)}</div></div>`;
    }
  }

  // ---------- helpers on attempts ----------
  // Who is practising: the logged-in account, or (no database) the typed name.
  const who = () => S.user ? { userId: S.user.id, name: S.student } : { userId: null, name: S.student };
  const needLogin = () => Store.hasDB() && !S.user;
  // One saved run per set and mode. Instant keeps the old key, so runs saved before modes were split still resume.
  // CTET Paper 1 keeps the key it had before exams existed; other exams add their id.
  const runKey = (id, mode) => "ctet_run_" + (S.examId && S.examId !== LEGACY_EXAM ? S.examId + "_" : "") + (S.user ? S.user.id : S.student) + "_" + id + (mode === "exam" ? "_exam" : "");
  const MODES = ["instant", "exam"];
  const setMode = m => { S.mode = m === "exam" ? "exam" : "instant"; Store.local.set("ctet_mode", S.mode); };
  // ---------- LOGIN / SIGN UP ----------
  const PHONE = String(CFG.contactPhone || "8902263001").replace(/\D/g, "");
  const phoneIntl = PHONE.length === 10 ? "91" + PHONE : PHONE; // Indian mobile → add country code
  function useAccount(user) {
    S.user = user;
    S.student = user.name || String(user.email || "").split("@")[0] || S.student;
    Store.local.set("ctet_student", S.student);
    Store.adoptLocalAttempts(user.id);
    Store.syncPending();
  }

  function openContact() {
    modal.classList.remove("hidden");
    modal.innerHTML = `<div class="sheet">
      <div class="sheet-head"><b>${esc(t("contactUs"))}</b>
        <button class="btn ghost close" style="min-height:44px;padding:6px 14px">${esc(t("close"))}</button></div>
      <p class="muted">${esc(t("forgotHelp"))}</p>
      <p style="font-size:22px;font-weight:700;margin:8px 0 14px;letter-spacing:.5px">${esc(PHONE)}</p>
      <div class="btn-row">
        <a class="btn" href="tel:+${esc(phoneIntl)}">📞 ${esc(t("call"))}</a>
        <a class="btn secondary" href="https://wa.me/${esc(phoneIntl)}" target="_blank" rel="noopener">WhatsApp</a>
      </div></div>`;
    modal.querySelector(".close").onclick = closeModal;
  }

  function renderAuth(kind) {
    const isUp = kind === "signup";
    app.innerHTML = `
      <h1>${esc(t(isUp ? "signupTitle" : "loginTitle"))}</h1>
      <div class="muted">${esc(t("authSub"))}</div>
      <form class="card auth-form" id="authForm" novalidate>
        ${isUp ? `<label>${esc(t("name"))}<input id="fName" autocomplete="name" required></label>` : ""}
        <label>${esc(t("email"))}<input id="fEmail" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" required></label>
        <label>${esc(t("password"))}<input id="fPw" type="password" autocomplete="${isUp ? "new-password" : "current-password"}" minlength="6" required>
          ${isUp ? `<span class="muted small">${esc(t("pwHelp"))}</span>` : ""}</label>
        <div id="authMsg" class="auth-msg hidden" role="alert"></div>
        <button class="btn block" type="submit" id="authBtn">${esc(t(isUp ? "signup" : "login"))}</button>
      </form>
      <div class="card small" style="text-align:center">
        ${esc(t(isUp ? "haveAccount" : "noAccount"))} <a href="${isUp ? "#login" : "#signup"}"><b>${esc(t(isUp ? "toLogin" : "createAcc"))}</b></a>
      </div>
      ${isUp ? "" : `<div class="card small" style="text-align:center">
        <div><b>${esc(t("forgot"))}</b></div>
        <div class="muted" style="margin:4px 0 10px">${esc(t("forgotHelp"))}</div>
        <button class="btn secondary" type="button" id="contactBtn">📞 ${esc(t("contactUs"))}</button>
      </div>`}`;

    const form = app.querySelector("#authForm");
    const msg = app.querySelector("#authMsg");
    const btn = app.querySelector("#authBtn");
    const show = text => { msg.textContent = text; msg.classList.remove("hidden"); };
    const cb = app.querySelector("#contactBtn");
    if (cb) cb.onclick = openContact;

    form.onsubmit = async e => {
      e.preventDefault();
      msg.classList.add("hidden");
      const name = isUp ? app.querySelector("#fName").value.trim() : "";
      const email = app.querySelector("#fEmail").value.trim().toLowerCase();
      const pw = app.querySelector("#fPw").value;
      if (!email || !pw || (isUp && !name)) return show(t("errFill"));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return show(t("errBadEmail"));
      if (isUp && pw.length < 6) return show(t("errShortPw"));
      btn.disabled = true; btn.textContent = t("wait");
      try {
        const user = isUp ? await Store.auth.signUp(email, pw, name) : await Store.auth.signIn(email, pw);
        useAccount(user);
        history.replaceState(null, "", "#home");
        route();
      } catch (err) {
        console.warn(err);
        show(t("err_" + (err.code || "unknown")));
        btn.disabled = false; btn.textContent = t(isUp ? "signup" : "login");
      }
    };
  }

  // ---------- HOME ----------
  // Short date + time for the set cards, e.g. "5 Dec, 6:40 pm".
  const fmtWhen = iso => {
    const d = new Date(iso);
    if (isNaN(d)) return "";
    const loc = S.lang === "hi" ? "hi-IN" : "en-IN";
    return d.toLocaleDateString(loc, { day: "numeric", month: "short" }) + ", " + d.toLocaleTimeString(loc, { hour: "numeric", minute: "2-digit" });
  };
  const modeName = m => t(m === "exam" ? "exam" : "instant");

  // Finished attempts for the home cards: this browser's copies, plus the database rows
  // (other devices) once they have loaded. Deduplicated by id, newest first.
  function homeAttempts() {
    const local = Store.localAttempts(who());
    const remote = (S.remote && S.remote.userId === who().userId) ? S.remote.list : [];
    const ids = new Set(local.map(a => a.id));
    return local.concat(remote.filter(a => !ids.has(a.id)))
      .filter(a => examOf(a) === S.examId)
      .sort((x, y) => String(y.created_at).localeCompare(String(x.created_at)));
  }

  // Mini past-performance bar: count, average, last score and the last 10 results as tiny bars.
  function perfBar(attempts) {
    const done = attempts.filter(a => a.total > 0);
    if (!done.length) return `<div class="perf empty muted small">📊 ${esc(t("noTests"))}</div>`;
    const pct = a => Math.round(100 * a.score / a.total);
    const avg = Math.round(done.reduce((n, a) => n + pct(a), 0) / done.length);
    const recent = done.slice(0, 10).reverse();   // oldest → newest
    const bars = recent.map(a => {
      const v = pct(a);
      const label = `${v}% · ${modeName(a.mode)} · ${fmtWhen(a.created_at)}`;
      return `<i class="${v >= PASS ? "ok" : "low"}" style="height:${Math.max(8, v)}%" title="${esc(label)}"></i>`;
    }).join("");
    return `<a class="perf" href="#history" aria-label="${esc(t("history"))}">
      <div class="perf-text">
        <span class="perf-label">${esc(t("progress"))}</span>
        <span class="perf-stats"><b class="${avg >= PASS ? "ok" : "low"}">${esc(t("avg"))} ${avg}%</b> · ${esc(t("last"))} ${pct(done[0])}% · ${done.length} ${esc(t("testsN"))}</span>
      </div>
      <div class="perf-bars" style="--pass:${PASS}%">${bars}</div>
    </a>`;
  }

  // Recommended sets: a set_flags row in the database wins; sets without a row use
  // "recommended": true in index.json. Recommended sets come first (by sort_order, then file order).
  const examFlags = () => (S.flags && S.flags[S.examId]) || null;
  function isRecommended(s) {
    const f = examFlags() && examFlags()[s.id];
    return f ? f.recommended : Boolean(s.recommended);
  }
  function orderedSets() {
    const order = s => { const f = examFlags() && examFlags()[s.id]; return f && f.sort_order != null ? f.sort_order : 1e6; };
    return S.index.sets.map((s, i) => ({ s, i, rec: isRecommended(s) }))
      .sort((x, y) => (y.rec - x.rec) || (x.rec ? order(x.s) - order(y.s) : 0) || (x.i - y.i))
      .map(x => x.s);
  }

  // "120 questions · 60 minutes · like the real paper" from the exam's mock pattern.
  function mockDesc() {
    const m = mockPattern();
    const note = S.exam.mock && L(S.exam.mock.note);
    return fill(t("mockDesc"), { n: m.total, m: m.minutes }) + (note ? " · " + note : "");
  }
  // Days left until examDate (local calendar days); null when there is no date or it has passed.
  function daysToExam() {
    const d = S.exam && S.exam.examDate && new Date(S.exam.examDate + "T00:00:00");
    if (!d || isNaN(d)) return null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const n = Math.round((d - today) / 86400000);
    return n >= 0 ? n : null;
  }
  // Top of home: the current exam, a countdown and the "Change exam" button.
  function examBar() {
    const n = daysToExam();
    const count = n === null ? "" : n === 0 ? t("examToday") : n === 1 ? t("dayLeft") : fill(t("daysLeft"), { n });
    return `<div class="exam-bar">
      <div class="exam-info"><div class="exam-name">📚 ${esc(L(S.exam.name))}</div>
        ${count ? `<div class="exam-count">⏳ ${esc(count)}</div>` : ""}</div>
      <button class="btn secondary exam-change" id="changeExam" type="button">${esc(t("changeExam"))}</button>
    </div>`;
  }
  // Exam list (a sheet over home). Every exam in data/exams.json; ones with "live": false show as coming soon.
  async function openExamPicker(fromRoute) {
    await loadExams();
    if (fromRoute) { history.replaceState(null, "", "#home"); await finalizeCompletedRuns(); renderHome(); }
    const list = (S.exams.exams || []).filter(e => e && e.id);
    modal.classList.remove("hidden");
    modal.innerHTML = `<div class="sheet">
      <div class="sheet-head"><b>${esc(t("chooseExam"))}</b><button class="close" aria-label="${esc(t("close"))}">×</button></div>
      <div class="muted small" style="margin-bottom:10px">${esc(t("chooseHelp"))}</div>
      <div class="exam-list">${list.map(e => {
        const cur = e.id === S.examId, live = e.live !== false;
        return `<button type="button" class="exam-opt${cur ? " cur" : ""}" data-exam="${esc(e.id)}" ${live ? "" : "disabled"}>
          <span class="eo-text"><b>${esc(L(e.name) || e.id)}</b>${L(e.description) ? `<span class="muted small">${esc(L(e.description))}</span>` : ""}</span>
          <span class="eo-tag">${cur ? `✓ ${esc(t("current"))}` : live ? "›" : esc(t("comingSoon"))}</span>
        </button>`;
      }).join("")}</div></div>`;
    modal.querySelector(".close").onclick = closeModal;
    modal.querySelectorAll("[data-exam]").forEach(b => b.onclick = async () => {
      const id = b.dataset.exam;
      closeModal();
      if (id === S.examId) return;
      await chooseExam(id);
      go("#home");
    });
  }
  // Switch exam and remember it on this device and on the account (so another phone opens the same exam).
  async function chooseExam(id) {
    await useExam(id);
    S.remote = null;
    if (S.user && Store.auth.setExam) Store.auth.setExam(id).catch(e => console.warn(e));
  }

  function renderHome(fromDB) {
    const attempts = homeAttempts();
    const setsHtml = orderedSets().map(s => {
      const pct = a => Math.round(100 * a.score / a.total);
      const modeRows = MODES.map(mode => {
        const mine = attempts.filter(a => a.set_id === s.id && a.total > 0 && (a.mode === "exam" ? "exam" : "instant") === mode);
        const last = mine[0] || null;
        const best = mine.length ? Math.max(...mine.map(pct)) : null;
        let run = Store.local.get(runKey(s.id, mode), null);
        if (run && (run.saved || run.mode !== mode || !Object.keys(run.answers || {}).length)) run = null;
        const runN = run ? Object.keys(run.answers || {}).length : 0;
        const parts = [];
        if (last) parts.push(`<b class="${pct(last) >= PASS ? "ok" : "low"}">${last.score}/${last.total} · ${pct(last)}%</b> · ${esc(fmtWhen(last.created_at))}${mine.length > 1 ? ` · ${esc(t("best"))} ${best}%` : ""}`);
        if (run) parts.push(`<b class="wip">${esc(t("inProgress"))} ${runN}/${run.total || s.count}</b>`);
        if (!parts.length) parts.push(esc(t("notTried")));
        const icon = mode === "exam" ? "📝" : "⚡";
        return `<div class="mode-row">
          <div class="mode-info"><div class="mode-name">${icon} ${esc(modeName(mode))}</div><div class="mode-status">${parts.join(" · ")}</div></div>
          <div class="mode-btns">
            ${run ? `<button class="btn icon" data-restart="${s.id}" data-m="${mode}" title="${esc(t("restart"))}" aria-label="${esc(t("restart"))}">↺</button>
              <button class="btn primary" data-resume="${s.id}" data-m="${mode}">${esc(t("resume"))}</button>`
              : `<button class="btn" data-start="${s.id}" data-m="${mode}">${esc(last ? t("again") : t("start"))}</button>`}
          </div>
        </div>`;
      }).join("");
      const rec = isRecommended(s);
      return `<div class="card set-card${rec ? " rec" : ""}">
        <div class="set-head"><span class="set-title">${esc(L(s.title))}</span>${rec ? `<span class="rec-tag">⭐ ${esc(t("recommended"))}</span>` : ""}<span class="set-desc">${esc(L(s.description))}</span></div>
        ${modeRows}
      </div>`;
    }).join("");

    // Full mock test, daily weak-area quiz and revision notes, above the sets.
    const pctOf = a => Math.round(100 * a.score / a.total);
    const toolRow = (id, icon, name, desc, extra) => {
      const v = vt(id), mode = v.mode;
      const mine = attempts.filter(a => a.set_id === id && a.total > 0);
      const last = mine[0] || null;
      let run = Store.local.get(runKey(id, mode), null);
      if (run && (run.saved || !Object.keys(run.answers || {}).length)) run = null;
      const parts = [];
      if (extra && extra.today) parts.push(`<b class="ok">✓ ${esc(t("doneToday"))}</b>`);
      if (last) parts.push(`<b class="${pctOf(last) >= PASS ? "ok" : "low"}">${last.score}/${last.total} · ${pctOf(last)}%</b> · ${esc(fmtWhen(last.created_at))}`);
      if (run) parts.push(`<b class="wip">${esc(t("inProgress"))} ${Object.keys(run.answers).length}/${run.total}</b>${run.limit ? ` · ⏱ ${fmtTime(run.limit - run.elapsed)} ${esc(t("left"))}` : ""}`);
      if (!parts.length) parts.push(esc(desc));
      const off = extra && extra.disabled;
      return `<div class="mode-row">
        <div class="mode-info"><div class="mode-name">${icon} ${esc(name)}</div><div class="mode-status">${parts.join(" · ")}</div></div>
        <div class="mode-btns">
          ${run ? `<button class="btn icon" data-restart="${id}" data-m="${mode}" title="${esc(t("restart"))}" aria-label="${esc(t("restart"))}">↺</button>
            <button class="btn primary" data-resume="${id}" data-m="${mode}">${esc(t("resume"))}</button>`
            : `<button class="btn" data-start="${id}" data-m="${mode}" ${off ? "disabled" : ""}>${esc(last ? t("again") : t("start"))}</button>`}
        </div>
      </div>`;
    };
    const toolsHtml = `<div class="sets-head"><h2>${esc(t("tools"))}</h2></div>
      <div class="card set-card tools-card">
        ${toolRow("mock", "⏱️", t("mockTitle"), mockDesc())}
        ${wsHomeRow()}
        <div class="mode-row">
          <div class="mode-info"><div class="mode-name">📘 ${esc(t("notes"))}</div><div class="mode-status">${esc(t("notesDesc"))}</div></div>
          <div class="mode-btns"><a class="btn secondary" href="#notes">${esc(t("open"))}</a></div>
        </div>
      </div>`;

    app.innerHTML = `
      ${examBar()}
      ${forYouCard()}
      ${S.user ? "" : `<div class="home-top">
          <div class="field"><input id="nameInput" value="${esc(S.student)}" placeholder="${esc(t("name"))}" aria-label="${esc(t("name"))}"><button class="btn secondary" id="saveName">${esc(t("save"))}</button></div>
      </div>`}
      ${perfBar(attempts)}
      ${toolsHtml}
      ${bankCard()}
      <div class="sets-head"><h2>${esc(t("sets"))}</h2><span class="muted small">${esc(t("modesHelp"))}</span></div>
      ${setsHtml}
      ${S.user ? "" : `<div style="margin-top:18px"><a class="btn ghost block" href="#history">${esc(t("history"))}</a></div>`}
      ${Store.hasDB() ? "" : `<div class="notice">${esc(t("dbOff"))}</div>`}
    `;
    const saveName = app.querySelector("#saveName");
    if (saveName) saveName.onclick = () => {
      const v = app.querySelector("#nameInput").value.trim(); if (!v) return;
      S.student = v; Store.local.set("ctet_student", v); paintBrand(); renderHome();
    };
    app.querySelectorAll("[data-start]").forEach(b => b.onclick = () => startSet(b.dataset.start, b.dataset.m));
    app.querySelectorAll("[data-restart]").forEach(b => b.onclick = async () => {
      if (await askConfirm(t("confirmRestart"))) startSet(b.dataset.restart, b.dataset.m);
    });
    app.querySelectorAll("[data-resume]").forEach(b => b.onclick = () => {
      setMode(b.dataset.m);
      const run = Store.local.get(runKey(b.dataset.resume, S.mode), null);
      go(`#quiz-${b.dataset.resume}-${run ? run.pos || 0 : 0}`);
    });
    const ce = app.querySelector("#changeExam"); if (ce) ce.onclick = () => openExamPicker(false);

    // Recommended flags can change in the database at any time: fetch them, redraw if they changed.
    if (!fromDB && Store.hasDB() && Store.setFlags) {
      Store.setFlags().then(f => {
        if (!f || JSON.stringify(f) === JSON.stringify(S.flags)) return;
        S.flags = f;
        const h = location.hash.replace(/^#\/?/, "");
        if ((h === "" || h === "home") && document.querySelector(".set-card")) renderHome(true);
      });
    }

    // Results and answers saved from other devices live only in the database: load them, then redraw.
    if (!fromDB) refreshRemote(() => {
      const h = location.hash.replace(/^#\/?/, "");
      if ((h === "" || h === "home") && document.querySelector(".set-card")) renderHome(true);
    });
  }

  // Home: the worksheets row (chapters done so far; the total needs notes.json, which home doesn't load).
  function wsHomeRow() {
    const p = wsLoad(), done = Object.keys(p.ch).filter(k => p.ch[k] && p.ch[k].done).length;
    return `<div class="mode-row">
      <div class="mode-info"><div class="mode-name">📝 ${esc(t("wsTitle"))}</div>
        <div class="mode-status">${done ? `<b class="ok">${esc(fill(t("wsDoneSome"), { n: done }))}</b>` : esc(t("wsDesc"))}</div></div>
      <div class="mode-btns"><a class="btn${p.last ? " primary" : ""}" href="#worksheet">${esc(p.last ? t("wsContinue") : t("start"))}</a></div>
    </div>`;
  }

  // Home: subject-wise practice from the past-paper banks, one row per subject with its progress.
  function bankCard() {
    const subs = ((S.banks && S.banks.subjects) || []).filter(b => sectionOn(b.section) && b.items.length);
    if (!subs.length) return "";
    const last = latestByQ();
    const sits = S.banks.sittings || [];
    const rows = subs.map(b => {
      const id = "bank_" + b.section, st = bankStats(b, last), run = openRun(id);
      const pct = st.done ? Math.round(100 * st.right / st.done) : 0;
      const parts = [];
      if (st.done) parts.push(`<b class="${pct >= PASS ? "ok" : "low"}">${esc(fill(t("bankRight"), { p: pct }))}</b> · ${esc(fill(t("bankDone"), { a: st.done, b: st.total }))}`);
      else parts.push(esc(fill(t("bankNew"), { n: st.total })));
      if (run) parts.push(`<b class="wip">${esc(t("inProgress"))} ${Object.keys(run.answers).length}/${run.total}</b>`);
      return `<div class="mode-row">
        <div class="mode-info"><div class="mode-name">${esc(secName(b.section))}</div><div class="mode-status">${parts.join(" · ")}</div>
          <div class="bank-track"><i style="width:${st.total ? Math.round(100 * st.done / st.total) : 0}%"></i></div></div>
        <div class="mode-btns">
          ${run ? `<button class="btn icon" data-restart="${id}" data-m="instant" title="${esc(t("restart"))}" aria-label="${esc(t("restart"))}">↺</button>
            <button class="btn primary" data-resume="${id}" data-m="instant">${esc(t("resume"))}</button>`
            : `<button class="btn" data-start="${id}" data-m="instant">${esc(fill(t("bankBtn"), { n: Math.min(BANK_COUNT, st.total) }))}</button>`}
        </div>
      </div>`;
    }).join("");
    return `<div class="sets-head"><h2>📚 ${esc(t("bankTitle"))}</h2>
        <span class="muted small">${esc(fill(t("bankHelp"), { n: sits.length, list: sits.map(x => L(x.name)).join(", "), c: BANK_COUNT }))}</span></div>
      <div class="card set-card tools-card bank-card">${rows}</div>`;
  }

  // Load this account's attempts and answer events from the database, then call redraw (once per page view).
  function refreshRemote(redraw) {
    if (!Store.hasDB() || !S.user) return;
    const userId = S.user.id, examId = S.examId;
    Promise.all([Store.listAttempts(who()), Store.listAnswerEvents(examId)]).then(([r, ev]) => {
      if (!S.user || S.user.id !== userId || S.examId !== examId) return;
      if (r.source === "db") S.remote = { userId, list: r.list };
      if (ev) S.remoteEvents = { key: userId + "|" + examId, list: ev };
      redraw();
    }).catch(e => console.warn(e));
  }

  // A generated test's unfinished run (smart practice, smart paper, drill), or null.
  function openRun(id) {
    const run = Store.local.get(runKey(id, vt(id).mode), null);
    return run && !run.saved && Object.keys(run.answers || {}).length ? run : null;
  }
  // Home, top: the personalised practice card (the main thing to do on the site).
  function forYouCard() {
    const M = mastery();
    const ids = bankConcepts();
    const counts = { weak: 0, improving: 0, strong: 0, new: 0 };
    ids.forEach(c => counts[levelOf(M[c])]++);
    const focus = focusConcepts(M);
    const smartRun = openRun("smart"), paperRun = openRun("paper");
    const plan = paperPlan();
    const seg = ["weak", "improving", "strong", "new"].filter(k => counts[k])
      .map(k => `<i class="s-${k}" style="flex:${counts[k]}"></i>`).join("");
    return `<div class="card foryou">
      <div class="fy-lbl">${esc(t("forYou"))}</div>
      <h3>🎯 ${esc(t("smartTitle"))}</h3>
      <div class="fy-focus">${focus.length
        ? `${esc(t("focusLbl"))} ${focus.map(c => `<b>${esc(L(S.concepts[c].name))}</b>`).join(" ")} <b>${esc(t("plusStrong"))}</b>`
        : esc(t("coldStart"))}</div>
      ${smartRun
        ? `<div class="fy-row"><button class="btn fy-main" data-resume="smart" data-m="instant">${esc(fill(t("resumeN"), { a: Object.keys(smartRun.answers).length, b: smartRun.total }))}</button>
           <button class="btn fy-icon" data-restart="smart" data-m="instant" title="${esc(t("restart"))}" aria-label="${esc(t("restart"))}">↺</button></div>`
        : `<button class="btn fy-main block" data-start="smart" data-m="instant">${esc(fill(t("smartBtn"), { n: SMART_COUNT }))}</button>`}
      ${paperRun
        ? `<div class="fy-row"><button class="btn fy-alt" data-resume="paper" data-m="exam">⏱️ ${esc(t("paperTitle"))} · ${esc(fill(t("resumeN"), { a: Object.keys(paperRun.answers).length, b: paperRun.total }))}</button>
           <button class="btn fy-icon alt" data-restart="paper" data-m="exam" title="${esc(t("restart"))}" aria-label="${esc(t("restart"))}">↺</button></div>`
        : `<button class="btn fy-alt block" data-start="paper" data-m="exam">⏱️ ${esc(fill(t("paperBtn"), { n: plan.total, m: plan.minutes }))}</button>`}
      <a class="fy-mastery" href="#concepts">
        <span class="fy-seg">${seg}</span>
        <span class="fy-mini"><span>${counts.weak} ${esc(t("lvl_weak"))} · ${counts.improving} ${esc(t("lvl_improving"))} · ${counts.strong} ${esc(t("lvl_strong"))} · ${counts.new} ${esc(t("lvl_new"))}</span><b>${esc(t("myConcepts"))} ›</b></span>
      </a>
    </div>`;
  }

  // opts.concept: the concept of a concept drill.
  async function startSet(id, mode, opts) {
    if (id === "weak") id = "smart";   // the old daily weak-area quiz is now Smart practice
    opts = opts || {};
    const v = vt(id);
    if (v) mode = v.mode;
    if (mode) setMode(mode);
    let set, extra = {};
    if (v) {
      let pick;
      if (id === "mock") pick = { qids: await pickMock(), minutes: mockPattern().minutes };
      else if (id === "paper") pick = await pickPaper();
      else if (v.bank) pick = await pickBank(v.bank);
      else if (id === "drill") pick = await pickAdaptive(DRILL_COUNT, { concept: opts.concept });
      else pick = await pickAdaptive(SMART_COUNT);
      if (!pick.qids.length) return go("#home");
      extra = { qids: pick.qids, reasons: pick.reasons || null, concept: opts.concept || null, limit: v.mode === "exam" ? pick.minutes * 60 : 0 };
      set = { questions: pick.qids };
    } else set = await loadSet(id);
    const run = { id: uid(), set_id: id, mode: S.mode, started: Date.now(), elapsed: 0, answers: {}, pos: 0, total: set.questions.length, ...extra };
    Store.local.set(runKey(id, S.mode), run);
    go(`#quiz-${id}-0`);
  }

  // ---------- QUIZ ----------
  function stopTimer() { if (S.timer) { clearInterval(S.timer); S.timer = null; } }

  async function renderQuiz(setId, pos) {
    stopTimer();
    if (vt(setId)) setMode(vt(setId).mode);
    let run = Store.local.get(runKey(setId, S.mode), null);
    if (!run) { await startSet(setId, S.mode); return; }
    const set = await loadSet(setId);
    // Timed test (full mock): the clock counts down and the test is submitted when it reaches 0.
    const limit = run.limit || 0;
    if (limit && !run.saved && run.elapsed >= limit) return finishRun(set, run, true);
    const key = runKey(setId, run.mode);
    S.run = run;
    const qs = set.questions;
    if (!qs.length) { Store.local.remove(key); return go("#home"); }   // generated test whose questions are gone
    pos = Math.min(Math.max(0, pos || 0), qs.length - 1);
    run.pos = pos; Store.local.set(key, run);
    const q = qs[pos];
    const ans = run.answers[q.id];
    const instant = run.mode === "instant";
    const locked = instant && ans !== undefined;
    const answered = Object.keys(run.answers).length;
    const opts = L(q.options);

    const optHtml = opts.map((o, i) => {
      let cls = "opt";
      if (locked) {
        if (i === q.answer) cls += " correct";
        else if (ans && i === ans.choice) cls += " wrong";
        else cls += " dim";
      } else if (ans && ans.choice === i) cls += " selected";
      return `<button class="${cls}" data-i="${i}" ${locked ? "disabled" : ""}><span class="k">${i + 1}</span><span>${esc(o)}</span></button>`;
    }).join("");

    const palette = qs.map((qq, i) => {
      const a = run.answers[qq.id];
      let cls = "";
      if (a) cls = instant ? (a.correct ? "right" : "wrongp") : "done";
      if (i === pos) cls += " cur";
      return `<button class="${cls}" data-jump="${i}">${i + 1}</button>`;
    }).join("");

    const last = pos === qs.length - 1;
    const clockText = () => limit ? fmtTime(limit - run.elapsed) + " " + t("left") : fmtTime(run.elapsed);
    const long = qs.length > 40;   // full mock: fold the palette away and offer Submit from any question
    app.innerHTML = `
      <div class="quiz-head">
        <div class="quiz-meta"><span>${esc(L(set.title))}${bankOf(setId) ? "" : " · " + esc(secName(q.section))}</span><span>⏱ <span id="clock"${limit && limit - run.elapsed < 300 ? ' class="low"' : ""}>${esc(clockText())}</span></span></div>
        <div class="progress"><div style="width:${Math.round(100 * answered / qs.length)}%"></div></div>
      </div>
      <div class="muted small">${esc(t("q"))} ${pos + 1} ${esc(t("of"))} ${qs.length}${paperOf(q.id) ? ` · <span class="pill">📄 ${esc(fill(t("fromPaper"), { d: paperOf(q.id) }))}</span>` : ""}</div>
      ${instant && run.reasons && run.reasons[q.id] ? `<div class="why">${esc(fill(t("why_" + run.reasons[q.id][0]), { c: S.concepts[q.concept] ? L(S.concepts[q.concept].name) : q.concept, p: run.reasons[q.id][1] }))}</div>` : ""}
      <div class="qtext">${esc(L(q.q))}</div>
      <div class="options">${optHtml}</div>
      <div id="fb"></div>
      ${long ? `<details class="palette-fold"><summary>${esc(t("allQs"))} · ${answered}/${qs.length} ${esc(t("answeredN"))}</summary><div class="palette">${palette}</div></details>
        ${last ? "" : `<button class="btn ghost block" id="submitAny">${esc(t("submit"))}</button>`}`
        : `<div class="palette">${palette}</div>`}
      <div class="navbar"><div class="inner">
        <button class="btn ghost" id="prevBtn" ${pos === 0 ? "disabled" : ""}>‹ ${esc(t("prev"))}</button>
        ${last ? `<button class="btn" id="finishBtn">${esc(instant ? t("finish") : t("submit"))}</button>`
               : `<button class="btn" id="nextBtn">${esc(t("next"))} ›</button>`}
      </div></div>
    `;
    if (locked) showFeedback(q, ans, answered === qs.length, () => finishRun(set, run));

    // timer
    let tick = Date.now();
    if (!run.saved) S.timer = setInterval(() => {
      const now = Date.now(); run.elapsed += (now - tick) / 1000; tick = now;
      const el = document.getElementById("clock");
      if (el) { el.textContent = clockText(); if (limit) el.classList.toggle("low", limit - run.elapsed < 300); }
      Store.local.set(key, run);
      if (limit && run.elapsed >= limit) { stopTimer(); finishRun(set, run, true); }
    }, 1000);

    app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      const i = parseInt(b.dataset.i, 10);
      if (instant && run.answers[q.id] !== undefined) return;
      run.answers[q.id] = { choice: i, correct: i === q.answer };
      // Instant mode: the answer is final, so it counts towards the concept score straight away.
      if (instant) { run.answers[q.id].d = logWithDelta(q, i === q.answer, run); run.answers[q.id].logged = true; }
      run.updated = Date.now();
      Store.local.set(key, run);
      // Instant mode: save the result as soon as every question is answered, so it counts
      // even if Finish is never tapped. The run stays so the last feedback can still be read.
      if (instant && !run.saved && qs.every(qq => run.answers[qq.id] !== undefined)) {
        run.saved = run.id;
        Store.local.set(key, run);
        saveRun(set, run).catch(e => console.warn(e));
      }
      renderQuiz(setId, pos);
      if (instant) setTimeout(() => { const f = document.getElementById("fb"); if (f) f.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 50);
    });
    app.querySelectorAll("[data-jump]").forEach(b => b.onclick = () => go(`#quiz-${setId}-${b.dataset.jump}`));
    const prev = document.getElementById("prevBtn"); if (prev) prev.onclick = () => go(`#quiz-${setId}-${pos - 1}`);
    const next = document.getElementById("nextBtn"); if (next) next.onclick = () => go(`#quiz-${setId}-${pos + 1}`);
    const fin = document.getElementById("finishBtn"); if (fin) fin.onclick = () => finishRun(set, run);
    const any = document.getElementById("submitAny"); if (any) any.onclick = () => finishRun(set, run);
  }

  function showFeedback(q, ans, allDone, onDone) {
    const box = document.getElementById("fb");
    const c = S.concepts[q.concept];
    const opts = L(q.options);
    box.innerHTML = `
      <div class="feedback ${ans.correct ? "ok" : "bad"}">
        <div class="verdict">${ans.correct ? "✅ " + esc(t("correct")) : "❌ " + esc(t("wrong"))}</div>
        ${deltaChip(q.concept, ans.d)}
        ${ans.correct ? "" : `<div><span class="label">${esc(t("yourAns"))}:</span> (${ans.choice + 1}) ${esc(opts[ans.choice])}</div>
          <div><span class="label">${esc(t("correctAns"))}:</span> (${q.answer + 1}) ${esc(opts[q.answer])}</div>`}
        ${L(q.explain) ? `<div style="margin-top:6px"><span class="label">${esc(t("why"))}:</span> ${esc(L(q.explain))}</div>` : ""}
        ${c ? `<details class="concept" ${ans.correct ? "" : "open"}><summary>📘 ${esc(t("concept"))}: ${esc(L(c.name))}</summary><p>${esc(L(c.note))}</p></details>` : ""}
        <div style="margin-top:10px"><button class="btn secondary block" id="simBtn">🔁 ${esc(t("practiceSimilar"))}</button></div>
        ${allDone ? `<div style="margin-top:10px"><button class="btn block" id="doneBtn">🏁 ${esc(t("seeResult"))}</button></div>` : ""}
      </div>`;
    document.getElementById("simBtn").onclick = () => openPractice(q.concept, [q.id]);
    if (allDone) document.getElementById("doneBtn").onclick = onDone;
  }

  // timeUp: the timed test ran out, so submit without asking.
  async function finishRun(set, run, timeUp) {
    if (run.saved) { stopTimer(); Store.local.remove(runKey(set.id, run.mode)); return go("#result-" + run.saved); }
    const qs = set.questions;
    const unanswered = qs.filter(q => run.answers[q.id] === undefined).length;
    if (!timeUp && unanswered && !(await askConfirm(t("confirmSubmit") + ` (${unanswered} ${t("unanswered")})`))) return;
    stopTimer();
    if (timeUp) { closeModal(); run.elapsed = Math.min(run.elapsed, run.limit || run.elapsed); Store.local.set("ctet_timeup", run.id); }
    const attempt = await saveRun(set, run);
    Store.local.remove(runKey(set.id, run.mode));
    go("#result-" + attempt.id);
  }

  // Turn a run into a finished attempt and save it (locally first, then the database).
  async function saveRun(set, run) {
    const qs = set.questions;
    const answers = qs.map(q => {
      const a = run.answers[q.id];
      return { qid: q.id, choice: a ? a.choice : null, correct: Boolean(a && a.correct), concept: q.concept, section: q.section };
    });
    const concept_stats = {}, section_stats = {};
    answers.forEach(a => {
      concept_stats[a.concept] = concept_stats[a.concept] || { right: 0, total: 0 };
      section_stats[a.section] = section_stats[a.section] || { right: 0, total: 0 };
      concept_stats[a.concept].total++; section_stats[a.section].total++;
      if (a.correct) { concept_stats[a.concept].right++; section_stats[a.section].right++; }
    });
    const attempt = {
      id: run.id, exam_id: S.examId, user_id: S.user ? S.user.id : null, student: S.student, set_id: set.id, set_title: set.title.en || set.id, mode: run.mode,
      score: answers.filter(a => a.correct).length, total: qs.length, duration_sec: Math.round(run.elapsed),
      created_at: new Date(run.updated || Date.now()).toISOString(), answers, concept_stats, section_stats
    };
    // Exam-mode answers can change until Submit, so they count towards concept scores now.
    qs.forEach(q => { const x = run.answers[q.id]; if (x && !x.logged) { logAnswer(q, x.correct, run, attempt.created_at); x.logged = true; } });
    const res = await Store.saveAttempt(attempt);
    Store.local.set("ctet_last_save", res.saved);
    return attempt;
  }

  // Tests where every question was answered but Finish was never tapped (e.g. instant mode
  // before auto-save existed) are saved as finished. Runs already saved are cleared away.
  async function finalizeCompletedRuns() {
    Object.keys(VIRTUAL).concat(bankIds()).forEach(id => {
      const k = runKey(id, vt(id).mode), r = Store.local.get(k, null);
      if (r && r.saved) Store.local.remove(k);
    });
    for (const s of S.index.sets) for (const mode of MODES) {
      const key = runKey(s.id, mode);
      const run = Store.local.get(key, null);
      if (!run) continue;
      if (run.saved) { Store.local.remove(key); continue; }
      if (run.mode === "exam" && mode !== "exam") {   // exam run saved before modes had their own key
        if (!Store.local.get(runKey(s.id, "exam"), null)) Store.local.set(runKey(s.id, "exam"), run);
        Store.local.remove(key); continue;
      }
      if (run.mode === "exam") continue;              // exam mode is only finished by Submit
      if (Object.keys(run.answers || {}).length < (run.total || s.count)) continue;
      try {
        const set = await loadSet(s.id);
        if (set.questions.some(q => run.answers[q.id] === undefined)) continue;
        await saveRun(set, run);
        Store.local.remove(key);
      } catch (e) { console.warn(e); }
    }
  }

  // In-page confirm dialog (browser confirm() is blocked in some embedded viewers)
  function askConfirm(msg) {
    return new Promise(resolve => {
      modal.classList.remove("hidden");
      modal.innerHTML = `<div class="sheet"><p style="font-size:17px;margin:4px 0 16px">${esc(msg)}</p>
        <div class="btn-row"><button class="btn ghost" data-no>${esc(t("prev"))}</button><button class="btn" data-yes>${esc(t("submit"))}</button></div></div>`;
      modal.querySelector("[data-yes]").onclick = () => { closeModal(); resolve(true); };
      modal.querySelector("[data-no]").onclick = () => { closeModal(); resolve(false); };
    });
  }

  // ---------- RESULT ----------
  async function findAttempt(id) {
    let a = Store.attempts().find(x => x.id === id);
    if (!a) { const r = await Store.listAttempts(who()); a = r.list.find(x => x.id === id); }
    return a;
  }

  function barHtml(label, right, total) {
    const pct = total ? Math.round(100 * right / total) : 0;
    const color = pct >= 80 ? "var(--green)" : pct >= PASS ? "var(--blue-2)" : "var(--red)";
    return `<div class="bar"><div class="lbl"><span>${esc(label)}</span><span>${right}/${total} · ${pct}%</span></div>
      <div class="track"><div class="fill" style="width:${pct}%;background:${color}"></div></div></div>`;
  }

  // Marks under the exam's marking scheme (e.g. +2 right, -0.5 wrong, 0 skipped). null when it is 1 per right answer.
  function marksOf(a) {
    const mk = (S.exam && S.exam.marking) || {};
    const c = Number(mk.correct) || 1, w = Math.abs(Number(mk.wrong) || 0);
    if (c === 1 && !w) return null;
    const wrong = (a.answers || []).filter(r => r.choice !== null && r.choice !== undefined && !r.correct).length;
    return { got: Math.round((a.score * c - wrong * w) * 100) / 100, max: a.total * c, w };
  }

  // Result of a subject-bank test: the subject's score so far over its whole past-paper bank.
  function bankResult(a) {
    const v = vt(a.set_id);
    if (!v || !v.bank) return "";
    const st = bankStats(v.bank, latestByQ());
    if (!st.done) return "";
    return `<h2>${esc(fill(t("bankScore"), { s: secName(v.bank.section) }))}</h2>
      <div class="card">${barHtml(fill(t("bankDone"), { a: st.done, b: st.total }), st.right, st.done)}
        <div class="muted small">${esc(t("bankScoreHelp"))}</div>
        ${st.done < st.total || st.right < st.total ? `<button class="btn" id="bankNext" style="margin-top:10px">📚 ${esc(fill(t("bankNext"), { n: BANK_COUNT }))}</button>` : ""}</div>`;
  }

  async function renderResult(id) {
    const a = await findAttempt(id);
    if (!a) return renderHome();
    // A result from another exam (e.g. an old link): show it with that exam's sets and sections.
    if (examOf(a) !== S.examId && liveExams().some(e => e.id === examOf(a))) { await chooseExam(examOf(a)); await loadBase(); }
    const set = vt(a.set_id) ? await buildVirtual(a.set_id, a.answers.map(x => x.qid), a.set_id === "drill" && a.answers[0] ? a.answers[0].concept : null) : await loadSet(a.set_id);
    // Concept scores without this test and with it, for "Concepts that moved".
    const evAll = answerEvents();
    const mBefore = masteryFrom(evAll.filter(e => e.run_id !== a.id)), mAfter = masteryFrom(evAll);
    const movedList = Object.keys(a.concept_stats || {}).filter(c => S.concepts[c])
      .map(c => [c, scoreOf(mBefore[c]), scoreOf(mAfter[c])])
      .sort((x, y) => Math.abs(y[2] - y[1]) - Math.abs(x[2] - x[1])).slice(0, 8);
    const nextFocus = focusConcepts(mAfter);
    const byId = Object.fromEntries(set.questions.map(q => [q.id, q]));
    const pct = Math.round(100 * a.score / a.total);
    const fb = pct >= 80 ? t("fbGreat") : pct >= PASS ? t("fbPass") : pct >= PASS - 15 ? t("fbNear") : t("fbLow");
    const secs = Object.entries(a.section_stats || {});
    const ranked = secs.slice().sort((x, y) => (x[1].right / x[1].total) - (y[1].right / y[1].total));
    const weak = Object.entries(a.concept_stats || {}).filter(([, v]) => v.right < v.total)
      .sort((x, y) => (x[1].right / x[1].total) - (y[1].right / y[1].total));
    const lastSave = Store.local.get("ctet_last_save", null);
    const timedOut = Store.local.get("ctet_timeup", null) === a.id;
    const mk = marksOf(a);

    const review = a.answers.map((r, i) => {
      const q = byId[r.qid]; if (!q) return "";
      const opts = L(q.options);
      const cls = r.choice === null ? "skip" : r.correct ? "ok" : "bad";
      return `<div class="review-item ${cls}">
        <div class="small muted">${i + 1}. ${esc(secName(q.section))}</div>
        <div style="font-weight:600;white-space:pre-line">${esc(L(q.q))}</div>
        <div class="small">${r.choice === null ? `<span class="pill amber">${esc(t("skipped"))}</span>` :
          `${esc(t("yourAns"))}: (${r.choice + 1}) ${esc(opts[r.choice])} ${r.correct ? "✅" : "❌"}`}</div>
        ${r.correct ? "" : `<div class="small"><b>${esc(t("correctAns"))}:</b> (${q.answer + 1}) ${esc(opts[q.answer])}</div>`}
        ${L(q.explain) ? `<div class="small muted">${esc(L(q.explain))}</div>` : ""}
      </div>`;
    }).join("");

    app.innerHTML = `
      <h1>${esc(t("result"))} · ${esc(L(set.title))}</h1>
      ${timedOut ? `<div class="notice">⏱ ${esc(t("timeUp"))}</div>` : ""}
      <div class="card score">
        <div class="big">${a.score}/${a.total}</div>
        <div class="pct">${pct}% · ${esc(t("dur"))} ${Math.max(1, Math.round(a.duration_sec / 60))} ${esc(t("min"))}</div>
        ${mk ? `<div class="pct">${esc(t("marks"))}: <b>${mk.got}/${mk.max}</b>${mk.w ? ` · ${esc(fill(t("negInfo"), { w: mk.w }))}` : ""}</div>` : ""}
        <div style="margin-top:8px"><span class="pill ${pct >= PASS ? "green" : "red"}">${esc(fill(pct >= PASS ? t("passMsg") : t("failMsg"), { exam: examShort() }))} (${PASS}%)</span></div>
      </div>
      <div class="card"><b>${esc(t("feedback"))}</b><p style="margin:6px 0 0">${esc(fb)}</p>
        ${ranked.length > 1 ? `<p class="small" style="margin:8px 0 0">📉 ${esc(t("fbWeakest"))}: <b>${esc(secName(ranked[0][0]))}</b> · 📈 ${esc(t("fbStrongest"))}: <b>${esc(secName(ranked[ranked.length - 1][0]))}</b></p>` : ""}
      </div>
      ${bankResult(a)}
      <h2>${esc(t("moved"))}</h2>
      <div class="card moved">${movedList.length ? movedList.map(([c, b, n]) => `<div class="list-row"><span>${esc(L(S.concepts[c].name))}</span>
        <span class="pill ${n > b ? "green" : n < b ? "red" : ""}">${b} → ${n} ${n > b ? "▲" : n < b ? "▼" : ""}</span></div>`).join("") : esc(t("noMoved"))}</div>
      <div class="card next-card">${nextFocus.length ? `<b>${esc(t("nextUp"))}</b> ${esc(nextFocus.map(c => L(S.concepts[c].name)).join(", "))}` : ""}
        <div class="btn-row" style="margin-top:10px"><button class="btn" id="nextSmart">🎯 ${esc(t("nextSmart"))}</button><a class="btn ghost" href="#concepts">${esc(t("history"))}</a></div></div>
      <h2>${esc(t("bySection"))}</h2>
      <div class="card">${secs.map(([s, v]) => barHtml(secName(s), v.right, v.total)).join("")}</div>
      <h2>${esc(t("weakTitle"))}</h2>
      <div class="card weak">${weak.length ? weak.map(([c, v]) => {
        const cc = S.concepts[c] || { name: { en: c }, note: { en: "" } };
        return `<div class="list-row" style="flex-direction:column;align-items:stretch">
          <div class="top"><b>${esc(L(cc.name))}</b><span class="pill red">${v.right}/${v.total}</span></div>
          <div class="small">${esc(L(cc.note))}</div>
          <button class="btn secondary" data-practice="${c}" style="margin-top:6px">🔁 ${esc(t("practiceSimilar"))}</button>
        </div>`;
      }).join("") : `<div>${esc(t("allRight"))}</div>`}</div>
      <h2>${esc(t("review"))}</h2>
      ${review}
      <div class="btn-row" style="margin-top:16px">
        <button class="btn secondary" id="againBtn">${esc(t("again"))}</button>
        <a class="btn" href="#home">${esc(t("home"))}</a>
      </div>
      <div class="muted small" style="margin-top:10px">${esc(lastSave === "db" ? t("savedDB") : Store.hasDB() ? t("savedLocal") : t("dbOff"))}</div>
    `;
    Store.local.remove("ctet_last_save");
    if (timedOut) Store.local.remove("ctet_timeup");
    app.querySelectorAll("[data-practice]").forEach(b => b.onclick = () => openPractice(b.dataset.practice, a.answers.map(x => x.qid)));
    document.getElementById("againBtn").onclick = () => startSet(a.set_id, undefined, { concept: a.set_id === "drill" && a.answers[0] ? a.answers[0].concept : null });
    document.getElementById("nextSmart").onclick = () => startSet("smart");
    const bn = document.getElementById("bankNext"); if (bn) bn.onclick = () => startSet(a.set_id);
    window.scrollTo(0, 0);
  }

  // ---------- MY PROGRESS: one page, two tabs (#concepts = concept scores, #history = past results) ----------
  function progressHead(tab) {
    return `<h1>📊 ${esc(t("history"))}${S.student ? " · " + esc(S.student) : ""}</h1>
      <div class="muted small">📚 ${esc(L(S.exam.name))}</div>
      <div class="ptabs" role="tablist">
        <a role="tab" href="#concepts" class="${tab === "concepts" ? "on" : ""}" aria-selected="${tab === "concepts"}">🎯 ${esc(t("tabConcepts"))}</a>
        <a role="tab" href="#history" class="${tab === "history" ? "on" : ""}" aria-selected="${tab === "history"}">📝 ${esc(t("tabResults"))}</a>
      </div>`;
  }

  // Mastery per concept, weakest first or by section, with a drill and the notes for each.
  async function renderConcepts(fromDB) {
    if (!fromDB) app.innerHTML = `${progressHead("concepts")}<div class="loading">…</div>`;
    await allQuestions();   // so bankConcepts() knows which concepts have questions
    const M = mastery();
    const rows = bankConcepts().map(c => ({ c, s: M[c], lvl: levelOf(M[c]), sec: S.concepts[c].section }));
    const counts = { weak: 0, improving: 0, strong: 0, new: 0 };
    rows.forEach(r => counts[r.lvl]++);
    const filter = S.conceptFilter && rows.some(r => r.sec === S.conceptFilter) ? S.conceptFilter : "all";
    const secs = (S.exam.sections || []).filter(x => rows.some(r => r.sec === x.id));
    const shown = rows.filter(r => filter === "all" || r.sec === filter)
      .sort((x, y) => ((x.lvl === "new") - (y.lvl === "new")) || (scoreOf(x.s) - scoreOf(y.s)) || ((y.s ? y.s.count : 0) - (x.s ? x.s.count : 0)));
    const meta = r => !r.s ? esc(t("notTriedC")) : `${esc(r.s.count === 1 ? t("oneAnswer") : fill(t("answersN"), { n: r.s.count }))} · ${esc(fmtWhen(new Date(r.s.last).toISOString()))}`;
    app.innerHTML = `${progressHead("concepts")}
      <div class="muted small">${esc(t("conceptsHelp"))}</div>
      <div class="msummary">${["weak", "improving", "strong", "new"].map(k => `<div><b style="color:${LEVEL_COLOR[k]}">${counts[k]}</b>${esc(t("lvl_" + k))}</div>`).join("")}</div>
      <div class="ctabs" role="tablist">
        <button type="button" class="${filter === "all" ? "on" : ""}" data-f="all">${esc(t("weakestFirst"))}</button>
        ${secs.map(x => `<button type="button" class="${filter === x.id ? "on" : ""}" data-f="${esc(x.id)}">${esc(L(x.name))}</button>`).join("")}
      </div>
      <div class="card clist">${shown.map(r => `<div class="cl-row">
        <div class="cl-top"><span class="cl-name">${esc(L(S.concepts[r.c].name))}</span><span class="pill ${LEVEL_PILL[r.lvl]}">${esc(t("lvl_" + r.lvl))} ${scoreOf(r.s)}</span></div>
        <div class="track"><div class="fill" style="width:${scoreOf(r.s)}%;background:${LEVEL_COLOR[r.lvl]}"></div></div>
        <div class="cl-meta"><span>${meta(r)}</span><span class="cl-btns">
          <button type="button" class="btn secondary" data-drill="${esc(r.c)}">${esc(t("practiseBtn"))}</button>
          <a class="btn ghost" href="#notes-${esc(r.sec)}">${esc(t("notesBtn"))}</a></span></div>
      </div>`).join("")}</div>
      <button class="btn block" id="smartAll">🎯 ${esc(t("practiseWeak"))}</button>
      <a class="btn ghost block" style="margin-top:10px" href="#home">${esc(t("home"))}</a>`;
    app.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { S.conceptFilter = b.dataset.f; renderConcepts(true); });
    app.querySelectorAll("[data-drill]").forEach(b => b.onclick = () => startSet("drill", "instant", { concept: b.dataset.drill }));
    document.getElementById("smartAll").onclick = () => startSet("smart");
    if (!fromDB) {
      window.scrollTo(0, 0);
      refreshRemote(() => { if (location.hash.replace(/^#\/?/, "") === "concepts") renderConcepts(true); });
    }
  }

  // ---------- HISTORY ----------
  async function renderHistory() {
    app.innerHTML = `${progressHead("history")}<div class="loading">…</div>`;
    const r = await Store.listAttempts(who());
    const rows = r.list.filter(a => examOf(a) === S.examId).map(a => {
      const pct = Math.round(100 * a.score / a.total);
      const d = new Date(a.created_at);
      const setMeta = S.index.sets.find(s => s.id === a.set_id);
      return `<div class="list-row"><div><b>${esc(setMeta ? L(setMeta.title) : vt(a.set_id) ? L(vt(a.set_id).title) : a.set_title)}</b>
        <div class="muted small">${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · ${esc(a.mode === "exam" ? t("exam") : t("instant"))}</div></div>
        <div style="text-align:right"><span class="pill ${pct >= PASS ? "green" : "red"}">${a.score}/${a.total} · ${pct}%</span><br>
        <a href="#result-${encodeURIComponent(a.id)}" class="small">${esc(t("view"))}</a></div></div>`;
    }).join("");
    const done = r.list.filter(a => examOf(a) === S.examId && a.total > 0);
    app.innerHTML = `${progressHead("history")}
      ${perfBar(done)}
      <div class="card">${rows || esc(t("historyEmpty"))}</div>
      ${r.source === "local" ? `<div class="notice">${esc(Store.hasDB() ? t("savedLocal") : t("dbOff"))}</div>` : ""}
      <a class="btn ghost block" href="#home">${esc(t("home"))}</a>`;
  }

  // ---------- REVISION NOTES (data/notes.json, format in AGENTS.md) ----------
  async function loadNotes() {
    if (S.notes) return S.notes.filter(x => sectionOn(x.id));
    try {
      const d = await getJSON(examPath("notes.json"));
      const list = (d && Array.isArray(d.sections)) ? d.sections.filter(x => x && x.id) : [];
      if (list.length) S.notes = list;
      return list.filter(x => sectionOn(x.id));
    } catch (e) { console.warn(e); return []; }   // not written yet: the page says so
  }
  // Language array with fallback to English when the chosen language has none.
  const LA = obj => { if (!obj || typeof obj !== "object") return []; const v = obj[S.lang]; return Array.isArray(v) && v.length ? v : (Array.isArray(obj.en) ? obj.en : []); };

  async function renderNotes(id) {
    app.innerHTML = `<h1>📘 ${esc(t("notes"))}</h1><div class="loading">…</div>`;
    const list = await loadNotes();
    const back = `<div class="btn-row" style="margin-top:16px">
      ${id ? `<a class="btn secondary" href="#notes">${esc(t("allNotes"))}</a>` : ""}<a class="btn ghost" href="#home">${esc(t("home"))}</a></div>`;
    const sec = id ? list.find(x => x.id === id) : null;
    if (!list.length || (id && !sec)) {
      app.innerHTML = `<h1>📘 ${esc(t("notes"))}</h1><div class="card">${esc(t("notesMissing"))}</div>${back}`;
      return;
    }
    if (!id) {
      app.innerHTML = `<h1>📘 ${esc(t("notes"))}</h1><div class="muted small">${esc(t("notesDesc"))}</div>
        ${list.map(x => `<a class="card note-link" href="#notes-${esc(x.id)}">
          <span class="nl-title">${esc(L(x.title) || secName(x.id))}</span>
          <span class="nl-sub">${L(x.intro) ? esc(L(x.intro)) : `${(x.blocks || []).length} ${esc(t("topicsN"))}`}</span>
        </a>`).join("")}${back}`;
      window.scrollTo(0, 0);
      return;
    }
    const blocks = (sec.blocks || []).map((b, i) => {
      const pts = LA(b.points);
      const cs = (b.concepts || []).filter(c => S.concepts[c]);
      return `<div class="card note-block">
        ${L(b.heading) ? `<h3>${esc(L(b.heading))}</h3>` : ""}
        ${pts.length ? `<ul>${pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
        ${L(b.tip) ? `<div class="note-tip">💡 <b>${esc(t("examTip"))}:</b> ${esc(L(b.tip))}</div>` : ""}
        ${cs.length ? `<div class="note-concepts">${cs.map(c => `<button class="btn secondary" data-practice="${esc(c)}">🔁 ${esc(L(S.concepts[c].name))}</button>`).join("")}</div>` : ""}
        <div class="note-concepts"><a class="btn ghost" href="#ws-${esc(sec.id)}_${i}">📝 ${esc(t("wsLearn"))}</a></div>
        ${sourcesHtml(b)}
      </div>`;
    }).join("");
    app.innerHTML = `<h1>📘 ${esc(L(sec.title) || secName(sec.id))}</h1>
      ${L(sec.intro) ? `<div class="muted">${esc(L(sec.intro))}</div>` : ""}
      ${blocks}${back}`;
    app.querySelectorAll("[data-practice]").forEach(b => b.onclick = () => openPractice(b.dataset.practice, []));
    window.scrollTo(0, 0);
  }

  // "Read more" links of a notes block (sources: [{title{en,hi}, url}]); only https links are shown.
  function sourcesHtml(b) {
    const list = (Array.isArray(b && b.sources) ? b.sources : []).filter(x => x && /^https:\/\//.test(x.url || ""));
    if (!list.length) return "";
    return `<div class="card ws-sources"><h3>🔗 ${esc(t("readMore"))}</h3><ul>${list.map(x =>
      `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(L(x.title) || x.url)}</a></li>`).join("")}</ul>
      <div class="muted small">${esc(t("readMoreHelp"))}</div></div>`;
  }

  // ---------- WORKSHEETS (learn a chapter, practise it, move on) ----------
  // Built from the exam's notes.json, so every exam with notes gets worksheets without new data:
  // each notes section is a subject and each block a chapter. A chapter page (#ws-<section>_<n>) shows the
  // block's points and tip plus the note of every concept it links; its questions (#wsq-<section>_<n>) are
  // WS_COUNT questions on those concepts from every set and the pool (new first, then last wrong), answered
  // with instant feedback; then the score and a Next chapter button. Progress is kept per exam and user in
  // localStorage ctet_ws_<examId>_<user>; every answer is also an answer event, so concept scores move too.
  const WS_COUNT = 5;
  const wsKey = () => "ctet_ws_" + S.examId + "_" + (S.user ? S.user.id : S.student);
  const wsLoad = () => { const p = Store.local.get(wsKey(), null); return p && typeof p === "object" && p.ch ? p : { ch: {}, last: null }; };
  const wsSave = p => Store.local.set(wsKey(), p);
  // Subjects (notes sections for the user's language) with their chapters, in notes order.
  async function wsSubjects() {
    const list = await loadNotes();
    return list.map(s => ({
      id: s.id, title: L(s.title) || secName(s.id),
      chapters: (s.blocks || []).map((b, i) => ({
        id: s.id + "_" + i, sec: s.id, n: i, b,
        title: L(b.heading) || t("wsChapter") + " " + (i + 1),
        concepts: (b.concepts || []).filter(c => S.concepts[c])
      }))
    })).filter(s => s.chapters.length);
  }
  const wsFlat = subs => subs.reduce((a, s) => a.concat(s.chapters), []);
  // First chapter not finished yet, starting after the one used last (then from the top).
  function wsNextOpen(subs, p) {
    const f = wsFlat(subs), k = f.findIndex(c => c.id === p.last);
    const order = f.slice(k + 1).concat(f.slice(0, k + 1));
    return order.find(c => !(p.ch[c.id] && p.ch[c.id].done)) || null;
  }
  // WS_COUNT questions spread over the chapter's concepts: never answered first, then last answered wrong, then the rest.
  async function wsPick(ch) {
    const all = await allQuestions(), last = latestByQ();
    const rank = q => { const l = last[q.id]; return !l ? 0 : l.ok ? 2 : 1; };
    const lists = ch.concepts.map(c => shuffle(Object.values(all).filter(q => q.concept === c && qOn(q))).sort((x, y) => rank(x) - rank(y)));
    const out = [], used = new Set();
    for (let round = 0; out.length < WS_COUNT && lists.some(l => l.length > round); round++) {
      lists.forEach(l => { const q = l[round]; if (q && out.length < WS_COUNT && !used.has(q.id)) { used.add(q.id); out.push(q.id); } });
    }
    return out;
  }
  function wsChapterStatus(st) {
    if (st && st.done) return `<span class="pill ${100 * st.score / st.total >= PASS ? "green" : "red"}">✓ ${st.score}/${st.total}</span>`;
    if (st && st.qids && Object.keys(st.answers || {}).length) return `<span class="pill amber">${esc(t("inProgress"))} ${Object.keys(st.answers).length}/${st.qids.length}</span>`;
    if (st && st.read) return `<span class="pill">📖 ${esc(t("wsRead"))}</span>`;
    return "";
  }
  async function wsFind(id) {
    const subs = await wsSubjects();
    for (const s of subs) { const ch = s.chapters.find(c => c.id === id); if (ch) return { subs, sub: s, ch }; }
    return { subs, sub: null, ch: null };
  }
  const wsBack = () => `<a class="btn ghost" href="#worksheet">${esc(t("wsAll"))}</a>`;

  // #worksheet: every subject with its chapters and progress, and a Continue button.
  async function renderWorksheets() {
    app.innerHTML = `<h1>📝 ${esc(t("wsTitle"))}</h1><div class="loading">…</div>`;
    const subs = await wsSubjects(), p = wsLoad();
    if (!subs.length) {
      app.innerHTML = `<h1>📝 ${esc(t("wsTitle"))}</h1><div class="card">${esc(t("notesMissing"))}</div><a class="btn ghost block" href="#home">${esc(t("home"))}</a>`;
      return;
    }
    const flat = wsFlat(subs), done = flat.filter(c => p.ch[c.id] && p.ch[c.id].done).length;
    const next = wsNextOpen(subs, p);
    const cards = subs.map(s => {
      const d = s.chapters.filter(c => p.ch[c.id] && p.ch[c.id].done).length;
      const nx = s.chapters.find(c => !(p.ch[c.id] && p.ch[c.id].done));
      return `<div class="card ws-sub">
        <div class="ws-sub-head"><div><div class="ws-sub-title">${esc(s.title)}</div>
          <div class="muted small">${esc(fill(t("wsDoneN"), { a: d, b: s.chapters.length }))}</div>
          <div class="bank-track"><i style="width:${Math.round(100 * d / s.chapters.length)}%"></i></div></div>
          ${nx ? `<a class="btn secondary" href="#ws-${esc(nx.id)}">${esc(d ? t("wsContinue") : t("start"))}</a>` : `<span class="pill green">✓</span>`}</div>
        ${s.chapters.map(c => `<a class="ws-row" href="#ws-${esc(c.id)}"><span class="ws-n">${c.n + 1}</span><span class="ws-t">${esc(c.title)}</span>${wsChapterStatus(p.ch[c.id])}</a>`).join("")}
      </div>`;
    }).join("");
    app.innerHTML = `<h1>📝 ${esc(t("wsTitle"))}</h1>
      <div class="muted">${esc(t("wsDesc"))}</div>
      <div class="card ws-overall">
        <div><b>${esc(fill(t("wsDoneN"), { a: done, b: flat.length }))}</b>
          <div class="progress" style="margin-top:6px"><div style="width:${Math.round(100 * done / flat.length)}%"></div></div></div>
        ${next ? `<a class="btn block" style="margin-top:12px" href="#ws-${esc(next.id)}">${esc(done || p.last ? t("wsContinue") : t("start"))}: ${esc(next.title)} ›</a>`
               : `<div style="margin-top:10px">${esc(t("wsAllDone"))}</div>`}
      </div>
      ${cards}
      <a class="btn ghost block" href="#home">${esc(t("home"))}</a>`;
    window.scrollTo(0, 0);
  }

  // #ws-<chapter>: the theory, then a button to the questions.
  async function renderWsTheory(id) {
    app.innerHTML = `<div class="loading">…</div>`;
    const { sub, ch } = await wsFind(id);
    if (!ch) return go("#worksheet");
    const p = wsLoad(), st = p.ch[id] || {};
    st.read = true; p.ch[id] = st; p.last = id; wsSave(p);
    const pts = LA(ch.b.points), lesson = LA(ch.b.lesson), exs = LA(ch.b.examples);
    const answered = Object.keys(st.answers || {}).length;
    const btnText = st.done ? t("wsSeeScore") : (st.qids && answered) ? fill(t("wsResumeQ"), { a: answered, b: st.qids.length }) : fill(t("wsPractise"), { n: WS_COUNT });
    app.innerHTML = `
      <div class="ws-crumb"><a href="#worksheet">📝 ${esc(t("wsTitle"))}</a> · ${esc(sub.title)}</div>
      <div class="muted small">${esc(fill(t("wsChapterOf"), { a: ch.n + 1, b: sub.chapters.length }))} · 📖 ${esc(t("wsTheory"))}</div>
      <h1>${esc(ch.title)}</h1>
      ${lesson.length ? `<div class="card ws-lesson">${lesson.map(x => `<p>${esc(x)}</p>`).join("")}</div>` : ""}
      ${exs.length ? `<div class="card ws-examples"><h3>🧩 ${esc(t("wsExamples"))}</h3><ul>${exs.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
      ${pts.length ? `${lesson.length ? `<h2 class="ws-h2">📌 ${esc(t("wsRevise"))}</h2>` : ""}<div class="card note-block"><ul>${pts.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        ${L(ch.b.tip) ? `<div class="note-tip">💡 <b>${esc(t("examTip"))}:</b> ${esc(L(ch.b.tip))}</div>` : ""}</div>` : ""}
      ${ch.concepts.length ? `<h2 class="ws-h2">🔑 ${esc(t("wsKeyIdeas"))}</h2>
        ${ch.concepts.map(c => `<div class="card ws-idea"><b>${esc(L(S.concepts[c].name))}</b><p>${esc(L(S.concepts[c].note))}</p></div>`).join("")}` : ""}
      ${sourcesHtml(ch.b)}
      ${ch.concepts.length ? `<button class="btn block" id="wsGo">✍️ ${esc(btnText)} ›</button>` : `<div class="card">${esc(t("wsNoQ"))}</div>`}
      <div class="btn-row" style="margin-top:10px">${wsBack()}</div>`;
    const b = document.getElementById("wsGo"); if (b) b.onclick = () => go("#wsq-" + id);
    window.scrollTo(0, 0);
  }

  // #wsq-<chapter>: the chapter's questions one by one with instant feedback, then the score.
  async function renderWsQuiz(id) {
    app.innerHTML = `<div class="loading">…</div>`;
    const { subs, sub, ch } = await wsFind(id);
    if (!ch) return go("#worksheet");
    const p = wsLoad();
    let st = p.ch[id] || {};
    const all = await allQuestions();
    // New questions when there are none yet, or when the saved ones are gone (data changed or other language).
    if (!st.qids || !st.qids.length || st.qids.some(x => !all[x] || !qOn(all[x]))) {
      st = { read: true, done: st.done, score: st.score, total: st.total, at: st.at, best: st.best, qids: await wsPick(ch), answers: {}, pos: 0, run: uid() };
    }
    p.ch[id] = st; p.last = id; wsSave(p);
    const qs = st.qids.map(x => all[x]);
    const head = `<div class="ws-crumb"><a href="#worksheet">📝 ${esc(t("wsTitle"))}</a> · ${esc(sub.title)}</div>
      <div class="muted small">${esc(fill(t("wsChapterOf"), { a: ch.n + 1, b: sub.chapters.length }))} · ✍️ ${esc(t("wsQuestions"))}</div>
      <h1>${esc(ch.title)}</h1>`;
    if (!qs.length) { app.innerHTML = `${head}<div class="card">${esc(t("wsNoQ"))}</div><div class="btn-row">${wsBack()}</div>`; return; }
    const pos = Math.min(st.pos || 0, qs.length);
    if (pos >= qs.length) return wsSummary(head, subs, sub, ch, st, qs);
    const q = qs[pos], ans = st.answers[q.id], opts = L(q.options);
    const optHtml = opts.map((o, i) => {
      let cls = "opt";
      if (ans) cls += i === q.answer ? " correct" : i === ans.choice ? " wrong" : " dim";
      return `<button class="${cls}" data-i="${i}" ${ans ? "disabled" : ""}><span class="k">${i + 1}</span><span>${esc(o)}</span></button>`;
    }).join("");
    const c = S.concepts[q.concept];
    const last = pos === qs.length - 1;
    app.innerHTML = `${head}
      <div class="progress"><div style="width:${Math.round(100 * Object.keys(st.answers).length / qs.length)}%"></div></div>
      <div class="muted small" style="margin-top:8px">${esc(t("q"))} ${pos + 1} ${esc(t("of"))} ${qs.length}${paperOf(q.id) ? ` · <span class="pill">📄 ${esc(fill(t("fromPaper"), { d: paperOf(q.id) }))}</span>` : ""}</div>
      <div class="qtext">${esc(L(q.q))}</div>
      <div class="options">${optHtml}</div>
      ${ans ? `<div class="feedback ${ans.correct ? "ok" : "bad"}">
        <div class="verdict">${ans.correct ? "✅ " + esc(t("correct")) : "❌ " + esc(t("wrong"))}</div>
        ${deltaChip(q.concept, ans.d)}
        ${ans.correct ? "" : `<div><span class="label">${esc(t("correctAns"))}:</span> (${q.answer + 1}) ${esc(opts[q.answer])}</div>`}
        ${L(q.explain) ? `<div style="margin-top:6px"><span class="label">${esc(t("why"))}:</span> ${esc(L(q.explain))}</div>` : ""}
        ${c ? `<details class="concept" ${ans.correct ? "" : "open"}><summary>📘 ${esc(t("concept"))}: ${esc(L(c.name))}</summary><p>${esc(L(c.note))}</p></details>` : ""}
        <button class="btn block" style="margin-top:10px" id="wsNext">${esc(last ? t("wsSeeScore") : t("wsNextQ"))} ›</button>
      </div>` : ""}
      <div class="btn-row" style="margin-top:14px"><a class="btn ghost" href="#ws-${esc(id)}">📖 ${esc(t("wsReread"))}</a></div>`;
    app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      if (st.answers[q.id]) return;
      const i = parseInt(b.dataset.i, 10), ok = i === q.answer;
      st.answers[q.id] = { choice: i, correct: ok, d: logWithDelta(q, ok, { mode: "instant", set_id: "worksheet", id: st.run }) };
      wsSave(p);
      renderWsQuiz(id).then(() => { const f = app.querySelector(".feedback"); if (f) f.scrollIntoView({ behavior: "smooth", block: "nearest" }); });
    });
    const nb = document.getElementById("wsNext");
    if (nb) nb.onclick = () => {
      st.pos = pos + 1;
      if (st.pos >= qs.length) {
        st.done = true; st.total = qs.length; st.at = new Date().toISOString();
        st.score = qs.filter(x => st.answers[x.id] && st.answers[x.id].correct).length;
        st.best = Math.max(st.best || 0, st.score);
      }
      wsSave(p); renderWsQuiz(id); window.scrollTo(0, 0);
    };
    if (!ans) window.scrollTo(0, 0);
  }

  // The chapter's score, a short review of wrong answers, and the way on.
  function wsSummary(head, subs, sub, ch, st, qs) {
    const score = qs.filter(x => st.answers[x.id] && st.answers[x.id].correct).length;
    const pct = Math.round(100 * score / qs.length);
    const flat = wsFlat(subs), next = flat[flat.findIndex(c => c.id === ch.id) + 1] || null;
    const p = wsLoad(), left = flat.filter(c => !(p.ch[c.id] && p.ch[c.id].done));
    const nextBtn = next
      ? `<a class="btn block" href="#ws-${esc(next.id)}">${esc(next.sec === ch.sec ? t("wsNextCh") : fill(t("wsNextSub"), { s: (subs.find(s => s.id === next.sec) || {}).title || "" }))}: ${esc(next.title)} ›</a>`
      : left.length ? `<a class="btn block" href="#ws-${esc(left[0].id)}">${esc(t("wsContinue"))}: ${esc(left[0].title)} ›</a>`
      : `<div class="card">${esc(t("wsAllDone"))}</div>`;
    const wrong = qs.filter(x => st.answers[x.id] && !st.answers[x.id].correct);
    app.innerHTML = `${head}
      <div class="card ws-score ${pct >= PASS ? "ok" : "low"}">
        <div class="ws-big">${score}/${qs.length}</div>
        <div>${esc(pct >= PASS ? t("wsGood") : t("wsLow"))}</div>
        ${st.best && st.best > score ? `<div class="muted small">${esc(t("best"))}: ${st.best}/${qs.length}</div>` : ""}
      </div>
      ${nextBtn}
      <div class="btn-row" style="margin-top:10px">
        <button class="btn secondary" id="wsRetry">🔁 ${esc(fill(t("wsRetry"), { n: WS_COUNT }))}</button>
        <a class="btn ghost" href="#ws-${esc(ch.id)}">📖 ${esc(t("wsReread"))}</a>
      </div>
      ${wrong.length ? `<h2 class="ws-h2">${esc(t("wsReview"))}</h2>${wrong.map(x => `<div class="card ws-idea"><div>${esc(L(x.q))}</div>
        <div class="small" style="margin-top:6px"><span class="label">✅ ${esc(t("correctAns"))}:</span> ${esc(L(x.options)[x.answer])}</div>
        ${L(x.explain) ? `<div class="muted small">${esc(L(x.explain))}</div>` : ""}</div>`).join("")}` : ""}
      <div class="btn-row" style="margin-top:10px">${wsBack()}</div>`;
    document.getElementById("wsRetry").onclick = () => {
      const pp = wsLoad();
      if (pp.ch[ch.id]) pp.ch[ch.id].qids = null;   // renderWsQuiz picks new ones and keeps the last score
      wsSave(pp); renderWsQuiz(ch.id);
    };
    window.scrollTo(0, 0);
  }

  // ---------- PRACTICE SIMILAR (modal) ----------
  function closeModal() { modal.classList.add("hidden"); modal.innerHTML = ""; }
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });

  async function openPractice(concept, excludeIds) {
    const pool = await loadPool();
    const c = S.concepts[concept];
    const seen = new Set(excludeIds || []);
    let queue = shuffle(pool.filter(q => q.concept === concept && qOn(q) && !seen.has(q.id)));
    // also use other sets' questions on the same concept (not the current run's)
    for (const s of S.index.sets) {
      try {
        const data = await loadSet(s.id);
        queue = queue.concat(shuffle(data.questions.filter(q => q.concept === concept && !seen.has(q.id) && !(S.run && S.run.set_id === s.id))));
      } catch (e) { /* ignore */ }
    }
    let i = 0;
    modal.classList.remove("hidden");

    function show() {
      const q = queue[i];
      const head = `<div class="sheet-head"><b>🔁 ${esc(t("similarFor"))}: ${esc(c ? L(c.name) : concept)}</b><button class="close" aria-label="${esc(t("close"))}">×</button></div>`;
      if (!q) {
        modal.innerHTML = `<div class="sheet">${head}${c ? `<div class="card small">${esc(L(c.note))}</div>` : ""}<div class="card">${esc(t("noMore"))}</div>
          <button class="btn block" data-close>${esc(t("close"))}</button></div>`;
        bindClose(); return;
      }
      const opts = L(q.options);
      modal.innerHTML = `<div class="sheet">${head}
        <div class="muted small">${i + 1} / ${queue.length}</div>
        <div class="qtext">${esc(L(q.q))}</div>
        <div class="options">${opts.map((o, k) => `<button class="opt" data-k="${k}"><span class="k">${k + 1}</span><span>${esc(o)}</span></button>`).join("")}</div>
        <div id="pfb"></div></div>`;
      bindClose();
      modal.querySelectorAll(".opt").forEach(b => b.onclick = () => {
        const k = parseInt(b.dataset.k, 10);
        const ok = k === q.answer;
        modal.querySelectorAll(".opt").forEach((x, j) => {
          x.disabled = true;
          x.classList.add(j === q.answer ? "correct" : j === k ? "wrong" : "dim");
        });
        const at = new Date().toISOString();
        Store.logPractice({ exam_id: S.examId, user_id: S.user ? S.user.id : null, student: S.student, question_id: q.id, concept: q.concept, correct: ok, created_at: at });
        const d = logWithDelta(q, ok, null, at);
        modal.querySelector("#pfb").innerHTML = `<div class="feedback ${ok ? "ok" : "bad"}">
          <div class="verdict">${ok ? "✅ " + esc(t("correct")) : "❌ " + esc(t("wrong"))}</div>
          ${deltaChip(q.concept, d)}
          ${ok ? "" : `<div><span class="label">${esc(t("correctAns"))}:</span> (${q.answer + 1}) ${esc(opts[q.answer])}</div>`}
          ${L(q.explain) ? `<div style="margin-top:6px"><span class="label">${esc(t("why"))}:</span> ${esc(L(q.explain))}</div>` : ""}
          ${c ? `<details class="concept"><summary>📘 ${esc(t("concept"))}: ${esc(L(c.name))}</summary><p>${esc(L(c.note))}</p></details>` : ""}
          <div class="btn-row" style="margin-top:10px"><button class="btn secondary" data-close>${esc(t("close"))}</button>
          <button class="btn" id="nextP">${esc(t("anotherQ"))} ›</button></div></div>`;
        bindClose();
        modal.querySelector("#nextP").onclick = () => { i++; show(); };
      });
    }
    function bindClose() { modal.querySelectorAll(".close,[data-close]").forEach(b => b.onclick = closeModal); }
    show();
  }

  // ---------- start ----------
  paintLang();
  document.title = SITE;
  if (S.user) S.student = S.user.name || String(S.user.email).split("@")[0] || S.student;
  Store.syncPending();
  route();
})();
