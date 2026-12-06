// Site settings. Edit this file after deploying.
window.CTET_CONFIG = {
  // Default language: "hi" (Hindi) or "en" (English)
  defaultLanguage: "hi",

  // Site name in the top bar and browser tab
  siteName: "Exam Crack",

  // Fallback pass mark. Each exam sets its own in data/exams/<exam>/exam.json (passPercent).
  passPercent: 60,

  // Phone number shown by the "Contact us" button (password reset help on the login page)
  contactPhone: "8902263001",

  // Supabase database (optional). When set, students must sign up / log in with email + password. Leave empty to save results only in this browser.
  // Find these in Supabase: Project Settings → API.
  supabaseUrl: "https://whddnlsbdvfbdjqmwzum.supabase.co",        // e.g. "https://abcdxyz.supabase.co"
  supabaseAnonKey: "sb_publishable_isfUAdWCUgkahPI1-B3wIQ_Q3I1g3bM"     // the "anon" / "publishable" key (safe to put in a public site)
};
