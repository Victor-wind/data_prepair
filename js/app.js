// FBLA Data Science & AI Prep: single-page app with hash routing. No build step.
(function () {
  "use strict";
  const LETTERS = ["A", "B", "C", "D"];
  const SECONDS_PER_QUESTION = 30; // real test: 100 questions in 50 minutes
  const app = document.getElementById("app");
  let SETS = [], T = {}, ALL = [];
  const BY = {}; // uid -> question

  // ---------- Storage ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem("fbla:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("fbla:" + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem("fbla:" + k); } catch (e) {} },
  };
  const getProgress = () => store.get("progress", {}); // uid -> { tries, correct }
  const newSalt = () => 1 + Math.floor(Math.random() * 1e9);
  function practiceSalt() {
    let s = store.get("salt", null);
    if (!s) { s = newSalt(); store.set("salt", s); }
    return store.get("shuffle", true) ? s : 0;
  }

  // ---------- Utilities ----------
  const $ = (id) => document.getElementById(id);
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const pctOf = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const fmtTime = (s) => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const topicLabel = (k) => `${T[k].icon} ${T[k].name}`;
  const findSet = (k) => SETS.find((s) => s.key === k);
  function shuffle(a, rnd) {
    a = a.slice(); rnd = rnd || Math.random;
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function seeded(text) { // small seeded random generator
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => {
      h = (h + 0x6d2b79f5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Order in which a question's choices appear, as original letters. The same salt always
  // gives the same order. Answers are always stored as ORIGINAL letters. Salt 0 = no shuffle.
  function orderOf(q, salt) {
    if (!salt || q.choices.some((c) => /\bboth [A-D] and [A-D]\b/i.test(c))) return LETTERS;
    const last = (L) => /^(all|none) of the above/i.test(q.choices[LETTERS.indexOf(L)]);
    return shuffle(LETTERS.filter((L) => !last(L)), seeded(q.uid + ":" + salt)).concat(LETTERS.filter(last));
  }
  const shown = (q, salt, L) => LETTERS[orderOf(q, salt).indexOf(L)];

  let timer = null;
  const clearTimer = () => { clearInterval(timer); timer = null; };
  function wirePopover() {
    const b = $("palBtn"), p = $("palPop");
    if (!b) return;
    b.onclick = (e) => { e.stopPropagation(); p.hidden = !p.hidden; };
    document.onclick = (e) => { if (!p.contains(e.target)) p.hidden = true; };
  }

  // ---------- Router ----------
  function route() {
    clearTimer();
    document.onkeydown = document.onclick = null;
    const [path, qs] = location.hash.replace(/^#\/?/, "").split("?");
    const views = { practice: viewPractice, exam: viewExam, results: viewResults, guide: viewGuide, history: viewHistory };
    const name = views[path] ? path : "home";
    document.querySelectorAll(".nav a").forEach((a) => a.classList.toggle("active", a.dataset.route === (name === "results" ? "history" : name)));
    window.scrollTo(0, 0);
    (views[path] || viewHome)(new URLSearchParams(qs || ""));
  }

  // ---------- Shared pieces ----------
  const progressBar = (p) => `<div class="pbar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><div class="pbar-fill" style="width:${p}%"></div><span class="pbar-label">${p}%</span></div>`;
  function optionsHTML(q, salt, { selected, reveal, isStatic } = {}) {
    const Tag = isStatic ? "div" : "button";
    const compact = q.choices.every((c) => c.replace(/<[^>]+>/g, "").length <= 26);
    return `<div class="opts ${compact ? "two" : ""} ${reveal ? "revealed" : ""}" ${isStatic ? "" : 'role="radiogroup"'}>
      ${orderOf(q, salt).map((L, i) => {
        const st = reveal ? (L === q.answer ? "correct" : L === selected ? "wrong" : "dim") : L === selected ? "selected" : "";
        return `<${Tag} class="opt ${st}" data-letter="${L}" ${isStatic ? "" : `role="radio" aria-checked="${L === selected}"`} ${reveal && !isStatic ? "disabled" : ""}>
          <span class="opt-letter">${LETTERS[i]}</span><span class="opt-text">${q.choices[LETTERS.indexOf(L)]}</span>
          ${st === "correct" ? '<span class="opt-mark">✓</span>' : st === "wrong" ? '<span class="opt-mark">✗</span>' : ""}
        </${Tag}>`;
      }).join("")}</div>`;
  }
  const explainHTML = (q) => `<div class="explanation"><p>${q.explanation}</p>${q.details ? `<h3>Why this is the answer</h3><p>${q.details}</p>` : ""}</div>${q.note ? `<div class="key-note"><b>⚠️ Check this one.</b> ${q.note}</div>` : ""}`;
  const sourceOf = (q) => `${findSet(q.set).label} #${q.id}`;

  // ---------- Home ----------
  function viewHome() {
    const prog = getProgress(), hist = store.get("history", []);
    const setCard = (s) => {
      const tried = s.questions.filter((q) => prog[q.uid]).length;
      const ok = s.questions.filter((q) => prog[q.uid] && prog[q.uid].correct).length;
      const best = hist.filter((a) => a.mode === s.key).reduce((m, a) => Math.max(m, a.score), -1);
      return `<div class="panel set-card">
        <div class="set-top"><span class="pill pill-official">${s.source}</span></div>
        <h3>${s.name}</h3><p class="muted">${s.description}</p>
        <div class="set-stats"><span><b>${s.questions.length}</b> questions</span><span><b>${tried}</b> practiced</span><span><b>${ok}</b> solved</span><span>Best exam <b>${best < 0 ? "—" : `${best}/${s.questions.length}`}</b></span></div>
        <div class="set-actions"><a class="btn primary small" href="#/practice?set=${s.key}">Practice</a><a class="btn small" href="#/exam?mode=${s.key}">Timed test</a></div>
      </div>`;
    };
    app.innerHTML = `
      <section class="hero"><div class="hero-text">
        <p class="eyebrow">FBLA 2026–27 · High school objective test</p>
        <h1>Get ready for <span class="accent">Data Science &amp; AI</span></h1>
        <p class="lead">${ALL.length} practice questions with explanations, a study guide for all eight knowledge areas, and mock exams in the real test’s format.</p>
        <div class="cta"><a class="btn primary" href="#/exam">Take a mock exam</a><a class="btn" href="#/practice">Start practicing</a></div>
      </div></section>
      <section><h2>The real test</h2><div class="grid three">
        <div class="panel soft-a"><h3>100 questions</h3><p>All multiple choice, one point each.</p></div>
        <div class="panel soft-b"><h3>50 minutes</h3><p>About 30 seconds per question, so speed matters.</p></div>
        <div class="panel soft-d"><h3>No penalty for guessing</h3><p>Wrong answers cost nothing. Never leave a blank.</p></div>
      </div></section>
      <section><h2>Knowledge areas</h2><div class="grid topics">
        ${Object.entries(T).map(([k, t]) => `<a class="topic-tile" href="#/practice?topic=${k}"><span class="topic-icon">${t.icon}</span><span class="topic-name">${t.name}</span><span class="topic-count">${t.examCount} on the real test · ${ALL.filter((q) => q.topic === k).length} to practice</span></a>`).join("")}
      </div></section>
      <section><h2>Question sets</h2><div class="grid sets">${SETS.map(setCard).join("")}</div></section>`;
  }

  // ---------- Practice ----------
  function viewPractice(params) {
    const setKey = findSet(params.get("set")) ? params.get("set") : "all";
    const topic = T[params.get("topic")] ? params.get("topic") : "all";
    const filter = params.get("filter") || "all";
    const prog = getProgress(), salt = practiceSalt();
    const inSet = ALL.filter((q) => setKey === "all" || q.set === setKey);
    const scope = inSet.filter((q) => topic === "all" || q.topic === topic);
    const wanted = params.get("q");
    // Keep the linked question in the list even if it was just answered (it may no longer match the filter).
    const list = scope.filter((q) => q.uid === wanted || (filter === "new" ? !prog[q.uid] : filter === "wrong" ? prog[q.uid] && !prog[q.uid].correct : true));
    const link = (o) => {
      const p = new URLSearchParams();
      Object.entries({ set: setKey, topic, filter, ...o }).forEach(([k, v]) => { if (v && v !== "all") p.set(k, v); });
      return "#/practice" + (p.toString() ? "?" + p : "");
    };
    const at = Math.max(0, list.findIndex((q) => q.uid === wanted));
    const q = list[at], prev = list[at - 1], next = list[at + 1];
    const ok = scope.filter((x) => prog[x.uid] && prog[x.uid].correct).length;
    const bad = scope.filter((x) => prog[x.uid] && !prog[x.uid].correct).length;
    const opt = (v, cur, text) => `<option value="${v}" ${v === cur ? "selected" : ""}>${text}</option>`;
    const areaCounts = Object.keys(T).map((k) => [k, inSet.filter((x) => x.topic === k).length]).filter(([k, n]) => n || k === topic);

    app.innerHTML = `
      <div class="filters">
        <label class="select"><select id="setSel" aria-label="Question set">${opt("all", setKey, `All sets (${ALL.length})`)}${SETS.map((s) => opt(s.key, setKey, `${s.label} (${s.questions.length})`)).join("")}</select></label>
        <label class="select"><select id="topicSel" aria-label="Knowledge area">${opt("all", topic, `All knowledge areas (${inSet.length})`)}${areaCounts.map(([k, n]) => opt(k, topic, `${topicLabel(k)} (${n})`)).join("")}</select></label>
        <div class="seg">${[["all", "All"], ["new", "Not tried"], ["wrong", "Missed"]].map(([k, l]) => `<a class="${k === filter ? "on" : ""}" href="${link({ filter: k })}">${l}</a>`).join("")}</div>
        <label class="toggle"><input type="checkbox" id="shuf" ${salt ? "checked" : ""}> Shuffle choices</label>
      </div>
      <div class="panel status">
        ${progressBar(pctOf(ok + bad, scope.length))}
        <div class="status-mid">${q ? `Question ${at + 1} of ${list.length}` : "No questions"}</div>
        <div class="status-right"><span>Correct: <b>${ok}</b></span><span>Missed: <b>${bad}</b></span>
          <div class="pop-wrap"><button class="icon-btn" id="palBtn" title="All questions" aria-label="All questions">▦</button>
            <div class="popover" id="palPop" hidden><div class="pop-title">Jump to a question</div>
              <div class="palette">${list.map((x, i) => `<a class="pal ${!prog[x.uid] ? "" : prog[x.uid].correct ? "ok" : "bad"} ${i === at ? "current" : ""}" href="${link({ q: x.uid })}">${i + 1}</a>`).join("")}</div>
              <div class="pop-foot"><button class="linkish" id="rand">Random question</button><button class="linkish" id="reset">Reset progress</button></div>
            </div></div>
        </div>
      </div>
      ${!q ? `<div class="panel empty">${filter === "wrong" ? "No missed questions here." : "No questions match."} <a href="${link({ filter: "all" })}">Show all</a></div>` : `
      <div class="qa">
        <article class="panel q-panel"><header class="panel-head"><h2>${topicLabel(q.topic)}</h2><span class="muted small">${sourceOf(q)}</span></header><div class="stem"><p>${q.stem}</p></div></article>
        <article class="panel a-panel"><header class="panel-head"><h2>Choices</h2>${prog[q.uid] ? `<span class="pill ${prog[q.uid].correct ? "pill-ok" : "pill-bad"}">${prog[q.uid].correct ? "Solved before" : "Missed before"}</span>` : '<span class="muted small">Keys A–D, then Enter</span>'}</header>
          <div id="opts">${optionsHTML(q, salt)}</div>
          <div class="a-actions"><button class="btn soft" id="submit" disabled>Check answer</button><button class="linkish" id="reveal">Show solution</button></div>
        </article>
      </div>
      <div id="feedback" aria-live="polite"></div>
      <div class="q-nav">${prev ? `<a class="btn ghost" href="${link({ q: prev.uid })}">← Previous</a>` : "<span></span>"}${next ? `<a class="btn ghost" href="${link({ q: next.uid })}">Next →</a>` : "<span></span>"}</div>`}`;

    wirePopover();
    $("setSel").onchange = (e) => { location.hash = link({ set: e.target.value }); };
    $("topicSel").onchange = (e) => { location.hash = link({ topic: e.target.value }); };
    $("shuf").onchange = (e) => { store.set("shuffle", e.target.checked); route(); };
    $("rand").onclick = () => {
      const o = list.filter((x) => x !== q);
      if (o.length) location.hash = link({ q: o[Math.floor(Math.random() * o.length)].uid });
    };
    $("reset").onclick = () => {
      if (!confirm(`Clear practice progress for the ${plural(scope.length, "question")} in this selection?`)) return;
      const p = getProgress();
      scope.forEach((x) => delete p[x.uid]);
      store.set("progress", p); store.set("salt", newSalt()); route();
    };
    if (q) wirePractice(q, salt, next && link({ q: next.uid }));
  }

  function wirePractice(q, salt, nextHref) {
    let selected = null, done = false;
    const choose = (L) => {
      if (done) return;
      selected = L; $("submit").disabled = false;
      $("opts").querySelectorAll(".opt").forEach((b) => {
        const on = b.dataset.letter === L;
        b.classList.toggle("selected", on); b.setAttribute("aria-checked", on);
      });
    };
    const finish = (revealOnly) => {
      done = true;
      const ok = selected === q.answer;
      $("opts").innerHTML = optionsHTML(q, salt, { selected: revealOnly ? null : selected, reveal: true });
      if (!revealOnly) {
        const p = getProgress();
        p[q.uid] = { tries: ((p[q.uid] || {}).tries || 0) + 1, correct: ok };
        store.set("progress", p);
      }
      $("submit").hidden = $("reveal").hidden = true;
      $("feedback").innerHTML = `<div class="panel feedback ${revealOnly ? "" : ok ? "ok" : "bad"}">
        <div class="fb-title">${revealOnly ? "Solution" : ok ? "Correct!" : `Not quite. You chose ${shown(q, salt, selected)}.`} <span class="muted">The answer is <b>${shown(q, salt, q.answer)}</b>.</span></div>
        ${explainHTML(q)}<div class="fb-actions">${q.next ? '<button class="btn" id="harder">Try a harder one</button>' : ""}${nextHref ? `<a class="btn primary" href="${nextHref}">Next question →</a>` : ""}</div></div>
        <div id="harderBox"></div>`;
      if (q.next) $("harder").onclick = () => openHarder(q.next);
      $("feedback").scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    // The harder follow-up is extra practice: it is graded on the spot and not counted in progress.
    let answerHarder = null;
    const openHarder = (h) => {
      $("harder").hidden = true;
      $("harderBox").innerHTML = `<div class="panel harder"><header class="panel-head"><h2>A harder one</h2><span class="muted small">Extra practice, not scored</span></header>
        <div class="stem"><p>${h.stem}</p></div><div id="hOpts">${optionsHTML(h, salt)}</div><div id="hFeedback"></div></div>`;
      answerHarder = (L) => {
        answerHarder = null;
        $("hOpts").innerHTML = optionsHTML(h, salt, { selected: L, reveal: true });
        $("hFeedback").innerHTML = `<div class="feedback inline"><div class="fb-title">${L === h.answer ? "Correct!" : `Not quite. You chose ${shown(h, salt, L)}.`} <span class="muted">The answer is <b>${shown(h, salt, h.answer)}</b>.</span></div><div class="explanation"><p>${h.explanation}</p></div></div>
          ${nextHref ? `<div class="fb-actions"><a class="btn primary" href="${nextHref}">Next question →</a></div>` : ""}`;
        $("hFeedback").scrollIntoView({ behavior: "smooth", block: "nearest" });
      };
      $("hOpts").querySelectorAll(".opt").forEach((b) => (b.onclick = () => answerHarder && answerHarder(b.dataset.letter)));
      $("harderBox").scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    $("opts").querySelectorAll(".opt").forEach((b) => (b.onclick = () => choose(b.dataset.letter)));
    $("submit").onclick = () => selected && finish(false);
    $("reveal").onclick = () => finish(true);
    document.onkeydown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /^(input|select|textarea)$/i.test(e.target.tagName)) return;
      const i = LETTERS.indexOf(e.key.toUpperCase());
      if (i >= 0 && answerHarder) answerHarder(orderOf(q.next, salt)[i]);
      else if (i >= 0) choose(orderOf(q, salt)[i]);
      else if (e.key === "Enter" && !(done && /^(A|BUTTON)$/.test(e.target.tagName)) && e.target.tagName !== "A") {
        if (!done && selected) { e.preventDefault(); finish(false); }
        else if (done && nextHref) { e.preventDefault(); location.hash = nextHref; }
      }
    };
  }

  // ---------- Exam ----------
  // "real" = a fresh random mix with the real test's number of questions per area.
  function drawReal() {
    const seen = new Set(), out = [];
    Object.entries(T).forEach(([k, t]) => {
      let n = t.examCount;
      shuffle(ALL.filter((q) => q.topic === k)).forEach((q) => {
        const id = q.stem.toLowerCase().replace(/\W+/g, " "); // some tests repeat a question
        if (n > 0 && !seen.has(id)) { seen.add(id); out.push(q.uid); n--; }
      });
    });
    return shuffle(out);
  }
  const modeName = (m) => (m === "real" ? "Real-format mock exam" : findSet(m) ? findSet(m).name : m);

  function viewExam(params) {
    const ex = store.get("exam", null);
    if (ex && ex.order.every((u) => BY[u])) return ex.endsAt <= Date.now() ? submitExam(true) : runExam(ex);
    store.del("exam");
    const realN = Object.values(T).reduce((s, t) => s + t.examCount, 0);
    const modes = [["real", realN, "A new random mix every time, with the real test’s number of questions from each knowledge area."]]
      .concat(SETS.map((s) => [s.key, s.questions.length, s.description]));
    const want = modes.some((m) => m[0] === params.get("mode")) ? params.get("mode") : "real";
    app.innerHTML = `
      <div class="page-head"><h1>Mock exam</h1><p class="muted">Same pace as the real test: ${SECONDS_PER_QUESTION} seconds per question.</p></div>
      <div class="panel intro">
        ${modes.map(([k, n, d]) => `<label class="mode"><input type="radio" name="mode" value="${k}" ${k === want ? "checked" : ""}><span><b>${modeName(k)}</b> <span class="muted small">${n} questions · ${(n * SECONDS_PER_QUESTION) / 60} minutes. ${d}</span></span></label>`).join("")}
        <h3>Before you start</h3>
        <ul><li>You can skip around, change answers and flag questions.</li><li>The exam submits itself when time runs out. Refreshing keeps your answers, but the clock keeps running.</li><li>Like the real test, you may use one sheet of scratch paper and an on-screen calculator.</li></ul>
        <div class="a-actions left"><button class="btn primary big" id="start">Start exam</button></div>
      </div>`;
    $("start").onclick = () => {
      const mode = document.querySelector("[name=mode]:checked").value;
      const order = mode === "real" ? drawReal() : findSet(mode).questions.map((q) => q.uid);
      const now = Date.now();
      const e = { mode, order, salt: newSalt(), startedAt: now, endsAt: now + order.length * SECONDS_PER_QUESTION * 1000, answers: {}, flags: {}, cur: 0 };
      store.set("exam", e); window.scrollTo(0, 0); runExam(e);
    };
  }

  function runExam(ex) {
    const n = ex.order.length, save = () => store.set("exam", ex);
    const go = (i) => { if (i >= 0 && i < n) { ex.cur = i; save(); draw(); window.scrollTo(0, 0); } };
    const pick = (L) => { ex.answers[ex.order[ex.cur]] = L; save(); draw(); };
    function draw() {
      const q = BY[ex.order[ex.cur]], done = Object.keys(ex.answers).length, flagged = Object.keys(ex.flags).length;
      app.innerHTML = `
        <div class="panel status sticky">${progressBar(pctOf(done, n))}
          <div class="status-mid">Question ${ex.cur + 1} of ${n}</div>
          <div class="status-right"><span class="timer" id="timer"></span>
            <div class="pop-wrap"><button class="icon-btn" id="palBtn" title="All questions" aria-label="All questions">▦</button>
              <div class="popover" id="palPop" hidden><div class="pop-title">${done}/${n} answered · ${flagged} flagged</div>
                <div class="palette">${ex.order.map((u, i) => `<button class="pal ${ex.answers[u] ? "answered" : ""} ${ex.flags[u] ? "flagged" : ""} ${i === ex.cur ? "current" : ""}" data-i="${i}">${i + 1}</button>`).join("")}</div></div></div>
            <button class="btn primary small" id="submitExam">Submit</button></div>
        </div>
        <div class="qa">
          <article class="panel q-panel"><header class="panel-head"><h2>Question ${ex.cur + 1}</h2><button class="flag ${ex.flags[q.uid] ? "on" : ""}" id="flag">${ex.flags[q.uid] ? "🚩 Flagged" : "⚐ Flag"}</button></header><div class="stem"><p>${q.stem}</p></div></article>
          <article class="panel a-panel"><header class="panel-head"><h2>Choices</h2>${ex.answers[q.uid] ? '<button class="linkish" id="clear">Clear</button>' : '<span class="muted small">Keys A–D, ← →</span>'}</header>
            ${optionsHTML(q, ex.salt, { selected: ex.answers[q.uid] })}
            <div class="a-actions split"><button class="btn ghost" id="prev" ${ex.cur ? "" : "disabled"}>← Previous</button><button class="btn soft" id="next" ${ex.cur === n - 1 ? "disabled" : ""}>Next →</button></div></article>
        </div>`;
      wirePopover();
      app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => pick(b.dataset.letter)));
      app.querySelectorAll(".pal").forEach((b) => (b.onclick = () => go(+b.dataset.i)));
      if ($("clear")) $("clear").onclick = () => { delete ex.answers[q.uid]; save(); draw(); };
      $("flag").onclick = () => { if (ex.flags[q.uid]) delete ex.flags[q.uid]; else ex.flags[q.uid] = 1; save(); draw(); };
      $("prev").onclick = () => go(ex.cur - 1);
      $("next").onclick = () => go(ex.cur + 1);
      $("submitExam").onclick = () => {
        const left = n - done;
        if (confirm(`Submit your exam now?${left ? `\n\n${plural(left, "question")} left blank. Guessing costs nothing.` : ""}${flagged ? `\n${flagged} flagged.` : ""}`)) submitExam(false);
      };
      showTime();
    }
    function showTime() {
      const rem = (ex.endsAt - Date.now()) / 1000, el = $("timer");
      if (el) { el.textContent = fmtTime(rem); el.classList.toggle("warn", rem < 300); }
      return rem;
    }
    clearTimer();
    timer = setInterval(() => { if (showTime() <= 0) submitExam(true); }, 1000);
    document.onkeydown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const i = LETTERS.indexOf(e.key.toUpperCase());
      if (i >= 0) pick(orderOf(BY[ex.order[ex.cur]], ex.salt)[i]);
      else if (e.key === "ArrowRight") go(ex.cur + 1);
      else if (e.key === "ArrowLeft") go(ex.cur - 1);
    };
    draw();
  }

  function submitExam(timedOut) {
    clearTimer(); document.onkeydown = null;
    const ex = store.get("exam", null);
    if (!ex) return route();
    const at = {
      id: Date.now(), mode: ex.mode, order: ex.order, salt: ex.salt, answers: ex.answers, timedOut,
      score: ex.order.filter((u) => ex.answers[u] === BY[u].answer).length, total: ex.order.length,
      seconds: Math.round((Math.min(Date.now(), ex.endsAt) - ex.startedAt) / 1000),
    };
    store.set("history", [at].concat(store.get("history", [])).slice(0, 20));
    store.del("exam");
    location.hash = "#/results?id=" + at.id;
  }

  // ---------- Results ----------
  const topicBars = (rows) => `<div class="topic-bars">${rows.map(([k, ok, n]) => {
    const p = pctOf(ok, n);
    return `<a class="tbar" href="#/practice?topic=${k}"><span class="tbar-name">${topicLabel(k)}</span><span class="tbar-track"><span class="tbar-fill ${p >= 80 ? "hi" : p >= 50 ? "mid" : "lo"}" style="width:${p}%"></span></span><span class="tbar-val">${ok}/${n}</span></a>`;
  }).join("")}</div>`;

  function viewResults(params) {
    const hist = store.get("history", []);
    const at = hist.find((a) => a.id === +params.get("id")) || hist[0];
    if (!at) { app.innerHTML = '<div class="panel empty">No exam results yet. <a href="#/exam">Take a mock exam</a>.</div>'; return; }
    const qs = at.order.map((u) => BY[u]).filter(Boolean);
    const right = (q) => at.answers[q.uid] === q.answer;
    const areas = Object.keys(T).map((k) => { const a = qs.filter((q) => q.topic === k); return [k, a.filter(right).length, a.length]; })
      .filter((r) => r[2]).sort((a, b) => a[1] / a[2] - b[1] / b[2]);
    const all = params.get("show") === "all", rows = qs.filter((q) => all || !right(q));
    const stat = (v, l) => `<div class="stat"><span class="stat-num">${v}</span><span class="stat-label">${l}</span></div>`;
    const item = (q) => {
      const g = at.answers[q.uid];
      return `<details class="panel review ${right(q) ? "ok" : "bad"}"><summary><span class="review-icon">${right(q) ? "✅" : "❌"}</span><span class="review-title">Question ${at.order.indexOf(q.uid) + 1} <span class="muted">· ${T[q.topic].name}</span></span><span class="review-ans">${g ? `You: <b>${shown(q, at.salt, g)}</b>` : "<i>blank</i>"} · Answer: <b>${shown(q, at.salt, q.answer)}</b></span></summary>
        <div class="review-body"><div class="stem"><p>${q.stem}</p></div>${optionsHTML(q, at.salt, { selected: g, reveal: true, isStatic: true })}<div class="feedback inline">${explainHTML(q)}<p class="muted small">${sourceOf(q)}</p></div></div></details>`;
    };
    app.innerHTML = `
      <div class="page-head"><h1>Exam results</h1><p class="muted">${modeName(at.mode)} · ${new Date(at.id).toLocaleString()}${at.timedOut ? " · time ran out" : ""}</p></div>
      <div class="panel result-top"><div class="score-ring" style="--p:${pctOf(at.score, at.total)}"><div><span class="big-num">${at.score}</span><span class="muted">/ ${at.total}</span></div></div>
        <div class="result-meta">${stat(pctOf(at.score, at.total) + "%", "Score")}${stat(fmtTime(at.seconds), "Time used")}${stat(at.total - Object.keys(at.answers).length, "Left blank")}</div></div>
      <section><h2>By knowledge area</h2><div class="panel">${topicBars(areas)}<p class="muted small">Weakest areas come first. Select one to practice it.</p></div></section>
      <section><div class="row-between"><h2>Review</h2><div class="seg"><a class="${all ? "" : "on"}" href="#/results?id=${at.id}">Missed (${at.total - at.score})</a><a class="${all ? "on" : ""}" href="#/results?id=${at.id}&show=all">All ${at.total}</a></div></div>
        ${rows.map(item).join("") || '<div class="panel empty">Perfect score. Nothing to review.</div>'}
      </section>
      <div class="a-actions"><a class="btn primary" href="#/exam">Take another exam</a><a class="btn ghost" href="#/history">My progress</a></div>`;
  }

  // ---------- Progress ----------
  function viewHistory() {
    const hist = store.get("history", []), prog = getProgress();
    const solved = Object.keys(T).map((k) => { const a = ALL.filter((q) => q.topic === k); return [k, a.filter((q) => prog[q.uid] && prog[q.uid].correct).length, a.length]; });
    app.innerHTML = `
      <div class="page-head"><h1>My progress</h1><p class="muted">Saved only in this browser.</p></div>
      <section><h2>Mock exams</h2>${hist.length ? `<div class="panel"><div class="table-scroll"><table class="data wide"><thead><tr><th>Date</th><th>Exam</th><th>Score</th><th>Time</th><th></th></tr></thead><tbody>
        ${hist.map((a) => `<tr><td>${new Date(a.id).toLocaleString()}</td><td>${modeName(a.mode)}</td><td><b>${a.score}</b>/${a.total} (${pctOf(a.score, a.total)}%)</td><td>${fmtTime(a.seconds)}</td><td><a href="#/results?id=${a.id}">Review →</a></td></tr>`).join("")}</tbody></table></div><button class="linkish" id="clearHist">Clear exam history</button></div>` : '<div class="panel empty">No attempts yet. <a href="#/exam">Take your first mock exam</a>.</div>'}</section>
      <section><h2>Practice questions solved</h2><div class="panel">${topicBars(solved)}</div></section>`;
    if ($("clearHist")) $("clearHist").onclick = () => { if (confirm("Delete all exam attempts?")) { store.del("history"); route(); } };
  }

  // ---------- Study guide ----------
  function viewGuide() {
    app.innerHTML = `
      <div class="page-head"><h1>Study guide</h1><p class="muted">Short notes based on the objectives in FBLA’s 2026–27 study guide.</p></div>
      <nav class="toc">${Object.keys(T).map((k) => `<a href="#/guide" data-jump="g-${k}">${topicLabel(k)}</a>`).join("")}</nav>
      ${Object.entries(T).map(([k, t]) => `<section class="panel guide" id="g-${k}"><h2>${topicLabel(k)} <span class="muted small">· ${t.examCount} questions on the real test</span></h2>${window.GUIDE[k] || ""}<p class="practice-links"><a href="#/practice?topic=${k}">Practice this area →</a></p></section>`).join("")}`;
    app.querySelectorAll("[data-jump]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); $(a.dataset.jump).scrollIntoView({ behavior: "smooth" }); }));
  }

  // ---------- Start ----------
  const applyTheme = (t) => { document.documentElement.dataset.theme = t; };
  applyTheme(store.get("theme", "light"));
  $("theme").onclick = () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; store.set("theme", t); applyTheme(t); };
  $("burger").onclick = () => document.body.classList.toggle("nav-open");
  document.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("nav-open")));

  (async function () {
    app.innerHTML = '<div class="panel empty">Loading questions…</div>';
    try {
      const bank = await window.loadQuestionBank();
      SETS = bank.sets; T = bank.topics;
      ALL = SETS.flatMap((s) => s.questions);
      ALL.forEach((q) => (BY[q.uid] = q));
      window.addEventListener("hashchange", route);
      route();
    } catch (e) {
      console.error(e);
      app.innerHTML = `<div class="panel load-error"><h2>Couldn’t load the questions</h2><p>${e.message}</p>${location.protocol === "file:" ? "<p>Browsers don’t let a page opened as a file read the spreadsheet. Double-click <b>preview.bat</b> in the project folder instead.</p>" : ""}</div>`;
    }
  })();
})();
