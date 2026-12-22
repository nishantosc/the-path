// The pages around the lessons: Home (what to do now), Lessons (the whole course), Progress, Settings, and small shell helpers.
// index.html owns the data and passes its helpers in as X.
(() => {
  let X = null; const LS = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const READ = "the-path-read", TIME = "the-path-time", HIDE = "the-path-hide-done";
  const svg = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`, IC = { go: svg('<path d="M9 5l7 7-7 7"/>'), check: svg('<path d="M5 12.500l4.500 4.500L19 7.500"/>') };
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, hrs = (h) => Math.round(h * 10) / 10;

  // ---------- where you are in each lesson ----------
  // Immersive mode remembers a step, the document remembers a heading. Whichever is newer counts.
  function place(id) {
    const a = PathImmersive.position(id), b = LS(READ, {})[id], ai = a && a.i > 0 && a.n > 1, bi = b && b.p > 2; if (!ai && !bi) return null;
    // `real`: two minutes or more in the lesson. A shorter look is a peek, and Home doesn't treat it as the lesson you're on.
    const spent = (x) => (x ? x.s ?? 1e6 : 0), real = spent(a) + spent(b) >= 12e4;
    return { real, ...pick() }; function pick() { if (ai && (!bi || (a.t || 0) >= b.t)) return { how: "immersive", pct: Math.min(99, Math.round((a.i / (a.n - 1)) * 100)), at: a.c, t: a.t || 1 };
    return { how: "read", pct: Math.min(99, Math.round(b.p)), at: b.h, t: b.t }; }
  }
  function recent() { const ids = new Set([...Object.keys(PathImmersive.positions()), ...Object.keys(LS(READ, {}))]); return [...ids].filter((id) => X.lessonOf(id)).map((id) => ({ id, ...(place(id) || { t: 0 }) })).filter((x) => x.t).sort((a, b) => b.t - a.t); }
  function noteReading(id, h, p) { const o = LS(READ, {}), w = o[id], now = Date.now(), d = w ? now - w.t : 0; o[id] = { h, p, t: now, s: (w ? w.s ?? 1e6 : 0) + (d < 9e4 ? d : 0) }; put(READ, o); }

  const state = (id) => { const done = X.isDone(id), p = !done && place(id), l = X.lessonOf(id), pr = l.problems || [], ok = pr.filter((q) => ["ac", "hint"].includes(X.S.progress.problems[q.id])).length; return { done, p, l, n: pr.length, ok }; };
  const hoursText = (l) => (l.hours ? `${l.hours} h` : "");
  const phaseOf = (id) => X.S.m.phases.find((p) => p.lessons.includes(id));
  const href = (id, how) => `#${(how || X.getMode()) === "immersive" ? "i" : "l"}-${id}`;

  // ---------- Home ----------
  const TIMES = [["10", "10 minutes"], ["60", "About an hour"], ["180", "A long session"]];
  function plan(time, cur, nx) {
    const rows = [], add = (h, t, why, min, extra = "") => rows.push({ h, t, why, min, extra }); const due = X.countDue(), redo = X.resolveDue(), st = PathPlay.labStats(), done = Object.keys(X.S.progress.lessons).filter((id) => X.isDone(id) && X.lessonOf(id));
    const mine = (cur && X.lessonOf(cur).labs) || [], pool = [cur, ...done].filter(Boolean).flatMap((id) => X.lessonOf(id).labs || []), lab = [...new Set(pool)].filter((k) => PathLabs[k]).sort((a, b) => (st[a] ? 1 + !!st[a].clean : 0) - (st[b] ? 1 + !!st[b].clean : 0))[0];
    const cards = () => due && add("#review", `Review ${plural(Math.min(due, time === "10" ? 40 : due), "card")}`, "Due today, so this is the moment they stick.", Math.max(2, Math.ceil(Math.min(due, time === "10" ? 40 : due) / 5)));
    const doLab = () => lab && add("#i-lab-" + lab, PathLabs[lab].title, st[lab] ? "A lab you've tried before. Go for a clean run." : mine.includes(lab) ? "A lab from the lesson you're on." : "A lab from a lesson you've finished.", 5);
    const again = (n) => redo.length && add("#labs", redo.length === 1 ? `Redo “${redo[0][0] && X.problemIndex[redo[0][0]].name}”` : `Redo ${plural(Math.min(n, redo.length), "problem")}`, "From scratch, without looking.", 25 * Math.min(n, redo.length));
    const mix = () => done.filter((id) => X.lessonOf(id).play).length > 2 && add("#i-mix", "Mixed practice", "Short questions from lessons you've finished.", 10);
    if (time === "10") { cards(); doLab(); mix(); if (!rows.length || rows.length < 2) add("#labs", "Pick any practice lab", "Play an algorithm by hand. No setup needed.", 5); }
    else {
      if (time === "180") { mix(); } cards(); const main = cur || nx;
      // The lesson itself is in the big card above, so it isn't listed again here.
      if (main) { const s = state(main), left = (s.l.problems || []).filter((p) => p.level === "core" && !["ac", "hint", "sol"].includes(X.S.progress.problems[p.id])); if (time === "180" && left.length) add(`#l-${main}`, left.length === 1 ? "Its last core problem" : `Its ${left.length} core problems`, "Solve them in your own editor or on the judge.", 25 * left.length, ` data-problems="${main}"`); }
      doLab(); again(time === "180" ? 3 : 1); if (time === "180" && cur && nx && cur !== nx) add(href(nx), X.lessonOf(nx).title, "Next in the path, if you still have energy.", null);
    }
    if (rows.length < 2 && !rows.some((x) => x.h === "#labs")) add("#labs", "Pick a practice lab", "Play an algorithm by hand. No setup needed.", 5);
    const mins = (m) => (m == null ? "" : m < 60 ? `${m} min` : `${hrs(m / 60)} h`);
    return `${time === "10" || !(cur || nx) ? "" : `<p class="mut sm plan-n">${time === "60" ? "Start with the lesson above. If there's time left:" : "Start with the lesson above, then:"}</p>`}<ol class="plan">${rows.map((r) => `<li><a href="${r.h}"${r.extra}><span class="pt">${X.esc(r.t)}</span><span class="pw">${X.esc(r.why)}</span><span class="pm">${mins(r.min)}</span>${IC.go}</a></li>`).join("")}</ol>`;
  }
  function week() {
    const t = X.today(), out = []; for (let d = t - 6; d <= t; d++) { const k = X.dayStr(d), h = X.S.logs[k] ? Number(X.S.logs[k].h) || 0 : 0, n = new Date(d * 864e5).toLocaleDateString("en", { weekday: "long", timeZone: "UTC" }); out.push(`<li class="${h ? "on" : ""}${d === t ? " now" : ""}"><span aria-hidden="true">${n[0]}</span><i>${h ? IC.check : ""}</i><span class="sr">${n}: ${h ? hrs(h) + " hours" : "nothing logged"}</span></li>`); }
    return `<ul class="week">${out.join("")}</ul>`;
  }
  function home(v) {
    const nx = X.nextUp(), R = recent(), open = R.find((x) => !X.isDone(x.id) && x.pct > 0 && (x.real || X.touched(x.id))), cur = open && open.id, main = cur || nx, st = X.streak(), hr = new Date().getHours(), time = LS(TIME, "60"), qs = X.quests(), log = X.S.logs[X.todayStr()], fresh = !R.length && !Object.keys(X.S.progress.lessons).length, focus = X.focus();
    const hi = hr < 5 ? "Up late" : hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening"; let now = "";
    if (main) {
      const s = state(main), ph = phaseOf(main), how = s.p ? s.p.how : X.getMode(), other = how === "immersive" ? "read" : "immersive", core = (s.l.problems || []).filter((p) => p.level === "core").length;
      now = `<section class="now" aria-labelledby="now-t"><p class="ph-l">${cur ? "Continue" : fresh ? "Start here" : "Next lesson"} · ${X.esc(ph.title)}</p><h2 id="now-t">${X.esc(s.l.title)}</h2><p class="mut">${s.p ? `${s.p.pct}% through${s.p.at && !/^(Start|Done)$/.test(s.p.at) ? `, at “${X.esc(s.p.at)}”` : ""}` : `${hoursText(s.l)}${core ? ` · ${plural(core, "core problem")}` : ""}`}</p>${s.p ? `<div class="bar" role="img" aria-label="${s.p.pct} percent"><i style="width:${s.p.pct}%"></i></div>` : ""}<div class="now-a"><a class="btn" href="${href(main, how)}" data-resume="${main}">${s.p ? "Continue" : "Start"}</a><a class="alt" href="${href(main, other)}">${other === "read" ? "Open as a document" : "Open in immersive mode"}</a></div>${cur && nx && nx !== cur ? `<p class="then">Next in ${focus ? "your focus" : "the path"}: <a href="${href(nx)}">${X.esc(X.lessonOf(nx).title)}</a></p>` : ""}</section>`;
    } else now = `<section class="now"><h2>You've finished every lesson</h2><p class="mut">Keep the habit going with contests, upsolving and mixed practice.</p><div class="now-a"><a class="btn" href="#i-mix">Mixed practice</a></div></section>`;
    const rest = R.filter((x) => x.id !== main).slice(0, 3), xp = X.XP;
    v.innerHTML = `<header class="pg-h"><h1>${hi}</h1><p>${st ? `${st}-day streak. ${log && log.h ? "Today counts already." : "Study a little today to keep it."}` : fresh ? "Everything you do is saved in this browser. You can take a backup in Settings." : "One lesson and a few problems make a good day."}</p></header>
      <div class="home"><div class="col">${now}
        <section aria-labelledby="fit-t"><div class="sec-h"><h2 id="fit-t">How much time do you have?</h2><div class="seg" role="radiogroup" aria-labelledby="fit-t">${TIMES.map(([k, t]) => `<button type="button" role="radio" data-time="${k}" aria-checked="${k === time}" tabindex="${k === time ? 0 : -1}">${t}</button>`).join("")}</div></div><div id="plan">${plan(time, cur, nx)}</div></section>${road()}</div>
      <aside class="col side"><section aria-labelledby="day-t"><h2 id="day-t">Today</h2>${week()}
          <div class="hours"><span><span id="hrs-l">Studied today</span> <output id="hrs" aria-labelledby="hrs-l">${PathStudy.hm(log ? log.h * 3600 : 0)}</output></span><button type="button" data-h="-0.5" aria-label="Take off half an hour" title="Take off half an hour">−</button><button type="button" data-h="0.5" aria-label="Add half an hour" title="Add half an hour you did elsewhere">+</button></div>
          <div class="st-focus"><button type="button" class="alt" data-open="timer">Start a focus round</button><a class="alt" href="#progress">Study log</a></div>
          <ul class="qs">${qs.map((q) => { const ok = q.have >= q.need; return `<li class="${ok ? "ok" : ""}"><i>${ok ? IC.check : ""}</i><span>${X.esc(q.t)}</span><em>${ok ? "done" : `${q.have} of ${q.need}`}</em></li>`; }).join("")}</ul><p class="mut sm">${X.day().cleared ? "All four done. See you tomorrow." : `All four give a bonus of ${xp.clear} XP.`}</p></section>
        ${rest.length ? `<section aria-labelledby="rec-t"><h2 id="rec-t">Recently open</h2><ul class="rec">${rest.map((x) => `<li><a href="${href(x.id, x.how)}" data-resume="${x.id}"><span>${X.esc(X.lessonOf(x.id).title)}</span><em>${X.isDone(x.id) ? "done" : x.pct + "%"}</em></a></li>`).join("")}</ul></section>` : ""}</aside></div>`;
    const seg = v.querySelector(".seg"), pick = (b) => { seg.querySelectorAll("button").forEach((x) => { x.setAttribute("aria-checked", String(x === b)); x.tabIndex = x === b ? 0 : -1; }); put(TIME, b.dataset.time); v.querySelector("#plan").innerHTML = plan(b.dataset.time, cur, nx); };
    seg.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pick(b); }); seg.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const B = [...seg.children], b = B[(B.indexOf(document.activeElement) + d + B.length) % B.length]; b.focus(); pick(b); });
    v.querySelector(".hours").addEventListener("click", (e) => { const b = e.target.closest("[data-h]"); if (!b) return; const k = X.todayStr(), o = X.S.logs[k] || { h: 0, note: "" }, h = Math.max(0, Math.min(24, (Number(o.h) || 0) + +b.dataset.h)), x0 = X.xpTotal(); if (h === 0 && !o.note && !o.a) delete X.S.logs[k]; else X.S.logs[k] = { ...o, h }; X.persist("logs"); const d = b.dataset.h; home(v); v.querySelector(`[data-h="${d}"]`).focus(); X.sfx("tick"); if (+d > 0) X.reward(x0); });
  }

  // ---------- the road ahead: four stops, where you are, and what's left to the next one ----------
  const STOPS = [["Uni DSA", ["1A", "1B", "1C"], "you've covered your whole uni course"], ["Core DSA", ["2"], "you can solve most medium problems"], ["Interviews", ["L", "T"], "you're ready for interviews"], ["ICPC", ["3"], "you're ready for ICPC regionals"]];
  function road() {
    const st = STOPS.map(([n, ph, goal]) => { const ids = X.S.order.filter((id) => ph.includes(phaseOf(id).id)); let all = 0, left = 0, todo = null; ids.forEach((id) => { const l = X.lessonOf(id), h = Number(l.hours) || 0, p = X.isDone(id) ? null : place(id); all += h; if (X.isDone(id)) return; todo = todo || id; left += h * (1 - (p && p.real ? p.pct / 100 : 0)); }); return { n, goal, all, left, todo, ph: phaseOf(todo || ids[0]).id }; });
    const k = st.findIndex((s) => s.todo); if (k < 0) return ""; const c = st[k], total = st.reduce((a, s) => a + s.left, 0), rnd = (h) => (h < 10 ? hrs(h) : Math.round(h));
    return `<section class="road" aria-labelledby="road-t"><h2 id="road-t">Your road</h2><ol class="map">${st.map((s, i) => `<li class="${!s.todo ? "ok" : i === k ? "here" : ""}" style="--p:${s.all ? Math.round((1 - s.left / s.all) * 100) : 0}%"><a href="#p-${s.ph}"${i === k ? ' aria-current="step"' : ""}><i>${s.todo ? "" : IC.check}</i><b>${s.n}</b><small>${s.todo ? `${rnd(s.left)} h left` : "done"}</small></a></li>`).join("")}</ol><p class="mut">About ${rnd(c.left)} hours until ${c.goal}${k < 3 ? `, and ${rnd(total)} to finish everything` : ""}.</p></section>`;
  }

  // ---------- a quiet word after 50 minutes ----------
  // Study time counts across lessons and both modes; 15 minutes away counts as a break. Says yes once, at a moment where a line can be shown.
  const REST = "the-path-rest";
  function rest(canShow) { const now = Date.now(), r = LS(REST, null) || {}; if (!r.s || now - r.l > 9e5) r.s = now; r.l = now; if (PathStudy.running()) r.s = now; const due = canShow && X.restOn() && now - r.s >= 3e6; if (due) r.s = now; put(REST, r); return due; }
  function restNote() { const p = document.createElement("p"); p.className = "rest"; p.textContent = "That's about 50 minutes of study. Five minutes away from the screen will help it stick. Your place is saved."; return p; }

  // ---------- Lessons ----------
  function lessons(v, pid) {
    const P = X.S.m.phases, nx = X.nextUp(), ph = P.find((p) => p.id === pid) || (nx && phaseOf(nx)) || P[0], st = X.phaseStats(ph), hide = LS(HIDE, false), foc = X.focus() === ph.id, un = (p) => X.phaseStats(p);
    const rows = ph.lessons.map((id, i) => { const s = state(id); if (hide && s.done) return ""; const meta = [s.p ? `${s.p.pct}% through` : hoursText(s.l), s.n ? `${s.ok}/${s.n} problems` : ""].filter(Boolean).join(" · ");
      return `<li><a href="${href(id, s.p && s.p.how)}" data-resume="${id}" class="${s.done ? "done" : s.p ? "part" : ""}"${id === nx ? ' aria-describedby="nx"' : ""}><span class="ln" ${s.p ? `style="--p:${s.p.pct}%"` : ""}>${s.done ? IC.check : i + 1}</span><span class="lt">${X.esc(s.l.title)}${id === nx ? ' <b id="nx">Next</b>' : ""}</span><span class="lm">${s.done ? "Done · " : ""}${meta}</span></a></li>`; }).join("");
    v.innerHTML = `<header class="pg-h sec-h"><h1>Lessons</h1><a class="alt to-notes" href="#notes">Your notes</a></header><div class="course"><nav class="parts" aria-label="Parts of the course">${P.map((p) => { const s = un(p); return `<a href="#p-${p.id}" ${p === ph ? 'aria-current="page"' : ""}><span>${X.esc(p.title)}</span><em>${s.done}/${s.total}</em></a>`; }).join("")}</nav>
      <label class="parts-s"><span class="sr">Part of the course</span><select>${P.map((p) => { const s = un(p); return `<option value="${p.id}" ${p === ph ? "selected" : ""}>${X.esc(p.title)} (${s.done}/${s.total})</option>`; }).join("")}</select></label>
      <section aria-labelledby="part-t"><div class="part-h"><div><h2 id="part-t">${X.esc(ph.title)}</h2><p class="mut">${X.esc(ph.when)}${st.core ? ` · ${st.coreSolved} of ${st.core} core problems solved` : ""}</p></div><button type="button" class="btn ghost" id="focus" aria-pressed="${foc}">${foc ? "Your focus" : "Focus on this"}</button></div>
        <label class="chk"><input type="checkbox" id="hide" ${hide ? "checked" : ""}> Hide finished lessons</label>${rows ? `<ol class="less">${rows}</ol>` : `<p class="mut">Everything in this part is finished.</p>`}</section></div>`;
    v.querySelector(".parts-s select").addEventListener("change", (e) => { location.hash = "p-" + e.target.value; });
    v.querySelector("#hide").addEventListener("change", (e) => { put(HIDE, e.target.checked); lessons(v, ph.id); v.querySelector("#hide").focus(); });
    v.querySelector("#focus").addEventListener("click", () => { X.focus(foc ? "" : ph.id); lessons(v, ph.id); v.querySelector("#focus").focus(); X.toast(foc ? "↩️" : "🎯", foc ? "Back to the normal order" : `Focus: ${ph.title}`, foc ? "The next lesson follows the whole path again." : "Home now suggests lessons from this part first."); });
  }

  // ---------- Problems to redo (on the practice page) ----------
  function redo(box, again) {
    const due = X.resolveDue(), later = Object.entries(X.S.progress.resolve).filter(([p, r]) => X.problemIndex[p] && r.next > X.today()).length;
    box.innerHTML = `<h2>Redo from scratch</h2>${due.length ? `<ul class="redo">${due.map(([pid, r]) => { const i = X.problemIndex[pid], n = X.esc(i.name); return `<li><span class="rn">${i.url ? `<a href="${X.esc(i.url)}" target="_blank" rel="noopener">${n}</a>` : n}<small>${X.esc(X.lessonOf(i.lesson).title)} · round ${r.st + 1} of 3</small></span><button class="btn small" data-redo="${X.esc(pid)}">Redid it</button><button class="btn small ghost" data-stuck="${X.esc(pid)}">Still stuck</button></li>`; }).join("")}</ul>` : `<p class="mut">Nothing due${later ? `, ${later} coming up later` : ""}. Problems you mark “with hints” or “read solution” return here after 3, 7 and 21 days.</p>`}`;
    box.onclick = (e) => { const b = e.target.closest("[data-redo],[data-stuck]"); if (!b) return; X.redid(b.dataset.redo || b.dataset.stuck, !!b.dataset.redo); redo(box); const n = box.querySelector("button"); if (n) n.focus(); };
  }

  // ---------- Progress ----------
  function progress(v) {
    const li = X.lvlInfo(), vc = X.verdictCounts(), S = X.S, tot = Object.values(S.logs).reduce((a, x) => a + (Number(x.h) || 0), 0), all = Object.keys(S.m.lessons).length, dn = Object.keys(S.progress.lessons).filter((id) => X.isDone(id) && X.lessonOf(id)).length, ac = X.achCtx(), got = X.ACH.filter((a) => a[4](ac)), next = X.ACH.filter((a) => !a[4](ac)), E = Object.entries(S.logs).sort((a, b) => (a[0] < b[0] ? 1 : -1)), xp = X.XP;
    const ach = (l, ok) => `<ul class="ach2">${l.map(([, ic, n, d]) => `<li class="${ok ? "ok" : ""}"><span aria-hidden="true">${ok ? ic : "🔒"}</span><b>${X.esc(n)}</b><small>${X.esc(d)}</small></li>`).join("")}</ul>`, stat = (n, t) => `<div><dt>${t}</dt><dd>${n}</dd></div>`;
    v.innerHTML = `<header class="pg-h"><h1>Progress</h1></header>
      <section class="lvl" aria-label="Level"><p><b>Level ${li.L}</b> ${X.esc(li.title)}</p><div class="bar" role="img" aria-label="${li.into} of ${li.need} XP to level ${li.L + 1}"><i style="width:${li.pct}%"></i></div><p class="mut sm">${li.into} of ${li.need} XP to level ${li.L + 1} · ${li.xp} XP in total</p></section>
      <dl class="nums">${stat(`${dn}<small> of ${all}</small>`, "lessons")}${stat(vc.ac, "solved alone")}${stat(vc.hint, "with hints")}${stat(vc.sol, "read solution")}${stat(X.streak(), "day streak")}${stat(hrs(tot), "hours")}</dl>
      ${PathStudy.panel()}
      <div class="two"><section><h2>Every day</h2><div class="heat" id="heat" role="img" aria-label="Hours per day over the last 16 weeks, ${hrs(tot)} hours in total"></div><div class="legend" aria-hidden="true">Less ${[0, 1, 2, 3, 4].map((k) => `<i style="background:var(--heat-${k})"></i>`).join("")} 8 h or more</div>
        <form class="log" id="logform"><label>Date<input type="date" id="log-date" value="${X.todayStr()}" max="${X.todayStr()}" required></label><label>Hours<input type="number" id="log-hours" min="0" max="24" step="any" required inputmode="decimal"></label><label class="note-field">What you did<input type="text" id="log-note" maxlength="200" placeholder="Prefix sums, 4 problems"></label><button class="btn" type="submit">Save day</button></form>
        <ul class="list loglist" id="loglist">${E.length ? E.slice(0, LOGN).map(([d, x]) => `<li><span class="d">${X.esc(d)}</span><span class="h">${PathStudy.hm((Number(x.h) || 0) * 3600)}</span><span class="n">${X.esc(x.note || "")}<small>${PathStudy.detail(d)}</small></span><button class="x" data-del="${X.esc(d)}" aria-label="Delete the entry for ${X.esc(d)}">Delete</button></li>`).join("") : `<li class="mut" style="display:block">Nothing here yet. Study for five minutes and today appears.</li>`}</ul>${E.length > LOGN ? `<button type="button" class="alt" id="log-all">Show all ${E.length} days</button>` : ""}${E.length ? '<p><button type="button" class="alt" id="log-csv">Download the log for a spreadsheet</button></p>' : ""}</section>
      <section><h2>Parts of the course</h2>${S.m.phases.map((p) => { const s = X.phaseStats(p); return `<a class="bar-row" href="#p-${p.id}"><span class="lbl">${X.esc(p.title)}</span><span class="num">${s.done}/${s.total}${s.core ? ` · ${s.coreSolved}/${s.core} core` : ""}</span><span class="bar"><i style="width:${s.total ? (s.done / s.total) * 100 : 0}%"></i></span></a>`; }).join("")}</section></div>
      <section><h2>Achievements <small>${got.length} of ${X.ACH.length}</small></h2>${got.length ? ach(got, true) : ""}<details ${got.length ? "" : "open"}><summary>${got.length ? `${next.length} still to get` : "What you can earn"}</summary>${ach(next, false)}</details></section>
      <section><h2>How XP works</h2><p class="mut">Finish a lesson: ${xp.lesson}. Solve a problem: ${xp.ac}, with hints ${xp.hint}, after reading the solution ${xp.sol}. Redo a problem: ${xp.redo}. Review a card: ${xp.card}. Log an hour: ${xp.hour}. All four daily goals: ${xp.clear}.</p></section>`;
    PathStudy.wire(v, () => progress(v)); const C = v.querySelector("#log-csv"); if (C) C.addEventListener("click", PathStudy.csv);
    X.renderHeat(); const D = v.querySelector("#log-date"), H = v.querySelector("#log-hours"), N = v.querySelector("#log-note"), fill = () => { const x = S.logs[D.value]; H.value = x ? Math.round(x.h * 100) / 100 : ""; N.value = x ? x.note || "" : ""; }; fill(); D.addEventListener("change", fill);
    v.querySelector("#logform").addEventListener("submit", (e) => { e.preventDefault(); const h = parseFloat(H.value); if (!D.value || isNaN(h) || h < 0) return; const x0 = X.xpTotal(); S.logs[D.value] = { ...S.logs[D.value], h: Math.min(24, Math.round(h * 100) / 100), note: N.value.trim().slice(0, 200) }; X.persist("logs"); X.sfx("solve"); progress(v); X.reward(x0, { burst: 30 }); });
    v.querySelector("#loglist").addEventListener("click", (e) => { const b = e.target.closest("[data-del]"); if (!b) return; const k = b.dataset.del, old = S.logs[k], back = PathStudy.drop(k); delete S.logs[k]; X.persist("logs"); progress(v); X.toast("🗑️", `Deleted ${k}`, "", "", ["Undo", () => { back(); S.logs[k] = old; X.persist("logs"); if (location.hash === "#progress") progress(v); }]); });
    const A = v.querySelector("#log-all"); if (A) A.addEventListener("click", () => { LOGN = 1e4; progress(v); });
  }
  let LOGN = 7;

  // ---------- Settings: backup ----------
  // Only learning data. API keys never go into the file.
  const KEYS = ["the-path-v1", "the-path-immersive", "the-path-labs", "the-path-game", "the-path-ach-seen", "the-path-mode", "the-path-warm", "the-path-day", "the-path-focus", "the-path-notes", "the-path-study", READ, TIME, HIDE];
  function backup() {
    const data = {}; KEYS.forEach((k) => { const s = localStorage.getItem(k); if (s != null) data[k] = s; }); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "the-path", v: 1, date: X.todayStr(), data }, null, 1)], { type: "application/json" })); a.download = `the-path-backup-${X.todayStr()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  async function restore(file, say) {
    let o; try { o = JSON.parse(await file.text()); const p = JSON.parse(o.data["the-path-v1"] || "{}"); if (o.app !== "the-path" || Object.entries(o.data).some(([k, s]) => !KEYS.includes(k) || typeof s !== "string")) throw 0; for (const k of KEYS) if (o.data[k] && k !== "the-path-mode") JSON.parse(o.data[k]); o.n = Object.values((p.progress || {}).lessons || {}).filter((x) => x === "done").length; } catch (e) { say("That file isn't a backup from this site. Nothing was changed."); return; }
    const mine = Object.keys(X.S.progress.lessons).filter(X.isDone).length; if (!confirm(`Replace what's in this browser (${plural(mine, "finished lesson")}) with the backup from ${o.date} (${plural(o.n, "finished lesson")})?`)) { say("Nothing was changed."); return; }
    KEYS.forEach((k) => { if (o.data[k] != null) localStorage.setItem(k, o.data[k]); else localStorage.removeItem(k); }); location.reload();
  }
  window.PathPages = { init: (x) => (X = x), rest, restNote, home, lessons, progress, redo, noteReading, place, recent, backup, restore };
})();
