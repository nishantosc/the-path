// Practice outside a lesson: the page with every lab (#labs), mixed sessions (#i-mix), single labs (#i-lab-x, #i-see-x),
// and the one warm-up question at the start of a lesson.
(() => {
  const P = window.PathPlay, R = P.rnd, L = window.PathLabs, S = window.PathScenes, esc = P._.esc;
  // Questions only ever come from lessons marked done. Opening or skimming a lesson is not knowing it.
  const finished = (C, not) => C.doneIds().filter((id) => { if (id === not) return false; const l = C.lessonOf(id); return l && l.play; });
  const LAST = "the-path-warm", used = () => { try { return JSON.parse(localStorage.getItem(LAST) || "[]"); } catch (e) { return []; } }, use = (k) => { try { localStorage.setItem(LAST, JSON.stringify([k, ...used().filter((x) => x !== k)].slice(0, 60))); } catch (e) {} };
  // Questions that make sense on their own, away from their lesson.
  const alone = (items) => items.filter((x) => (x.type === "predict" && (x.code || x.q.length > 40) && !/\b(above|below|this lesson|earlier|previous|the table|the picture)\b/i.test(x.q)) || x.type === "sort");
  async function pick(ids, J, n, kinds) { const out = []; for (const id of ids) { if (out.length >= n) break; const p = await J("play/" + id + ".json"); if (!p) continue; const seen = used(), l = alone(p.items).filter((x) => !kinds || (kinds.includes(x.type) && String(x.code || "").split("\n").length <= 9)), fresh = l.filter((x) => !seen.includes(id + "|" + (x.q || x.title))), x = R.pick(fresh.length ? fresh : l.length ? l : [null]); if (x) out.push([id, x]); } return out; }
  // The longer ago a lesson was open, the likelier it is to come back.
  const spaced = (ids, ST) => { const now = Date.now(); return ids.map((id) => [id, Math.random() * Math.log2(2 + (now - ((ST.pos[id] || {}).t || 0)) / 3.6e6)]).sort((a, b) => b[1] - a[1]).map((x) => x[0]); };
  async function warmup(id, C, ST, J) { if (ST.warm === false) return null; const v = finished(C, id); if (!v.length) return null; const [w] = await pick(spaced(v, ST).slice(0, 6), J, 1, ["predict"]); if (!w) return null; use(w[0] + "|" + w[1].q); return { kind: "play", title: C.lessonOf(w[0]).title, warm: true, item: { ...w[1], pos: "" } }; }

  const knows = (id) => id === "mix" || (id.startsWith("lab-") && !!L[id.slice(4)]) || (id.startsWith("see-") && !!S[id.slice(4)]);
  function session(id, C, ST) {
    if (!knows(id)) return null; const wrap = (steps, title) => ({ steps: [...steps, { kind: "end", title: "Done" }].map((s) => ({ ...s, chap: 0 })), chaps: [{ title, n: steps.length + 1 }], unused: [] });
    if (id !== "mix") { const lab = id.startsWith("lab-"), k = id.slice(4), D = lab ? L[k] : S[k]; return { l: { title: D.title }, build: async () => wrap([{ kind: "play", title: lab ? D.group : "Picture", item: lab ? { type: "lab", lab: k } : { type: "explore", scene: k } }], D.title) }; }
    return { l: { title: "Mixed practice" }, build: async (J) => {
      const v = spaced(finished(C), ST), Q = []; if (!v.length) return wrap([], "Mixed practice");
      // With only a few finished lessons, each gives more than one question.
      for (let round = 0; round < 3 && Q.length < 5; round++) for (const [i, x] of await pick(v.slice(0, 10), J, 5 - Q.length)) { use(i + "|" + (x.q || x.title)); if (!Q.some((y) => (y[1].q || y[1].title) === (x.q || x.title))) Q.push([i, x]); }
      const labs = []; for (const i of v.slice(0, 8)) { const p = await J("play/" + i + ".json"); (p ? p.items : []).forEach((x) => x.type === "lab" && !labs.some((y) => y[1] === x.lab) && labs.push([i, x.lab])); } const Z = R.shuffle(labs).slice(0, 3), steps = []; const q = (e, item) => ({ kind: "play", title: C.lessonOf(e).title, item });
      const nw = (k) => (L[k].gen ? { ...L[k].def, ...L[k].gen(R, 2) } : undefined); for (let i = 0; i < Math.max(Q.length, Z.length * 2); i++) { if (Q[i]) steps.push(q(Q[i][0], Q[i][1])); if (i % 2 && Z[(i - 1) / 2]) steps.push(q(Z[(i - 1) / 2][0], { type: "lab", lab: Z[(i - 1) / 2][1], input: nw(Z[(i - 1) / 2][1]), level: 2 })); } return wrap(steps, "Mixed practice"); } };
  }
  function ending(col, r, C) {
    const mix = r.id === "mix"; if (mix && r.steps.length < 2) { col.innerHTML = `<h1 class="im-h1">Nothing to mix yet</h1><p class="im-lead" data-say="1">Mark a lesson done and its questions will start showing up here. Until then, any lab is open to try.</p>`; const w = P._.el("div", "im-row"); w.append(P._.btn("All labs", "im-btn prime", () => { location.hash = "labs"; })); col.append(w); return; } col.innerHTML = `<h1 class="im-h1">${mix ? "Good session" : "Done"}</h1><p class="im-lead" data-say="1">${mix ? "Mixing topics feels harder than doing one at a time. That's the part that helps you pick the right tool later." : "Come back to this one in a few days. The second time tells you whether it stuck."}</p>`;
    const row = P._.el("div", "im-row"); if (mix) row.append(P._.btn("Another mixed session", "im-btn prime", () => { window.PathImmersive.close(); window.PathImmersive.open("mix"); })); row.append(P._.btn("All labs", "im-btn" + (mix ? "" : " prime"), () => { location.hash = "labs"; })); col.append(row);
  }
  const GROUPS = ["Ranges", "Windows and pointers", "Searching", "Sorting", "Matrices", "Numbers and bits", "Stacks, queues, lists", "Hashing", "Recursion", "Trees and heaps", "Graphs", "Dynamic programming", "Range structures", "Strings", "Geometry and chance", "Games", "C++ memory"];
  function page(view) {
    const st = P.labStats(), N = Object.keys(L).length, tried = Object.keys(L).filter((k) => st[k]).length, clean = Object.keys(L).filter((k) => st[k] && st[k].clean).length;
    const item = (h, t, s) => `<li><a href="#i-${h}"><span>${esc(t)}</span>${s ? `<em class="${s.clean ? "ok" : ""}">${s.clean ? "clean" : "tried"}</em>` : ""}</a></li>`;
    const OPEN = "the-path-lab-open", was = (() => { try { return JSON.parse(sessionStorage.getItem(OPEN) || "[]"); } catch (e) { return []; } })();
    const grp = (g, items, n) => `<details class="pl-g" ${was.includes(g) ? "open" : ""} data-g="${g}"><summary><h3>${g}</h3><span>${n ? `${n} of ` : ""}${items.length}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></summary><ul>${items.join("")}</ul></details>`;
    view.innerHTML = `<header class="pg-h"><h1>Practice</h1><p>Play the algorithm yourself: every decision is yours, and the numbers change each time. ${tried ? `You've tried ${tried} of ${N}, ${clean} without a slip.` : ""}</p></header>
      <div class="pl-top"><section class="now"><h2>Mixed session</h2><p class="mut">About ten minutes of short questions and labs from lessons you've marked done, in random order.</p><div class="now-a"><a class="btn" href="#i-mix">Start</a></div></section><section id="redo"></section></div>
      <div class="sec-h"><h2>All ${N} labs</h2><input type="search" id="lab-f" placeholder="Filter by name or topic" aria-label="Filter labs"></div><p class="mut" id="lab-0" role="status" hidden>No lab matches. Try a shorter word.</p>
      <div class="pl-all">${GROUPS.map((g) => { const l = Object.entries(L).filter(([, x]) => x.group === g); return l.length ? grp(g, l.map(([k, x]) => item("lab-" + k, x.title, st[k])), l.filter(([k]) => st[k]).length) : ""; }).join("")}${grp("Pictures to play with", Object.entries(S).map(([k, x]) => item("see-" + k, x.title)), 0)}</div>`;
    window.PathPages.redo(view.querySelector("#redo")); const F = view.querySelector("#lab-f"), KF = "the-path-lab-filter", run = () => { const w = F.value.toLowerCase().trim(); let n = 0; view.querySelectorAll(".pl-g").forEach((s) => { const all = s.querySelector("h3").textContent.toLowerCase().includes(w); let k = 0; s.querySelectorAll("li").forEach((li) => { const on = all || li.textContent.toLowerCase().includes(w); li.hidden = !on; if (on) k++; }); s.hidden = !k; s.open = w ? k > 0 : was.includes(s.dataset.g); n += k; }); view.querySelector("#lab-0").hidden = n > 0; try { sessionStorage.setItem(KF, F.value); } catch (e) {} };
    try { F.value = sessionStorage.getItem(KF) || ""; } catch (e) {} if (F.value) run(); view.querySelector(".pl-all").addEventListener("click", (e) => { const d = e.target.closest("summary") && e.target.closest("details"); if (!d || F.value) return; const g = d.dataset.g, i = was.indexOf(g); if (d.open) { if (i >= 0) was.splice(i, 1); } else if (i < 0) was.push(g); try { sessionStorage.setItem(OPEN, JSON.stringify(was)); } catch (x) {} }); F.addEventListener("input", run);
  }
  window.PathPractice = { warmup, session, ending, page, knows, GROUPS };
})();
