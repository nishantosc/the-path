// Immersive mode: one step of a lesson on screen at a time, read aloud, with things to try in between.
// Opens over the page at #i-<lesson>. The document view is untouched and one key away.
(() => {
  const KEY = "the-path-immersive", V = window.PathVoice, el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const D = { voice: true, auto: false, size: 1, pos: {} }; let ST = { ...D }; try { ST = { ...D, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch (e) {}
  // Another tab may have moved on in other lessons: for each lesson the newer position wins.
  const save = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || "{}").pos || {}; Object.keys(o).forEach((k) => { if (!ST.pos[k] || (o[k].t || 0) > (ST.pos[k].t || 0)) ST.pos[k] = o[k]; }); } catch (e) {} try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} };
  const SV = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const IC = { x: SV('<path d="M6 6l12 12M18 6L6 18"/>'), vol: SV('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/>'), mute: SV('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'), auto: SV('<path d="M5 5.5v13l8-6.5zM14 5.5v13l6-6.5z"/>'), book: SV('<path d="M4 5.5C7 4 10 4.500 12 6c2-1.500 5-2 8-.5V19c-3-1.500-6-1-8 .5-2-1.500-5-2-8-.5zM12 6v13.500"/>'), ask: SV('<path d="M12 3.500l1.900 5.100 5.100 1.900-5.100 1.900L12 17.500l-1.900-5.100L5 10.500l5.100-1.900zM18.500 16l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z"/>'), note: SV('<path d="M5 19l1-4L16.500 4.500l3 3L9 18z"/><path d="M14 7l3 3"/>'), dn: SV('<path d="M6 9.500l6 6 6-6"/>') };
  let C = null, R = null; // C: page helpers from index.html. R: the open lesson.

  const inline = (t) => window.marked.parseInline(String(t || ""));
  // AI answers are untrusted text: raw HTML is escaped, and only web links survive.
  // Some answers wrap math in dollar signs ($O(1)$). Show it as plain text, but leave code and prices ($5 and $6) alone.
  const noTex = (t) => t.split(/(```[\s\S]*?(?:```|$)|`[^`\n]*`)/).map((x, i) => (i % 2 ? x : x.replace(/\$([^\s$](?:[^$\n]{0,58}[^\s$])?)\$(?!\d)/g, "$1"))).join("");
  function safeMd(t) { const m = new window.marked.Marked({ renderer: { html: (h) => C.esc(typeof h === "string" ? h : h.text || h.raw || "") } }); const x = document.createElement("template"); x.innerHTML = m.parse(noTex(String(t))); x.content.querySelectorAll("a").forEach((a) => { if (!/^https?:/i.test(a.getAttribute("href") || "")) a.removeAttribute("href"); else { a.target = "_blank"; a.rel = "noopener noreferrer"; } }); x.content.querySelectorAll("img").forEach((i) => i.remove()); return x.innerHTML; }

  async function open(id, at) {
    if (R && R.id === id) { if (at != null && at !== R.i) show(at); return; }
    if (R) close(true);
    const virt = window.PathPractice.session(id, C, ST), l = virt ? virt.l : C.lessonOf(id), root = el("div", "im"); root.style.setProperty("--fs", ST.size); root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Immersive lesson: " + l.title);
    root.innerHTML = `<div class="im-main"><header class="im-top"><button type="button" class="im-ic" data-a="close" aria-label="Close lesson" title="Close (Esc)">${IC.x}</button><button type="button" class="im-title" data-a="map" aria-expanded="false" title="Sections"><span></span>${IC.dn}</button><button type="button" class="im-ic" data-a="voice"></button><button type="button" class="im-ic" data-a="auto" title="Hands-free: moves on by itself when the voice finishes">${IC.auto}</button><button type="button" class="im-ic" data-a="note" aria-label="Add your own note (N)" title="Add a note (N)">${IC.note}</button><button type="button" class="im-ic" data-a="read" aria-label="Open the full page beside this (R)" title="Reader (R)">${IC.book}</button><button type="button" class="im-ic" data-a="ask" aria-label="Ask about this step (A)" title="Ask (A)">${IC.ask}</button></header><div class="im-dash" aria-hidden="true"></div><nav class="im-map" hidden aria-label="Sections of this lesson"></nav><div class="im-stage" tabindex="-1"><div class="im-col"><p class="loading">Getting your lesson ready…</p></div></div><footer class="im-foot"><button type="button" class="im-btn" data-a="back">Back</button><span class="im-where"></span><button type="button" class="im-btn prime" data-a="next">Continue</button></footer></div><aside class="im-side" hidden aria-label="Reader and Ask"><div class="im-sh"><div role="tablist"><button type="button" role="tab" data-tab="read">Reader</button><button type="button" role="tab" data-tab="ask">Ask</button></div><button type="button" class="im-ic" data-a="side" aria-label="Close this pane">${IC.x}</button></div><div class="im-sb md" data-pane="read"></div><div class="im-sb" data-pane="ask" hidden></div></aside><div class="im-sr" aria-live="polite"></div>`;
    document.body.append(root); document.body.classList.add("im-on");
    const me = (R = { id, l, root, i: -1, t0: Date.now(), focus: document.activeElement, w: null, side: "", chat: [] }); q(".im-title span").textContent = l.title; root.addEventListener("click", onClick); paintTop();
    if (virt) { q('[data-a="read"]').hidden = true; q('[data-tab="read"]').hidden = true; q('[data-a="note"]').hidden = true; }
    try {
      const J = (u) => fetch(u, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (virt) { Object.assign(me, await virt.build(J), { virt: true, text: "" }); if (R !== me) return; q(".im-dash").innerHTML = me.chaps.map(() => "<i><b></b></i>").join(""); show(0); return; }
      const [text, play, cards] = await Promise.all([C.fetchLesson(l.file), l.play ? J("play/" + id + ".json") : null, l.cards ? J("cards/" + id + ".json") : null]); if (R !== me) return;
      me.text = text; me.tokens = window.marked.lexer(C.fixDetails(text)); const B = window.PathSteps.build(me.tokens, play, cards && cards.cards);
      // Spaced and mixed on purpose: one question from an earlier lesson before the new one starts.
      const w = await window.PathPractice.warmup(id, C, ST, J); if (R !== me) return; if (w) { B.steps.splice(1, 0, { ...w, chap: 0, h: B.steps[0].h }); B.chaps[0].n++; me.wu = 1; } Object.assign(me, B);
    } catch (e) { if (R === me) q(".im-col").innerHTML = `<p class="loading">This lesson couldn't be loaded. Go back and try again.</p>`; return; }
    q(".im-dash").innerHTML = me.chaps.map(() => "<i><b></b></i>").join("");
    const p = ST.pos[id]; let start = at; if (start == null) start = p ? resume(me, p) : 0;
    show(start);
  }
  // Lessons gain steps over time. If the count changed since last visit, go back to the same section instead of the same number.
  function resume(me, p) {
    const wu = me.wu || 0; if (p.n === me.steps.length - wu) return p.i < p.n - 1 ? p.i + (p.i ? wu : 0) : 0;
    const c = p.c ? me.chaps.findIndex((x) => x.title === p.c) : -1; return c < 0 || p.c === "Done" ? 0 : me.steps.findIndex((s) => s.chap === c);
  }
  const q = (s) => R.root.querySelector(s);
  function close(quiet) { if (!R) return; window.PathNotes.flush(); const r = R; if (r.w && r.w.stop) r.w.stop(); V.stop(); clearTimeout(r.tm); R = null; r.root.remove(); document.body.classList.remove("im-on"); if (!quiet && r.focus && r.focus.isConnected) r.focus.focus({ preventScroll: true }); }
  // Closing goes back to the page you came from. Opened from a link or from another lesson's document: this lesson as a document.
  const leave = () => { const b = window.PathShell.last(); location.hash = R.virt ? b || "labs" : !b || b.startsWith("#l-") ? "l-" + R.id : b; };

  // ---------- One step ----------
  // A section reads as one page: its title appears once, and each Continue adds the next part below the last.
  const isText = (k) => !!R.steps[k] && R.steps[k].kind === "text";
  const joins = (k) => isText(k) && isText(k - 1) && (R.steps[k].h === R.steps[k - 1].h || (R.steps[k].depth === 4 && R.steps[k].chap === R.steps[k - 1].chap));
  const pageStart = (k) => { while (joins(k)) k--; return k; };
  function part(k) {
    const s = R.steps[k], b = R.steps[k - 1], first = !joins(k), p = el("section", "im-part"); p.dataset.k = k;
    if (first && s.crumb && !(b && (b.crumb === s.crumb || b.title === s.crumb))) p.append(el("p", "im-crumb", C.esc(s.crumb)));
    if (first || b.h !== s.h) p.append(el(first ? "h2" : "h3", first ? "im-h" : "im-h im-h3", inline(s.md || s.title)));
    p.append(prose(s.units)); return p;
  }
  function prose(units) { const b = el("div", "md im-body"); b.innerHTML = html(units.flatMap((u) => u.tokens)); C.decorate(b); C.highlight(b); C.links(b); b.querySelectorAll("table").forEach((t) => { const w = el("div", "im-tw"); t.replaceWith(w); w.append(t); }); return b; }
  // Puts the new part about a third of the way down, so the end of what you just read stays in view.
  function bringUp(p, smooth) { const st = q(".im-stage"), H = st.clientHeight, up = p.getBoundingClientRect().top - st.getBoundingClientRect().top + st.scrollTop; st.scrollTo({ top: up + p.offsetHeight < H - 16 ? 0 : up - Math.min(H * 0.32, Math.max(20, H - p.offsetHeight - 40)), behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" }); }
  const html = (tokens) => window.marked.parser(tokens);
  function show(i, dir = 1) {
    const r = R; if (!r.steps) return; window.PathNotes.flush(); i = Math.max(0, Math.min(r.steps.length - 1, i)); if (r.w && r.w.stop) r.w.stop(); V.stop(); clearTimeout(r.tm);
    const s = r.steps[i], was = r.i; r.i = i; r.w = null; r.solved = s.kind !== "play"; toggleMap(false);
    if (!r.virt) { const wu = r.wu || 0; const o = ST.pos[r.id], now = Date.now(); if (r.spent == null) r.spent = o ? o.s ?? 1e6 : 0; if (was >= 0) r.spent += Math.min(9e4, now - r.at); r.at = now; ST.pos[r.id] = { s: r.spent, i: i > 0 ? i - wu : 0, n: r.steps.length - wu, c: r.chaps[s.chap].title, t: Date.now() }; save(); }
    const from = s.kind === "text" ? pageStart(i) : -1, old = q(".im-col"), same = from >= 0 && was >= 0 && old.dataset.page === String(from), col = same ? old : el("div", "im-col k-" + s.kind); col.style.setProperty("--dy", dir < 0 ? "-14px" : "14px");
    if (from >= 0) {
      col.dataset.page = from; [...col.children].forEach((p) => +p.dataset.k > i && p.remove()); const have = col.lastChild ? +col.lastChild.dataset.k + 1 : from;
      for (let k = have; k <= i; k++) { const p = part(k); if (same) p.classList.add("new"); col.append(p); window.PathNotes.step(r, k, p); } col.classList.toggle("multi", i > from);
    } else if (s.kind === "play") {
      const it = s.item, viz = it.type === "viz", lb = it.type === "lab" ? window.PathLabs[it.lab] : it.type === "explore" ? window.PathScenes[it.scene] : null; col.innerHTML = `<p class="im-crumb">${s.warm ? "Warm-up from a finished lesson" : it.first ? "Try it first" : window.PathPlay.kinds[it.type]}${(s.warm || r.virt) && s.title ? ` · ${C.esc(s.title)}` : ""}</p>`;
      const head = it.title || (viz ? window.PathViz[it.algo].title : lb ? lb.title : ""); if (head) col.append(el("h2", "im-h", inline(head))); const lead = it.say || it.q || it.prompt || (lb && (lb.how || lb.say)); if (lead) { const p = el("p", "im-lead", inline(lead)); p.dataset.say = 1; col.append(p); }
      if (it.tokens) it.html = html(it.tokens); const host = el("div", "im-play p-" + it.type); col.append(host);
      const cx = { sfx: C.sfx, inline, md: C.md, highlight: C.highlight, say: (l) => (ST.voice ? V.say(l, { forceDevice: true }) : Promise.resolve(false)), hush: () => V.stop(), voiceOn: () => ST.voice, canAsk: () => !!V.key(), ask: (t) => { side("ask"); send(t); }, done: () => { if (R === r && r.i === i && !r.solved) { r.solved = true; foot(); } } };
      r.w = window.PathPlay[it.type](it, host, cx);
    } else if (s.kind === "end") { ending(col); }
    else {
      const body = prose(s.units);
      if (s.kind === "intro") { col.innerHTML = `<h1 class="im-h1">${inline(s.title)}</h1>`; opening(body); } else col.innerHTML = `<h2 class="im-h">${inline(s.md || s.title)}</h2>`;
      col.append(body);
      if (s.kind === "problem") { const p = (r.l.problems || [])[s.p - 1]; if (p) { const b = C.verdict(p, () => {}); const go = p.url ? `<a class="im-btn prime" href="${C.esc(p.url)}" target="_blank" rel="noopener">Open on ${C.esc(p.judge || "the judge")}</a>` : ""; const bar = el("div", "im-ide", `<p>This one belongs in your own IDE. Try it properly before opening a hint.</p>${go}`); bar.append(b); col.append(bar); } }
    }
    if (from < 0) window.PathNotes.step(r, i, col);
    if (window.PathPages.rest(was >= 0 && i > was)) (from >= 0 ? col.lastChild : col).append(window.PathPages.restNote());
    const stage = q(".im-stage"); if (!same) { stage.replaceChildren(col); stage.scrollTop = 0; } if (from >= 0 && (same || i > from)) i === from ? stage.scrollTo({ top: 0 }) : bringUp(col.lastChild, same); if (s.kind === "play") col.style.marginTop = Math.max(4, Math.min(stage.clientHeight * 0.09, (stage.clientHeight - 60 - col.offsetHeight) / 2)) + "px";
    if (was >= 0) C.sfx("flip"); paintDash(); foot(); if (r.side === "read") follow(was < 0); askChips();
    q(".im-sr").textContent = `Step ${i + 1} of ${r.steps.length}. ${s.title}`;
    if (!r.root.contains(document.activeElement) || document.activeElement === document.body || stage.contains(document.activeElement)) stage.focus({ preventScroll: true });
    speak(); ahead();
  }
  // The opening screen leads with what you'll be able to do; time, needs and uni module sit quietly below it.
  function opening(body) {
    body.querySelectorAll("blockquote p").forEach((p) => {
      const g = [...p.querySelectorAll("strong")].find((x) => /^you'll be able to/i.test(x.textContent.replace(/’/g, "'"))); if (!g) return;
      const goal = el("p", "im-goal", "You'll be able to "); let n = g.nextSibling; while (n) { const nx = n.nextSibling; goal.append(n); n = nx; } g.remove(); const last = p.lastChild; if (last && last.nodeType === 3) last.data = last.data.replace(/\s*·\s*$/, ""); body.prepend(goal);
    });
    body.querySelectorAll("blockquote").forEach((b) => { if (/^\s*(time|uni module)/i.test(b.textContent)) { b.classList.add("im-meta"); b.dataset.quiet = 1; } });
  }
  function ending(col) {
    if (R.virt) { window.PathPractice.ending(col, R, C); return; }
    const r = R, n = C.nextOf(r.id), done = C.isDone(r.id), probs = (r.l.problems || []).filter((p) => p.level === "core" && !C.solved(p.id));
    col.innerHTML = `<h1 class="im-h1">${done ? "Lesson finished" : "That's the whole lesson"}</h1><p class="im-lead" data-say="1">${probs.length ? `The reading is done. What makes it stick is solving: ${probs.length} core ${probs.length > 1 ? "problems are" : "problem is"} still waiting in your IDE.` : "Reading and core problems are both done. Nice work."}</p>`;
    if (probs.length) { const ul = el("ul", "im-probs"); probs.forEach((p) => { const k = r.l.problems.indexOf(p) + 1, st = r.steps.findIndex((s) => s.kind === "problem" && s.p === k), b = el("button", "", C.esc(p.name)); b.type = "button"; b.addEventListener("click", () => st >= 0 && show(st)); const li = el("li"); li.append(b); ul.append(li); }); col.append(ul); }
    const row = el("div", "im-row"); if (!done) { const b = el("button", "im-btn prime", "Mark lesson done"); b.type = "button"; b.addEventListener("click", () => { C.toggleDone(r.id); show(r.i); }); row.append(b); } if (n) { const b = el("button", "im-btn" + (done ? " prime" : ""), "Next: " + C.esc(C.lessonOf(n).title)); b.type = "button"; b.addEventListener("click", () => C.go(n)); row.append(b); } col.append(row); if (V.key()) teach(col, r);
  }

  // Teach it back: explaining a lesson in your own words, with feedback, is optional and stays out of the way of the buttons above.
  function teach(col, r) {
    const d = el("details", "im-teach"); d.innerHTML = `<summary>Teach it back</summary><p>A friend missed this lesson. Explain the main idea in two or three sentences, without looking back.</p><textarea rows="4" aria-label="Your explanation" placeholder="The idea is…"></textarea><div class="im-row"><button type="button" class="im-btn">Get feedback</button></div><div class="ask-a md" aria-live="polite"></div>`; col.append(d);
    const ta = d.querySelector("textarea"), b = d.querySelector("button"), out = d.querySelector(".ask-a"); ta.value = r.teach || ""; ta.addEventListener("input", () => (r.teach = ta.value)); d.open = !!r.teach;
    b.addEventListener("click", async () => {
      const v = ta.value.trim(); if (v.length < 15) { out.textContent = "Write a sentence or two first. Rough is fine."; ta.focus(); return; } b.disabled = true; out.innerHTML = '<span class="ask-dots"><i></i><i></i><i></i></span>';
      const sys = `A first-year computer science student has just finished a lesson and explains its main idea to a friend, from memory. Judge it against the lesson below. Reply in under 110 words, plain and warm, speaking to the student: first what they got right (be specific), then the one most important gap or mistake with the correct idea, then one short follow-up question a curious friend would ask. If there is no real mistake, say so honestly. Never invent praise. Write math as plain text; never use LaTeX or dollar signs.\n\nLesson: ${r.l.title}\n"""\n${r.text.slice(0, 24000)}\n"""`; let seen = 0;
      try { const t = await V.chat(sys, [{ role: "user", text: v }], (p) => { if (Date.now() - seen > 90) { seen = Date.now(); out.innerHTML = safeMd(p); } }); out.innerHTML = safeMd(t); C.highlight(out); b.textContent = "Check again"; } catch (e) { out.textContent = e.message; } b.disabled = false;
    });
  }

  // ---------- Voice ----------
  function blocksOf(col) {
    const out = [], add = (e, t) => { if (t && t.trim()) out.push({ el: e, text: t }); }; let code = false;
    col.querySelectorAll(":scope > .im-h, :scope > .im-h1, :scope > [data-say]").forEach((e) => add(e, e.textContent + (/[.?!:]$/.test(e.textContent.trim()) ? "" : ".")));
    const b = col.querySelector(":scope > .im-body"); if (b) for (const e of b.children) { if (e.matches("details,hr") || e.dataset.quiet) continue; if (e.matches("pre")) { if (!code) add(e, "Take a look at the code."); code = true; continue; } if (e.matches(".im-tw")) { add(e, "Follow the table row by row."); continue; } if (e.matches("ul,ol")) { [...e.children].forEach((li) => add(li, li.textContent + ".")); continue; } add(e, e.textContent); }
    return out;
  }
  async function speak() {
    R.root.classList.remove("im-blocked"); const r = R, i = r.i, col = [...q(".im-stage").querySelectorAll(".im-part")].pop() || q(".im-col"); if (!ST.voice) { paintTop(); return; }
    const ok = await V.say(blocksOf(col)); if (R !== r || r.i !== i || !ok || !ST.auto) return;
    const s = r.steps[i]; if (["play", "problem", "end"].includes(s.kind)) return; const code = col.querySelector("pre,.im-tw"); // time to actually look at code
    r.tm = setTimeout(() => { if (R === r && r.i === i && ST.auto && !document.hidden && !r.root.contains(document.activeElement?.closest?.("textarea,input"))) show(i + 1); }, code ? 9000 : 900);
  }
  function ahead() { const r = R, s = r.steps[r.i + 1]; if (!s || !ST.voice || V.engine() !== "studio" || !["text", "problem", "intro"].includes(s.kind)) return; let c; if (s.kind === "text") c = part(r.i + 1); else { c = el("div"); c.innerHTML = s.kind === "intro" ? `<h1 class="im-h1">${inline(s.title)}</h1>` : `<h2 class="im-h">${inline(s.md || s.title)}</h2>`; const b = prose(s.units); if (s.kind === "intro") opening(b); c.append(b); } V.prefetch(blocksOf(c)); }
  V.on({
    state: () => R && paintTop(),
    mark: (e) => { if (!R) return; const c = q(".im-col"); if (!c) return; c.querySelectorAll(".say").forEach((x) => x !== e && x.classList.remove("say")); c.classList.toggle("saying", !!e); if (e && !e.classList.contains("say")) { e.classList.add("say"); const st = q(".im-stage"), a = e.getBoundingClientRect(), b = st.getBoundingClientRect(); if (a.bottom > b.bottom - 20 || a.top < b.top) st.scrollBy({ top: a.top - b.top - 90, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); } },
    blocked: () => { if (R) { R.root.classList.add("im-blocked"); paintTop(); } },
    trouble: (e) => C && C.toast("🔈", "Studio voice is resting", `${e.message} Using your device's voice for now.`),
  });
  function paintTop() {
    if (!R) return; const v = q('[data-a="voice"]'), blocked = R.root.classList.contains("im-blocked"), on = ST.voice; v.innerHTML = on ? IC.vol : IC.mute; v.setAttribute("aria-pressed", String(on)); v.classList.toggle("on", on); v.classList.toggle("live", V.isOn() && !V.isPaused());
    v.setAttribute("aria-label", blocked ? "Tap to start the voice" : on ? "Turn the voice off (V)" : "Read each step aloud (V)"); v.title = v.getAttribute("aria-label"); const a = q('[data-a="auto"]'); a.setAttribute("aria-pressed", String(ST.auto)); a.setAttribute("aria-label", "Hands-free: move on when the voice finishes"); a.classList.toggle("on", ST.auto);
    ["read", "ask"].forEach((k) => { const b = q(`[data-a="${k}"]`); b.classList.toggle("on", R.side === k); b.setAttribute("aria-pressed", String(R.side === k)); });
  }
  function toggleVoice() { if (R.root.classList.contains("im-blocked")) { R.root.classList.remove("im-blocked"); ST.voice = true; save(); speak(); return; } ST.voice = !ST.voice; if (!ST.voice) { ST.auto = false; V.stop(); clearTimeout(R.tm); } else speak(); save(); paintTop(); }

  // ---------- Frame: progress, sections, buttons ----------
  function paintDash() { const r = R; let k = 0; q(".im-dash").querySelectorAll("b").forEach((b, c) => { const n = r.chaps[c].n; b.style.transform = `scaleX(${Math.max(0, Math.min(1, (r.i + 1 - k) / n))})`; b.parentElement.style.flexGrow = Math.sqrt(n); k += n; }); }
  function foot() { const r = R, s = r.steps[r.i]; q('[data-a="back"]').disabled = r.i === 0; const n = q('[data-a="next"]'), end = s.kind === "end"; n.hidden = end; n.textContent = s.kind === "problem" ? "Later, continue" : r.solved ? "Continue" : "Skip"; n.classList.toggle("prime", r.solved && s.kind !== "problem"); const c = r.chaps[s.chap], first = r.steps.findIndex((x) => x.chap === s.chap); q(".im-where").textContent = `${c.title} · ${r.i - first + 1} of ${c.n}`; window.PathStudy.paint(); }
  function setSize(d) { const S = [0.9, 1, 1.12, 1.25], k = S.indexOf(ST.size); ST.size = S[Math.max(0, Math.min(3, (k < 0 ? 1 : k) + d))]; save(); R.root.style.setProperty("--fs", ST.size); }
  function toggleMap(on) { const m = q(".im-map"), b = q('[data-a="map"]'); on = on ?? m.hidden; if (on && R.steps) { const cur = R.steps[R.i].chap; m.innerHTML = R.chaps.map((c, k) => { const f = R.steps.findIndex((s) => s.chap === k); return `<button type="button" data-step="${f}" class="${k === cur ? "on" : k < cur ? "past" : ""}"${k === cur ? ' aria-current="step"' : ""}><span>${C.esc(c.title)}</span><s>${c.n}</s></button>`; }).join("") + `<div class="im-size"><span>Text size</span><button type="button" data-size="-1" aria-label="Smaller text">A−</button><button type="button" data-size="1" aria-label="Larger text">A+</button></div><button type="button" data-open="timer"><span>Focus timer</span><s>T</s></button>${R.virt ? "" : `<a class="im-doc" href="#l-${R.id}">Open as a document</a>`}`; } m.hidden = !on; b.setAttribute("aria-expanded", String(on)); if (on) (m.querySelector(".on") || m.firstChild)?.focus(); }
  const next = () => { if (R.i < R.steps.length - 1) show(R.i + 1); }, back = () => show(R.i - 1, -1);

  // ---------- Side pane ----------
  function side(tab) { const r = R, p = q(".im-side"); if (!tab || (r.side === tab && !p.hidden)) { p.hidden = true; r.side = ""; r.root.classList.remove("with-side"); paintTop(); q(".im-stage").focus({ preventScroll: true }); return; } r.side = tab; p.hidden = false; r.root.classList.add("with-side"); p.querySelectorAll("[data-pane]").forEach((x) => (x.hidden = x.dataset.pane !== tab)); p.querySelectorAll("[data-tab]").forEach((x) => x.setAttribute("aria-selected", String(x.dataset.tab === tab))); if (tab === "read") { fillRead(); window.PathNotes.attach(q('[data-pane="read"]'), r.id); follow(true); } else { drawAsk(); setTimeout(() => R && q(".ask-in textarea")?.focus({ preventScroll: true }), 60); } paintTop(); }
  function fillRead() { const b = q('[data-pane="read"]'); if (b.dataset.ready) return; b.dataset.ready = 1; b.innerHTML = C.md(R.text); C.highlight(b); C.decorate(b); C.links(b); [...b.querySelectorAll("h1,h2,h3,h4,h5,h6")].forEach((h, k) => { h.dataset.h = k; const st = R.steps.findIndex((s) => s.h === k); if (st >= 0) { h.classList.add("jump"); h.tabIndex = 0; h.title = "Go to this step"; const go = () => { show(R.steps.findIndex((s) => s.h === k)); }; h.addEventListener("click", go); h.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.stopPropagation(); go(); } }); } }); }
  function follow(now) { const b = q('[data-pane="read"]'), h = b.querySelector(`[data-h="${R.steps[R.i].h}"]`); b.querySelectorAll(".here").forEach((x) => x.classList.remove("here")); if (!h) return; h.classList.add("here"); b.scrollTo({ top: h.offsetTop - 14, behavior: now || matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }

  // ---------- Ask ----------
  const context = () => { const s = R.steps[R.i], c = q(".im-col").cloneNode(true); c.querySelectorAll("details").forEach((d) => d.setAttribute("open", "")); const extra = R.w && R.w.context ? "\n" + R.w.context() : ""; return `Lesson: ${R.l.title}\nSection: ${R.chaps[s.chap].title}${s.title ? " > " + s.title : ""}\nOn screen now:\n${(s.kind === "play" ? "" : s.units ? R.steps.slice(s.kind === "text" ? pageStart(R.i) : R.i, R.i + 1).flatMap((x) => x.units).flatMap((u) => u.tokens).map((t) => t.raw).join("\n").slice(-6000) : c.textContent.slice(0, 6000))}${extra}`; };
  const system = () => `You are a warm, sharp tutor for a first-year computer science student learning C++ and data structures for university exams, internship interviews and ICPC. They know basic C++ (loops, functions, vectors) and little more. The text below is what they are looking at right now; answer about it.\n\n"""\n${context()}\n"""\n\nRules: plain words and short sentences. Usually under 150 words. Use a tiny concrete example with real numbers when it helps. If there is an exercise, question or practice problem on screen that they have not answered yet, do not give the answer away: ask what they tried or give one hint that moves them one step forward, and give the full solution only if they clearly ask for it after that. When you explain something, end with one short question that makes them use it. If they explain something to you, say what is right first, then fix the one thing that matters most. Use C++ for code unless the lesson is about Java. If you aren't sure, say so. Write math as plain text like O(n log n) or 2^k; never use LaTeX or dollar signs.`;
  const TELL = "Let me explain it to you";
  const CHIPS = { text: ["Explain it more simply", "Show me a tiny example", "Why does this work?", "Quiz me on this", TELL], play: ["Give me a hint", "Why is that the answer?", "Show me another example", TELL], problem: ["Give me one small hint", "What pattern is this?", "Explain what it's asking"] };
  function askChips() { const c = R && q(".ask-chips"); if (!c) return; const s = R.steps[R.i]; c.innerHTML = ""; (CHIPS[s.kind] || CHIPS.text).forEach((t) => { const b = el("button", "", t); b.type = "button"; b.addEventListener("click", () => { if (t !== TELL) return send(t); const x = q(".ask-in textarea"); if (!x.value.trim()) x.value = "Here's how I understand it: "; x.focus(); x.setSelectionRange(x.value.length, x.value.length); }); c.append(b); }); }
  function drawAsk(force) {
    const p = q('[data-pane="ask"]'); if (p.dataset.ready && !force) return; p.dataset.ready = 1;
    if (!V.key()) { p.innerHTML = ""; p.append(keyForm()); return; }
    p.innerHTML = `<div class="ask-log" aria-live="polite"><p class="ask-hint">Ask anything about the step on screen. I can see it.</p></div><div class="ask-chips"></div><form class="ask-in"><textarea rows="1" placeholder="Ask about this step…" aria-label="Your question"></textarea><button type="submit" class="im-btn prime">Ask</button></form><button type="button" class="ask-set">Voice and key settings</button>`;
    const f = q(".ask-in"), t = f.querySelector("textarea"); f.addEventListener("submit", (e) => { e.preventDefault(); const v = t.value.trim(); if (v) { t.value = ""; send(v); } }); t.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); } }); q(".ask-set").addEventListener("click", () => { p.innerHTML = ""; const b = el("button", "ask-set", "← Back to asking"); b.type = "button"; b.addEventListener("click", () => { R.chat = []; drawAsk(true); }); p.append(b, keyForm()); }); askChips();
  }
  async function send(text) {
    if (!V.key()) { drawAsk(true); return; } const r = R; if (r.busy) return; if (!q(".ask-log")) drawAsk(true); r.busy = true; const log = q(".ask-log"), h = log.querySelector(".ask-hint"); if (h) h.remove(); const me = el("p", "ask-q"); me.textContent = text.length > 220 ? "Check my answer" : text; const a = el("div", "ask-a md", '<span class="ask-dots"><i></i><i></i><i></i></span>'); log.append(me, a); me.scrollIntoView({ block: "start", behavior: "smooth" }); r.chat.push({ role: "user", text });
    try { let seen = 0; const t = await V.chat(system(), r.chat.slice(-9).filter((x, k, l) => k || l[0].role === "user"), (part) => { if (R === r && Date.now() - seen > 90) { seen = Date.now(); a.innerHTML = safeMd(part); } }); r.chat.push({ role: "model", text: t }); a.innerHTML = safeMd(t); C.highlight(a); const b = el("button", "ask-say", "Read it to me"); b.type = "button"; b.addEventListener("click", () => V.say([{ text: a.dataset.t, el: null }])); a.dataset.t = a.textContent; a.append(b); if (!r.virt) { const k = el("button", "ask-say", "Keep as a note"); k.type = "button"; k.addEventListener("click", () => { if (innerWidth < 900) side(""); window.PathNotes.here(noTex(t)); }); a.append(k); } } catch (e) { r.chat.pop(); a.innerHTML = `<p>${C.esc(e.message)}</p>`; } r.busy = false;
  }
  function keyForm() {
    const w = el("div", "ask-key"), has = V.key(); const dev = V.deviceVoices();
    w.innerHTML = `${has ? `<p>${V.keySource() === "builtin" ? "Voice and Ask are ready to use, with a shared free key. It has a daily limit; add your own free key for more room. When the limit is reached, your device's voice takes over." : V.keySource() === "perspicacity" ? "Using the Gemini key you saved in Perspicacity." : "Your Gemini key is saved on this device."}</p>` : `<h3>Turn on Ask and the studio voice</h3><p>Both use Google's Gemini, through your own free key. Until then, lessons use your device's voice.</p><ol><li>Open <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> and create a key.</li><li>Paste it here. It's stored only in this browser.</li></ol>`}<form><input type="password" autocomplete="off" aria-label="Gemini API key" placeholder="${V.keySource() === "builtin" ? "Optional: your own Gemini key" : has ? "Paste a new key to replace it" : "Paste your key"}"><button class="im-btn prime" type="submit">Save</button></form><p class="ask-msg" aria-live="polite"></p><p class="ask-small">The step on screen and your questions are sent to Google to be answered or read aloud. <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Get a free key</a></p><label>Voice<select data-k="voice"><optgroup label="Studio (Gemini)">${V.STUDIO.map(([n, d]) => `<option value="s:${n}"${V.P.engine !== "device" && V.P.voice === n && has ? " selected" : ""}${has ? "" : " disabled"}>${n}, ${d}</option>`).join("")}</optgroup><optgroup label="On this device">${dev.slice(0, 12).map((v, k) => `<option value="d:${C.esc(v.name)}"${(V.P.engine === "device" || !has) && (V.P.device ? V.P.device === v.name : k === 0) ? " selected" : ""}>${C.esc(v.name)}</option>`).join("")}</optgroup></select></label><label>Speed<select data-k="rate">${[0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75].map((x) => `<option${x === V.P.rate ? " selected" : ""}>${x}</option>`).join("")}</select></label>${V.keySource() === "path" ? '<button type="button" class="ask-set" data-k="forget">Remove my key</button>' : ""}`;
    const msg = w.querySelector(".ask-msg"); w.querySelector("form").addEventListener("submit", async (e) => { e.preventDefault(); const v = w.querySelector("input").value.trim(); if (!v) return; msg.textContent = "Checking the key…"; try { await V.saveKey(v); msg.textContent = ""; C.toast("✨", "Connected", "Ask and the studio voice are ready."); if (R) { drawAsk(true); if (ST.voice) speak(); } } catch (x) { msg.textContent = x.message; } });
    w.addEventListener("change", (e) => { const k = e.target.dataset.k, v = e.target.value; if (k === "rate") V.setRate(+v); if (k === "voice") { if (v[0] === "s") { V.P.engine = "auto"; V.P.voice = v.slice(2); } else { V.P.engine = "device"; V.P.device = v.slice(2); } V.savePrefs(); } if (k && ST.voice) speak(); }); const f = w.querySelector('[data-k="forget"]'); if (f) f.addEventListener("click", async () => { await V.saveKey(""); drawAsk(true); }); return w;
  }

  // ---------- Input ----------
  function onClick(e) {
    const r = R; if (!r) return; const z = e.target.closest("[data-size]"); if (z) { setSize(+z.dataset.size); return; } const s = e.target.closest("[data-step]"); if (s) { show(+s.dataset.step); return; } const t = e.target.closest("[data-tab]"); if (t) { if (r.side !== t.dataset.tab) side(t.dataset.tab); return; }
    const a = e.target.closest("[data-a]"); if (!a) { if (!q(".im-map").hidden && !e.target.closest(".im-map")) toggleMap(false); return; }
    ({ close: leave, map: () => toggleMap(), voice: toggleVoice, auto: () => { ST.auto = !ST.auto; if (ST.auto && !ST.voice) ST.voice = true; save(); paintTop(); if (ST.auto) speak(); else clearTimeout(r.tm); }, note: () => window.PathNotes.here(), read: () => side("read"), ask: () => side("ask"), side: () => side(""), back, next }[a.dataset.a] || (() => {}))();
  }
  // Capture phase, so the page's own shortcuts (search, review keys) stay quiet while a lesson is open.
  window.addEventListener("keydown", (e) => { if (document.querySelector("dialog[open]")) return;
    if (!R || !R.steps) return; const k = e.key, t = e.target, typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && t.type !== "range"; if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === "Escape") { e.preventDefault(); e.stopPropagation(); if (typing && !t.closest(".im-side")) t.blur(); else if (!q(".im-map").hidden) toggleMap(false); else if (R.side) side(""); else leave(); return; }
    if (k === "Tab") { const f = [...R.root.querySelectorAll("button,a[href],input,select,textarea,summary,[tabindex='0']")].filter((x) => !x.disabled && x.offsetParent); if (!f.length) return; if (e.shiftKey && (t === f[0] || !R.root.contains(t))) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && t === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } return; }
    if (typing || t.type === "range" || (t.closest && t.closest(".nt-ed"))) return; // fields handle their own keys
    if (k === "/") { e.preventDefault(); e.stopPropagation(); return; } const st = q(".im-stage"), pane = t.closest(".im-side"); if (pane) return;
    const on = t.closest("button,a,summary,.jump");
    if (/^[1-9]$/.test(k)) { const o = q(".im-opts:not([hidden]) .im-opt:nth-child(" + k + "):not(:disabled)"); if (o) { e.preventDefault(); e.stopPropagation(); o.click(); } return; }
    if ((k === " " || k === "Enter") && on) return;
    if ((k === " " || k === "Enter") && R.w && R.w.press && R.w.press()) { e.preventDefault(); return; }
    if ((k === "ArrowUp" || k === "ArrowDown") && R.w && R.w.press && R.w.keys(k)) { e.preventDefault(); return; }
    if (k === "ArrowRight" || k === "ArrowLeft") { e.preventDefault(); if (R.w && R.w.keys && R.w.keys(k)) return; k === "ArrowRight" ? next() : back(); return; }
    if (k === " " || k === "Enter" || k === "PageDown") { e.preventDefault(); if (k !== "Enter" && st.scrollTop + st.clientHeight < st.scrollHeight - 12) st.scrollBy({ top: st.clientHeight * 0.8, behavior: "smooth" }); else next(); return; }
    const f = { v: toggleVoice, n: () => window.PathNotes.here(), r: () => side("read"), a: () => side("ask"), j: next, k: back }[k.toLowerCase()]; if (f) { e.preventDefault(); e.stopPropagation(); f(); }
  }, true);
  let sw = null; document.addEventListener("touchstart", (e) => { sw = null; if (!R || !e.target.closest(".im-stage") || e.target.closest("input,textarea,pre,.nt-ed,.nd,.im-tw,.vz-scroll,.vz-cells,.vz-bars,.lb-pic")) return; const t = e.touches[0]; sw = { x: t.clientX, y: t.clientY, t: Date.now() }; }, { passive: true });
  document.addEventListener("touchend", (e) => { if (!sw || !R || !R.steps) return; const t = e.changedTouches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y; if (Date.now() - sw.t < 600 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) dx < 0 ? next() : back(); sw = null; }, { passive: true });
  document.addEventListener("visibilitychange", () => { if (R && document.hidden && V.engine() === "device") V.pause(); else if (R) V.resume(); });
  window.PathImmersive = { init: (c) => (C = c), open, close: () => close(true), isOpen: () => !!R, position: (id) => ST.pos[id], positions: () => ST.pos, size: (n) => { ST.size = n; save(); }, warm: (v) => { if (v != null) { ST.warm = v; save(); } return ST.warm !== false; }, _: () => R };
})();
