// Storage: keeps everything in the browser (localStorage) and, if Supabase is configured,
// also saves attempts and practice answers to the database.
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

  function headers(extra) {
    const h = { apikey: CFG.supabaseAnonKey, "Content-Type": "application/json" };
    // Legacy anon keys are JWTs and also go in the Authorization header.
    if (String(CFG.supabaseAnonKey).startsWith("eyJ")) h.Authorization = "Bearer " + CFG.supabaseAnonKey;
    return Object.assign(h, extra || {});
  }
  const base = () => CFG.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/";

  async function insert(table, row) {
    const res = await fetch(base() + table, {
      method: "POST", headers: headers({ Prefer: "return=minimal" }), body: JSON.stringify(row)
    });
    if (res.status === 409) return; // already saved earlier (duplicate client_id)
    if (!res.ok) throw new Error(table + " insert failed: " + res.status + " " + (await res.text()));
  }

  function toRow(a) {
    return {
      client_id: a.id, student: a.student, set_id: a.set_id, set_title: a.set_title, mode: a.mode,
      score: a.score, total: a.total, duration_sec: a.duration_sec, created_at: a.created_at,
      answers: a.answers, concept_stats: a.concept_stats, section_stats: a.section_stats
    };
  }
  function fromRow(r) {
    return {
      id: r.client_id || r.id, student: r.student, set_id: r.set_id, set_title: r.set_title, mode: r.mode,
      score: r.score, total: r.total, duration_sec: r.duration_sec, created_at: r.created_at,
      answers: r.answers || [], concept_stats: r.concept_stats || {}, section_stats: r.section_stats || {}, synced: true
    };
  }

  const Store = {
    hasDB,
    local,

    attempts() { return local.get("ctet_attempts", []); },

    // Save a finished attempt locally, then try the database.
    async saveAttempt(attempt) {
      const list = this.attempts();
      attempt.synced = false;
      list.unshift(attempt);
      local.set("ctet_attempts", list.slice(0, 200));
      if (!hasDB()) return { saved: "local" };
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

    // Retry attempts that could not be saved earlier (e.g. no internet).
    async syncPending() {
      if (!hasDB()) return;
      for (const a of this.attempts().filter(x => !x.synced)) {
        try { await insert("attempts", toRow(a)); this._markSynced(a.id); } catch (e) { break; }
      }
      const queue = local.get("ctet_practice_queue", []);
      const left = [];
      for (const ev of queue) {
        try { await insert("practice_events", ev); } catch (e) { left.push(ev); }
      }
      local.set("ctet_practice_queue", left);
    },

    async logPractice(ev) {
      const all = local.get("ctet_practice_log", []);
      all.unshift(ev);
      local.set("ctet_practice_log", all.slice(0, 500));
      if (!hasDB()) return;
      try { await insert("practice_events", ev); }
      catch (e) { const q = local.get("ctet_practice_queue", []); q.push(ev); local.set("ctet_practice_queue", q); }
    },

    // All attempts for a student: database (if configured) merged with this browser's copies.
    async listAttempts(student) {
      const mine = this.attempts().filter(a => !student || a.student === student);
      if (!hasDB()) return { list: mine, source: "local" };
      try {
        const url = base() + "attempts?select=*&order=created_at.desc&limit=200" +
          (student ? "&student=eq." + encodeURIComponent(student) : "");
        const res = await fetch(url, { headers: headers() });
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
