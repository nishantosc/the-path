// Labs: you make every decision the algorithm would make. A lab is a generator that yields one turn at a time:
//   { rows, vars, say, q, hint, wrong } plus ONE way to answer:
//   right: key | [keys]            tap a piece of the drawing, or a button listed in btns: [[key, label], ...]
//   num: value                     type a number
//   two: true, right: "a>b"        tap (or drag) from one piece to another
//   set: [keys]                    pick several, then Check
//   free: true                     any move is allowed; `right` is only used by the hint
// `return { rows, say }` ends it. Because moves are replayed, undo and "start over" cost nothing.
(() => {
  const P = window.PathPlay, { el, esc, btn, draw, calm } = P._, clone = (x) => JSON.parse(JSON.stringify(x)), KEY = "the-path-labs";
  const R = { int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)), arr: (n, a, b) => Array.from({ length: n }, () => R.int(a, b)), pick: (l) => l[R.int(0, l.length - 1)], shuffle: (l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = R.int(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; }, distinct: (n, a, b) => R.shuffle(Array.from({ length: b - a + 1 }, (_, i) => a + i)).slice(0, n), sorted: (n, a, b) => R.distinct(n, a, b).sort((x, y) => x - y) };
  const solve = (t) => (t.num != null ? String(t.num) : t.set ? t.set.join("|") : [].concat(t.right)[0]);
  const stats = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
  const record = (id, clean) => { try { const s = stats(), x = s[id] || { n: 0, clean: 0 }; x.n++; if (clean) x.clean++; x.t = Date.now(); s[id] = x; localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };

  function lab(item, host, cx) {
    const L = window.PathLabs[item.lab]; let lv = item.level || 1, input = clone({ ...L.def, ...(item.input || {}) }), gen, turn, hist = [], slips = 0, miss = 0, help = 0, total = 1, over = false, from = null, guide = null, sel = [], begun = false, drag = null, skipClick = false;
    const pic = el("div", "vz-pic lb-pic"), note = el("p", "vz-note lb-say"), q = el("p", "vz-q lb-q"), ctl = el("div", "lb-ctl"), msg = el("p", "im-why lb-msg"), bar = el("div", "lb-bar"), prog = el("div", "lb-prog", "<b></b>"); msg.setAttribute("aria-live", "polite"); note.setAttribute("aria-live", "polite"); prog.setAttribute("aria-hidden", "true");
    const hintB = btn("Hint", "lb-b", hint), undoB = btn("Undo", "lb-b", undo), newB = btn("New numbers", "lb-b", () => fresh(lv)); bar.append(hintB, undoB, newB); const dock = el("div", "lb-dock"), body = el("div", "lb-body"); dock.append(note, q, ctl, msg, bar); body.append(pic, dock); host.append(prog, body); if (!L.gen) newB.hidden = true;
    const allowed = (k) => !turn.keys || turn.keys.includes(k), tapping = () => !over && (turn.two || turn.set || turn.free || (turn.num == null && !(turn.btns && !turn.taps)));

    function begin(keep) { gen = L.run(clone(input)); hist = keep || []; let r = gen.next(); hist.forEach((k) => (r = gen.next(k))); take(r); }
    function measure() { const g = L.run(clone(input)); let r = g.next(), n = 0; while (!r.done && n < 300) { n++; r = g.next(solve(r.value)); } total = Math.max(1, n); }
    function take(r) { over = r.done; turn = r.value; miss = 0; help = 0; from = null; guide = null; sel = []; paint(true); if (over) finish(); }
    function paint(full) {
      const act = document.activeElement, key = act && host.contains(act) && act.dataset ? act.dataset.t : null; draw(pic, turn); pic.style.minHeight = Math.max(parseFloat(pic.style.minHeight) || 0, pic.scrollHeight) + "px";
      if (tapping()) { const T = [...pic.querySelectorAll("[data-t]")].filter((e) => allowed(e.dataset.t)); T.forEach((e, i) => { e.classList.add("lb-t"); if (turn.two) e.classList.add("lb-drag"); e.setAttribute("role", "button"); e.setAttribute("tabindex", e.dataset.t === key || (!key && i === 0) ? "0" : "-1"); e.setAttribute("aria-label", (e.textContent || "piece").trim() + ", " + e.dataset.t.replace(":", " ")); if (turn.set) e.setAttribute("aria-pressed", "false"); }); if (T.length && !T.some((e) => e.tabIndex === 0)) T[0].tabIndex = 0; if (key) (T.find((e) => e.dataset.t === key) || T[0])?.focus({ preventScroll: true }); }
      prog.firstChild.style.transform = `scaleX(${over ? 1 : Math.min(1, hist.length / total)})`; undoB.disabled = !hist.length || over; hintB.hidden = over; hintB.textContent = "Hint";
      if (!full) return; note.innerHTML = turn.say ? cx.inline(turn.say) : ""; note.hidden = !turn.say; q.innerHTML = over ? "" : cx.inline(turn.q || ""); q.hidden = over; msg.innerHTML = ""; msg.className = "im-why lb-msg"; ctl.innerHTML = ""; if (over) return;
      if (turn.btns) { const b = el("div", "im-opts lb-opts"); turn.btns.forEach(([k, l], i) => { const x = btn(`<kbd>${i + 1}</kbd><span>${cx.inline(l)}</span>`, "im-opt", () => submit(k, x)); b.append(x); }); ctl.append(b); }
      if (turn.num != null) { const f = el("form", "lb-num"), i = el("input"), b = el("button", "im-btn prime", "Check"); i.type = "text"; i.inputMode = Number(turn.num) < 0 || turn.neg ? "text" : "numeric"; i.autocomplete = "off"; i.placeholder = "?"; i.setAttribute("aria-label", (turn.q || "Your answer").replace(/[`*]/g, "")); b.type = "submit"; f.append(i, b); f.addEventListener("submit", (e) => { e.preventDefault(); const v = i.value.trim().replace("−", "-"); if (v) submit(v, i); }); ctl.append(f); if (begun) i.focus({ preventScroll: true }); }
      if (turn.set) ctl.append(btn("Check", "im-btn prime", () => submit([...sel].sort().join("|"))));
    }
    const right = (k) => (turn.free ? true : turn.num != null ? /^-?\d+$/.test(k) && Number(k) === Number(turn.num) : turn.set ? k === [...turn.set].sort().join("|") : [].concat(turn.right).includes(k));
    function submit(k, src) {
      if (over) return; begun = true;
      if (right(k)) { hist.push(k); cx.sfx("tick"); cx.hush(); take(gen.next(k)); return; }
      miss++; slips++; const w = typeof turn.wrong === "function" ? turn.wrong(k) : turn.wrong; msg.className = "im-why lb-msg no"; msg.innerHTML = `<b>Not that one.</b> ${cx.inline(w || turn.hint || "Look at the question again, then try another.")}`; cx.sfx("again"); cx.say([{ text: msg.textContent }]);
      const bad = turn.two ? k.split(">") : turn.set ? [] : [k], els = src ? [src] : [...pic.querySelectorAll("[data-t]")].filter((e) => bad.includes(e.dataset.t)); els.forEach((e) => { e.classList.add("lb-bad"); setTimeout(() => e.classList.remove("lb-bad"), 700); }); if (src && src.select) src.select(); from = null; pic.querySelectorAll(".lb-from").forEach((e) => e.classList.remove("lb-from")); if (miss > 1) { help = 1; hintB.textContent = "Show me"; }
    }
    function tap(k) {
      if (!tapping() || !allowed(k)) return; const E = [...pic.querySelectorAll("[data-t]")].filter((e) => e.dataset.t === k);
      if (turn.set) { sel = sel.includes(k) ? sel.filter((x) => x !== k) : [...sel, k]; const on = sel.includes(k); E.forEach((e) => { e.classList.toggle("lb-sel", on); e.setAttribute("aria-pressed", String(on)); }); cx.sfx("tick"); return; }
      if (turn.two) { if (from === k) { from = null; E.forEach((e) => e.classList.remove("lb-from")); return; } if (from == null) { from = k; E.forEach((e) => e.classList.add("lb-from")); if (guide && guide[0] === k) lead(1); return; } const a = from; submit(a + ">" + k); return; } submit(k);
    }
    pic.addEventListener("click", (e) => { if (skipClick) { skipClick = false; return; } const t = e.target.closest("[data-t]"); if (t) tap(t.dataset.t); });
    pic.addEventListener("pointerdown", (e) => { const t = e.target.closest(".lb-drag"); skipClick = false; drag = t && turn.two && !over ? t.dataset.t : null; if (drag && e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId); });
    const under = (e) => { const x = document.elementFromPoint(e.clientX, e.clientY); return x && pic.contains(x) ? x.closest(".lb-drag") : null; };
    pic.addEventListener("pointermove", (e) => { if (!drag) return; const u = under(e); pic.querySelectorAll(".lb-over").forEach((x) => x !== u && x.classList.remove("lb-over")); if (u && u.dataset.t !== drag) { u.classList.add("lb-over"); pic.querySelectorAll(".lb-drag").forEach((x) => x.classList.toggle("lb-from", x.dataset.t === drag)); } });
    pic.addEventListener("pointerup", (e) => { if (!drag) return; const u = under(e), a = drag; drag = null; pic.querySelectorAll(".lb-over").forEach((x) => x.classList.remove("lb-over")); if (u && u.dataset.t !== a) { skipClick = true; setTimeout(() => (skipClick = false), 60); submit(a + ">" + u.dataset.t); } });
    pic.addEventListener("pointercancel", () => (drag = null));
    function hint() {
      begun = true; if (!help) { help = 1; msg.className = "im-why lb-msg"; msg.innerHTML = cx.inline(turn.hint || (typeof turn.wrong === "string" ? turn.wrong : "Read the last line again: it holds what you need.")); hintB.textContent = "Show me"; return; }
      slips++; const a = solve(turn); if (turn.num != null) { msg.className = "im-why lb-msg"; msg.innerHTML = `It's <b>${esc(a)}</b>. Type it in to carry on.`; ctl.querySelector("input")?.focus({ preventScroll: true }); return; }
      if (turn.two) { guide = a.split(">"); lead(from === guide[0] ? 1 : 0); return; }
      const ks = turn.set || [a], bi = (turn.btns || []).findIndex((b) => b[0] === a); if (bi >= 0) ctl.querySelectorAll(".im-opt")[bi].classList.add("lb-show"); const E = [...pic.querySelectorAll("[data-t]")].filter((e) => ks.includes(e.dataset.t)); E.forEach((e) => e.classList.add("lb-show")); msg.className = "im-why lb-msg"; msg.textContent = E.length > 1 ? "The marked ones." : bi >= 0 ? "The marked answer." : "The marked one. Tap it to carry on.";
    }
    const lead = (n) => { pic.querySelectorAll("[data-t]").forEach((e) => e.classList.toggle("lb-show", e.dataset.t === guide[n])); msg.className = "im-why lb-msg"; msg.textContent = n ? "Now to this one." : "Start with the marked one."; };
    function undo() { if (hist.length) begin(hist.slice(0, -1)); }
    function fresh(l) { lv = l; input = clone(L.gen ? { ...L.def, ...L.gen(R, lv) } : input); slips = 0; over = false; pic.style.minHeight = ""; [hintB, undoB, newB].forEach((b) => (b.hidden = false)); if (!L.gen) newB.hidden = true; bar.querySelectorAll(".lb-end").forEach((b) => b.remove()); measure(); begin(); }
    function finish() { record(item.lab, !slips); msg.className = "im-why lb-msg ok"; msg.innerHTML = slips ? `<b>Done.</b> ${slips} slip${slips > 1 ? "s" : ""} along the way. A second round with new numbers is what makes it stick.` : "<b>Clean run.</b> You didn't need any help."; cx.sfx("solve"); cx.say([{ text: note.textContent }]); undoB.hidden = true; newB.hidden = true; if (L.gen) { bar.append(btn("Another round", "lb-b lb-end", () => fresh(lv))); if (lv < 3) bar.append(btn("Make it harder", "lb-b lb-end", () => fresh(lv + 1))); } else bar.append(btn("Play again", "lb-b lb-end", () => fresh(lv))); cx.done(); }
    measure(); begin();
    return {
      keys: (k) => { const f = document.activeElement; if (over || !f || !pic.contains(f) || !f.dataset.t) return false; const T = [...pic.querySelectorAll(".lb-t")], i = T.indexOf(f), n = T[i + (k === "ArrowRight" || k === "ArrowDown" ? 1 : -1)]; if (n) { f.tabIndex = -1; n.tabIndex = 0; n.focus({ preventScroll: true }); } return true; },
      press: () => { const f = document.activeElement; if (f && pic.contains(f) && f.dataset.t) { tap(f.dataset.t); return true; } return false; }, focus: () => pic.querySelector(".lb-t")?.focus({ preventScroll: true }),
      context: () => `Hands-on lab "${L.title}". The learner plays the algorithm.\nInput: ${JSON.stringify(input).slice(0, 300)}\nJust happened: ${turn.say || ""}\nQuestion now: ${over ? "finished" : turn.q}${over ? "" : `\nCorrect move (don't reveal it unless asked): ${solve(turn)}`}`,
    };
  }

  // ---------- Trace the code: say what each variable holds. Values were recorded from a real run (tools/bake_traces.mjs). ----------
  function trace(item, host, cx) {
    const N = item.turns, lines = item.code.replace(/\n$/, "").split("\n"); let i = 0, slips = 0, miss = 0; const box = el("div", "tr"), pre = el("pre", "tr-code"), side = el("div", "tr-side"), mem = el("div", "vz-mem"), dock = el("div", "tr-dock"), q = el("p", "vz-q"), ctl = el("div", "lb-ctl"), msg = el("p", "im-why lb-msg"), prog = el("div", "lb-prog", "<b></b>"); msg.setAttribute("aria-live", "polite");
    lines.forEach((t, k) => { const d = el("div", "tr-l"); d.innerHTML = `<s>${k + 1}</s><code></code>`; const c = d.lastChild; c.textContent = t || " "; try { if (window.hljs) c.innerHTML = window.hljs.highlight(t || " ", { language: item.lang || "cpp" }).value; } catch (e) {} pre.append(d); }); dock.append(q, ctl, msg); side.append(mem, dock); box.append(pre, side); host.append(prog, box);
    const bool = (v) => v === "true" || v === "false";
    function to(k, first) {
      i = k; miss = 0; prog.firstChild.style.transform = `scaleX(${i / N.length})`; ctl.innerHTML = ""; msg.innerHTML = ""; msg.className = "im-why lb-msg"; const t = N[i];
      [...pre.children].forEach((d, n) => d.classList.toggle("cur", !!t && n + 1 === t.l)); const c = pre.children[t ? t.l - 1 : 0]; if (c && pre.scrollHeight > pre.clientHeight) pre.scrollTop = c.offsetTop - pre.clientHeight / 2;
      if (!t) { prog.firstChild.style.transform = "scaleX(1)"; q.textContent = ""; msg.className = "im-why lb-msg ok"; msg.innerHTML = `<b>${slips ? "Traced." : "Traced without a slip."}</b> ${cx.inline(item.why || "")}`; ctl.append(btn("Trace it again", "lb-b", () => { slips = 0; to(0, true); })); cx.sfx("solve"); cx.done(); return; }
      const was = i ? N[i - 1].v : {}; mem.innerHTML = Object.entries(t.v).map(([n, v]) => { const ask = n === t.ask; return `<div class="${ask ? "cur" : i && was[n] !== v ? "ok" : ""}"><s>${esc(n)}</s><b>${ask ? "?" : esc(v)}</b></div>`; }).join("");
      if (!t.ask) { q.innerHTML = `Line ${t.l} is about to run.`; const b = btn("Next", "im-btn prime", () => { cx.sfx("tick"); to(i + 1); }); ctl.append(b); if (!first) b.focus({ preventScroll: true }); return; }
      const want = t.v[t.ask]; q.innerHTML = `Line ${t.l} is about to run. ${bool(want) ? `Is <code>${esc(t.ask)}</code> true?` : `What does <code>${esc(t.ask)}</code> hold?`}`;
      const good = () => { mem.querySelectorAll(".cur").forEach((e) => { e.className = "ok"; e.querySelector("b").textContent = want; }); cx.sfx("tick"); to(i + 1); }, bad = (src) => { miss++; slips++; cx.sfx("again"); msg.className = "im-why lb-msg no"; msg.innerHTML = miss > 1 ? `It's <b>${esc(want)}</b>. Run the lines above once more in your head and see where it comes from, then enter it.` : "<b>Not yet.</b> Run the last few lines in your head, one at a time."; src.classList.add("lb-bad"); setTimeout(() => src.classList.remove("lb-bad"), 700); if (src.select) src.select(); };
      if (bool(want)) { const o = el("div", "im-opts lb-opts"); ["true", "false"].forEach((v, n) => { const b = btn(`<kbd>${n + 1}</kbd><span>${v}</span>`, "im-opt", () => (v === want ? good() : bad(b))); o.append(b); }); ctl.append(o); return; }
      const f = el("form", "lb-num"), inp = el("input"), b = el("button", "im-btn prime", "Check"), nm = (s) => s.replace(/[\s"'{}[\]()]/g, ""); inp.type = "text"; inp.autocomplete = "off"; inp.autocapitalize = "off"; inp.spellcheck = false; inp.placeholder = "?"; inp.inputMode = /^\d+$/.test(want) ? "numeric" : "text"; inp.setAttribute("aria-label", `Value of ${t.ask}`); b.type = "submit"; f.append(inp, b); f.addEventListener("submit", (e) => { e.preventDefault(); if (!inp.value.trim()) return; nm(inp.value) === nm(want) ? good() : bad(inp); }); ctl.append(f); if (!first) inp.focus({ preventScroll: true });
    }
    to(0, true); return { context: () => `Code tracing exercise.\n${item.code}\n${N[i] ? `About to run line ${N[i].l}. Variables: ${JSON.stringify(N[i].v)}. Asked for: ${N[i].ask || "nothing"} (don't reveal its value unless asked).` : "Finished."}` };
  }

  // ---------- Sort it: one card at a time into the right pile. Missed cards come back at the end. ----------
  function sort(item, host, cx) {
    const Q = R.shuffle(item.items.map((x, k) => ({ t: x[0], b: x[1], why: x[2], k }))), N = Q.length; let ok = 0, slips = 0; const piles = item.bins.map(() => []); const card = el("div", "so-card"), row = el("div", "im-opts so-bins"), msg = el("p", "im-why lb-msg"), prog = el("div", "lb-prog", "<b></b>"); msg.setAttribute("aria-live", "polite"); host.append(prog, card, row, msg);
    const bins = item.bins.map((b, n) => { const x = btn(`<kbd>${n + 1}</kbd><span>${cx.inline(b)}</span><em></em>`, "im-opt", () => put(n)); row.append(x); return x; });
    function show() { const c = Q[0]; prog.firstChild.style.transform = `scaleX(${ok / N})`; bins.forEach((b, n) => (b.querySelector("em").textContent = piles[n].length || "")); if (!c) { bins.forEach((b) => (b.disabled = true)); card.className = "so-card done"; card.innerHTML = item.bins.map((b, n) => `<div><b>${cx.inline(b)}</b><ul>${piles[n].map((t) => `<li>${cx.inline(t)}</li>`).join("")}</ul></div>`).join(""); row.hidden = true; msg.className = "im-why lb-msg ok"; msg.innerHTML = `<b>${slips ? "All sorted." : "All sorted, no slips."}</b> ${cx.inline(item.why || "")}`; cx.sfx("solve"); cx.done(); return; } card.innerHTML = cx.inline(c.t); if (!calm()) card.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 180, easing: "ease-out" }); }
    function put(n) { const c = Q[0]; if (!c) return; const good = n === c.b; msg.className = "im-why lb-msg " + (good ? "ok" : "no"); msg.innerHTML = `<b>${good ? "Yes." : `That one is “${cx.inline(item.bins[c.b])}”.`}</b> ${cx.inline(c.why || "")}`; cx.sfx(good ? "tick" : "again"); if (good) { ok++; piles[n].push(c.t); Q.shift(); } else { slips++; Q.push(Q.shift()); bins[n].classList.add("lb-bad"); setTimeout(() => bins[n].classList.remove("lb-bad"), 700); } show(); }
    show(); return { context: () => `Sorting exercise. Piles: ${item.bins.join(" | ")}. Current card: ${Q[0] ? Q[0].t : "finished"}` };
  }

  // ---------- Play with it: sliders on a real-world picture, with one small thing to find. ----------
  function explore(item, host, cx) {
    const X = window.PathScenes[item.scene], v = Object.fromEntries(X.sliders.map((s) => [s.k, (item.input || {})[s.k] ?? s.def])), pic = el("div", "ex-pic"), cap = el("p", "vz-note"), ctl = el("div", "ex-ctl"), goal = el("p", "ex-goal"); cap.setAttribute("aria-live", "polite"); let hit = false, moved = false; const outs = {};
    X.sliders.forEach((s) => { const l = el("label", "", `<span>${esc(s.label)} <b></b></span>`), r = el("input"); r.type = "range"; r.min = s.min; r.max = s.max; r.step = s.step || 1; r.value = v[s.k]; outs[s.k] = [l.querySelector("b"), r]; r.addEventListener("input", () => { v[s.k] = +r.value; moved = true; paint(); }); l.append(r); ctl.append(l); }); host.append(pic, cap, ctl, goal);
    function paint() { if (X.fix) X.fix(v); X.sliders.forEach((s) => { outs[s.k][0].textContent = s.show ? s.show(v[s.k]) : v[s.k]; outs[s.k][1].value = v[s.k]; }); pic.innerHTML = X.draw(v); cap.innerHTML = cx.inline(X.cap(v)); if (X.goal) { if (!hit && moved && X.goal.ok(v)) { hit = true; cx.sfx("good"); cx.done(); } goal.classList.toggle("ok", hit); goal.innerHTML = hit ? `<b>Found it.</b> ${cx.inline(X.goal.why)}` : `<b>Find it:</b> ${cx.inline(X.goal.q)}`; } else if (moved) cx.done(); }
    paint(); return { context: () => `Interactive picture "${X.title}". Settings: ${JSON.stringify(v)}. Caption: ${cap.textContent}` };
  }
  Object.assign(P, { lab, trace, sort, explore }); P.labStats = stats; P.rnd = R; P.solveTurn = solve;
})();
