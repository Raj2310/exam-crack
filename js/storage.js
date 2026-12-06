// Storage: keeps everything in the browser (localStorage) and, if Supabase is configured,
// also handles email + password login and saves attempts and practice answers to the database.
(function () {
  const CFG = window.CTET_CONFIG || {};
  const hasDB = () => Boolean(CFG.supabaseUrl && CFG.supabaseAnonKey);

  const local = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
    },
    remove(key) { try { localStorage.removeItem(key); } catch (e) { /* ignore */ } }
  };

  const root = () => CFG.supabaseUrl.replace(/\/+$/, "");
  const base = () => root() + "/rest/v1/";

  // ---------- auth (Supabase Auth REST API, no SDK) ----------
  // Session saved in localStorage: {access_token, refresh_token, expires_at (ms), user: {id, email, name}}
  const SESSION_KEY = "ctet_session";

  // Error with a short code the app turns into a Hindi/English message.
  function authError(code, detail) { const e = new Error(detail || code); e.code = code; return e; }

  function keepSession(data) {
    if (!data || !data.access_token || !data.user) return null;
    const u = data.user;
    const s = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
      user: { id: u.id, email: u.email, name: (u.user_metadata && u.user_metadata.name) || "", exam: (u.user_metadata && u.user_metadata.current_exam) || "" }
    };
    local.set(SESSION_KEY, s);
    return s;
  }

  async function authCall(path, body, token, method) {
    const h = { apikey: CFG.supabaseAnonKey, "Content-Type": "application/json" };
    if (token) h.Authorization = "Bearer " + token;
    let res;
    try { res = await fetch(root() + "/auth/v1/" + path, { method: method || "POST", headers: h, body: JSON.stringify(body || {}) }); }
    catch (e) { throw authError("network", String(e)); }
    let data = {};
    try { data = await res.json(); } catch (e) { /* empty body */ }
    if (!res.ok) {
      const msg = String(data.msg || data.error_description || data.message || data.error || res.status);
      const all = String(data.error_code || data.code || "") + " " + msg;
      if (/invalid_credentials|invalid login/i.test(all)) throw authError("badLogin", msg);
      if (/user_already_exists|already registered|already been registered/i.test(all)) throw authError("exists", msg);
      if (/weak_password|password should be/i.test(all)) throw authError("weakPw", msg);
      if (/email_not_confirmed|not confirmed/i.test(all)) throw authError("notConfirmed", msg);
      if (/email_address_invalid|invalid format|validate email/i.test(all)) throw authError("badEmail", msg);
      if (res.status === 429 || /rate limit/i.test(msg)) throw authError("rateLimit", msg);
      throw authError("unknown", msg);
    }
    return data;
  }

  const auth = {
    session() { return hasDB() ? local.get(SESSION_KEY, null) : null; },
    user() { const s = this.session(); return s ? s.user : null; },

    async signUp(email, password, name) {
      const data = await authCall("signup", { email, password, data: { name } });
      const s = keepSession(data);
      // No session back means "Confirm email" is still switched on in Supabase.
      if (!s) throw authError("confirmOn");
      return s.user;
    },

    async signIn(email, password) {
      const s = keepSession(await authCall("token?grant_type=password", { email, password }));
      if (!s) throw authError("unknown", "no session");
      return s.user;
    },

    async signOut() {
      const s = local.get(SESSION_KEY, null);
      local.remove(SESSION_KEY);
      if (s && hasDB()) { try { await authCall("logout", {}, s.access_token); } catch (e) { /* already signed out locally */ } }
    },

    // Remember the exam the user is preparing for on the account (user_metadata.current_exam),
    // so home opens on it on every device. Kept in the local session straight away.
    async setExam(examId) {
      const s = local.get(SESSION_KEY, null);
      if (!s || !hasDB()) return;
      s.user.exam = examId; local.set(SESSION_KEY, s);
      const tok = await this.token();
      if (tok) await authCall("user", { data: { current_exam: examId } }, tok, "PUT");
    },

    // A valid access token, refreshed if it is about to expire. null = not logged in (or session ended).
    async token() {
      const s = this.session();
      if (!s) return null;
      if (Date.now() < s.expires_at - 60000) return s.access_token;
      try {
        const fresh = keepSession(await authCall("token?grant_type=refresh_token", { refresh_token: s.refresh_token }));
        if (fresh) { fresh.user.name = fresh.user.name || s.user.name; fresh.user.exam = fresh.user.exam || s.user.exam || ""; local.set(SESSION_KEY, fresh); return fresh.access_token; }
      } catch (e) {
        if (e.code === "network") return s.access_token; // offline: keep the session, try again later
      }
      local.remove(SESSION_KEY);
      return null;
    }
  };

  // ---------- database (REST) ----------
  async function headers(extra) {
    const h = { apikey: CFG.supabaseAnonKey, "Content-Type": "application/json" };
    const tok = await auth.token();
    if (tok) h.Authorization = "Bearer " + tok;
    // Legacy anon keys are JWTs and may also go in the Authorization header (new sb_publishable_ keys must not).
    else if (String(CFG.supabaseAnonKey).startsWith("eyJ")) h.Authorization = "Bearer " + CFG.supabaseAnonKey;
    return Object.assign(h, extra || {});
  }

  async function insert(table, row) {
    const res = await fetch(base() + table, {
      method: "POST", headers: await headers({ Prefer: "return=minimal" }), body: JSON.stringify(row)
    });
    if (res.status === 409) return; // already saved earlier (duplicate client_id)
    if (!res.ok) throw new Error(table + " insert failed: " + res.status + " " + (await res.text()));
  }

  // user_id is not sent: the database fills it from the login token (default auth.uid()).
  // exam_id is only sent for exams other than CTET Paper 1: the column defaults to 'ctet-p1', so CTET
  // results keep saving even before the exam_id SQL has been run in Supabase.
  const LEGACY_EXAM = "ctet-p1";
  const withExam = (row, examId) => (examId && examId !== LEGACY_EXAM ? Object.assign(row, { exam_id: examId }) : row);
  function toRow(a) {
    return withExam({
      client_id: a.id, student: a.student, set_id: a.set_id, set_title: a.set_title, mode: a.mode,
      score: a.score, total: a.total, duration_sec: a.duration_sec, created_at: a.created_at,
      answers: a.answers, concept_stats: a.concept_stats, section_stats: a.section_stats
    }, a.exam_id);
  }
  function fromRow(r) {
    return {
      id: r.client_id || r.id, exam_id: r.exam_id || LEGACY_EXAM, user_id: r.user_id, student: r.student, set_id: r.set_id, set_title: r.set_title, mode: r.mode,
      score: r.score, total: r.total, duration_sec: r.duration_sec, created_at: r.created_at,
      answers: r.answers || [], concept_stats: r.concept_stats || {}, section_stats: r.section_stats || {}, synced: true
    };
  }
  const evRow = ev => withExam({ student: ev.student, question_id: ev.question_id, concept: ev.concept, correct: ev.correct, created_at: ev.created_at }, ev.exam_id);

  const Store = {
    hasDB,
    local,
    auth,

    attempts() { return local.get("ctet_attempts", []); },

    // Attempts saved in this browser before login existed have no user_id.
    // The first account to log in on this device takes them over, so old results are not lost.
    adoptLocalAttempts(userId) {
      const list = this.attempts();
      let changed = false;
      list.forEach(a => { if (!a.user_id) { a.user_id = userId; a.synced = false; changed = true; } });
      if (changed) local.set("ctet_attempts", list);
    },

    // Save a finished attempt locally, then try the database.
    async saveAttempt(attempt) {
      const list = this.attempts();
      attempt.synced = false;
      list.unshift(attempt);
      local.set("ctet_attempts", list.slice(0, 200));
      if (!hasDB() || !auth.user()) return { saved: "local" };
      try {
        await insert("attempts", toRow(attempt));
        this._markSynced(attempt.id);
        return { saved: "db" };
      } catch (e) {
        console.warn(e);
        return { saved: "local", error: String(e) };
      }
    },

    _markSynced(id) {
      const list = this.attempts();
      const it = list.find(a => a.id === id);
      if (it) { it.synced = true; local.set("ctet_attempts", list); }
    },

    // Retry the logged-in user's attempts that could not be saved earlier (e.g. no internet).
    async syncPending() {
      const u = auth.user();
      if (!hasDB() || !u) return;
      for (const a of this.attempts().filter(x => !x.synced && x.user_id === u.id)) {
        try { await insert("attempts", toRow(a)); this._markSynced(a.id); } catch (e) { break; }
      }
      const queue = local.get("ctet_practice_queue", []);
      const left = [];
      for (const ev of queue) {
        if (ev.user_id && ev.user_id !== u.id) { left.push(ev); continue; }
        try { await insert("practice_events", evRow(ev)); } catch (e) { left.push(ev); }
      }
      local.set("ctet_practice_queue", left);
    },

    async logPractice(ev) {
      const all = local.get("ctet_practice_log", []);
      all.unshift(ev);
      local.set("ctet_practice_log", all.slice(0, 500));
      if (!hasDB() || !auth.user()) return;
      try { await insert("practice_events", evRow(ev)); }
      catch (e) { const q = local.get("ctet_practice_queue", []); q.push(ev); local.set("ctet_practice_queue", q); }
    },

    // This browser's attempts for the current person: by account when logged in, by name otherwise.
    localAttempts(who) {
      return this.attempts().filter(a => who.userId ? a.user_id === who.userId : (!a.user_id && a.student === who.name));
    },

    // All attempts for the current person: database (if logged in) merged with this browser's copies.
    // The database only returns the logged-in user's own rows (Row Level Security).
    // Set flags from the set_flags table ({examId: {setId: {recommended, sort_order}}}), so the owner can mark
    // sets as recommended in Supabase without a code change. Rows without exam_id (table not updated yet)
    // count as CTET Paper 1. The last good copy is kept in localStorage for a fast first paint and for when
    // the database can't be reached.
    cachedSetFlags() { return local.get("ctet_set_flags_v2", null); },
    async setFlags() {
      if (!hasDB()) return null;
      try {
        // select=* so this works both before and after the exam_id column is added
        const res = await fetch(base() + "set_flags?select=*", { headers: await headers() });
        if (!res.ok) throw new Error("set_flags " + res.status);
        const map = {};
        (await res.json()).forEach(r => {
          if (!r || !r.set_id) return;
          const ex = r.exam_id || LEGACY_EXAM;
          (map[ex] = map[ex] || {})[r.set_id] = { recommended: Boolean(r.recommended), sort_order: r.sort_order == null ? null : Number(r.sort_order) };
        });
        local.set("ctet_set_flags_v2", map);
        return map;
      } catch (e) { console.warn(e); return this.cachedSetFlags(); }
    },

    async listAttempts(who) {
      const mine = this.localAttempts(who);
      if (!hasDB() || !who.userId) return { list: mine, source: "local" };
      try {
        const res = await fetch(base() + "attempts?select=*&order=created_at.desc&limit=200", { headers: await headers() });
        if (!res.ok) throw new Error(res.status);
        const remote = (await res.json()).map(fromRow);
        const ids = new Set(remote.map(a => a.id));
        const merged = remote.concat(mine.filter(a => !ids.has(a.id)));
        merged.sort((x, y) => String(y.created_at).localeCompare(String(x.created_at)));
        return { list: merged, source: "db" };
      } catch (e) {
        console.warn(e);
        return { list: mine, source: "local", error: String(e) };
      }
    }
  };

  window.Store = Store;
})();
