// Practice cards and the visual player: turns a visual's frames, a prediction, a syntax drill,
// a line-ordering puzzle or a recall prompt into something you can touch.
(() => {
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const btn = (label, cls, fn) => { const b = el("button", cls, label); b.type = "button"; b.addEventListener("click", fn); return b; };

  // ---------- Drawing one frame ----------
  const lab = (t) => (t ? `<span class="vz-lab">${esc(t)}</span>` : "");
  const show = (v) => esc(typeof v === "number" && !Number.isInteger(v) ? v.toFixed(2) : v);
  // Rows with `t` can be tapped: each piece carries data-t="<t>:<key>" for the labs.
  const T = (r, k, p = r.t) => (p ? ` data-t="${p}:${esc(k)}"` : "");
  let uid = 0;
  const DRAW = {
    arr: (r, n) => `<div class="vz-row${Object.keys(r.ptr).length ? "" : " nop"}">${lab(r.label)}<div class="vz-cells">${r.cells.map((c, i) => `<div class="vz-c ${r.st[i] || ""}${String(c ?? "").length > 3 ? " long" : ""}" data-key="a${n}-${r.ids ? r.ids[i] : i}"${T(r, i)}><i class="vz-p">${esc(r.ptr[i] || "")}</i><b>${show(c)}</b>${r.idx ? `<s>${i}</s>` : ""}</div>`).join("")}</div></div>`,
    bars: (r, n) => { const v = r.cells.map(Number), lo = Math.min(0, ...v), hi = Math.max(1, ...v), H = 150, u = H / (hi - lo); return `<div class="vz-row${Object.keys(r.ptr).length ? "" : " nop"}">${lab(r.label)}<div class="vz-bars">${v.map((x, i) => `<div class="vz-b ${r.st[i] || ""}" data-key="b${n}-${r.ids ? r.ids[i] : i}"${T(r, i)}><em>${x}</em>${r.water && r.water[i] ? `<u style="height:${r.water[i] * u}px"></u>` : ""}<b style="height:${Math.max(4, (x - lo) * u)}px"></b><i class="vz-p">${esc(r.ptr[i] || "")}</i></div>`).join("")}</div></div>`; },
    grid: (r, n) => { const m = Math.max(...r.cells.map((x) => x.length)), R = r.rows, C = r.cols, hd = (v, i) => (v === true ? i : v[i] ?? ""), wide = r.cells.some((x) => x.some((c) => String(c ?? "").length > 5)); return `<div class="vz-row">${lab(r.label)}<div class="vz-scroll"><div class="vz-grid${wide ? " lines" : ""}" style="grid-template-columns:${R ? "auto " : ""}repeat(${m},${wide ? "max-content" : "minmax(34px,46px)"})">${C ? (R ? "<span></span>" : "") + Array.from({ length: m }, (_, j) => `<s>${esc(hd(C, j))}</s>`).join("") : ""}${r.cells.map((row, i) => (R ? `<s>${esc(hd(R, i))}</s>` : "") + row.map((c, j) => `<div class="vz-g ${r.st[i + "," + j] || ""}" ${r.ids ? `data-key="g${n}-${r.ids[i][j]}"` : ""}${T(r, i + "," + j)}>${show(c)}</div>`).join("")).join("")}</div></div></div>`; },
    text: (r) => `<p class="vz-text">${esc(r.t)}</p>`,
    stack: (r) => `<div class="vz-row">${lab(r.label)}<div class="vz-stack">${r.cells.length ? r.cells.map((c, i) => `<div class="${r.st[i] || ""}"${T(r, i)}>${show(c)}</div>`).reverse().join("") : `<div class="vz-empty">empty</div>`}</div></div>`,
    groups: (r) => `<div class="vz-row"><div class="vz-groups">${r.groups.map((g, i) => `<div class="${(r.st || {})[i] || ""}"${T(r, i)}>${g.map((x) => `<b>${show(x)}</b>`).join("")}</div>`).join("")}</div></div>`,
    map: (r) => `<div class="vz-row">${lab(r.label)}<div class="vz-map">${r.pairs.length ? r.pairs.map(([k, v]) => `<div class="${k === r.hot ? "cur" : ""}"${T(r, k)}><b>${show(k)}</b><span>${show(v)}</span></div>`).join("") : `<div class="vz-empty">empty</div>`}</div></div>`,
    buckets: (r) => `<div class="vz-row"><div class="vz-buckets">${r.buckets.map((b, i) => `<div class="${i === r.hot ? "cur" : ""}"${T(r, i)}><s>${i}</s>${b.map((x) => `<b class="${x === r.key ? "ok" : ""}">${show(x)}</b>`).join('<i>→</i>') || '<span class="vz-empty">empty</span>'}</div>`).join("")}</div></div>`,
    mem: (r) => `<div class="vz-row">${lab(r.label)}<div class="vz-mem">${r.boxes.map((b) => `<div class="${b.st || ""}"${T(r, b.label)}><s>${esc(b.label)}</s><b>${show(b.value ?? "")}</b>${b.to ? `<i>→ ${esc(b.to)}</i>` : ""}</div>`).join("")}</div></div>`,
    race: (r) => { const f = (x) => (x > 1e15 ? "10^" + Math.round(Math.log10(x === Infinity ? 1e308 : x)) + (x === Infinity ? " or more" : "") : Math.round(x).toLocaleString("en")), T = (x) => { const s = x / 1e8; return s < 1 ? "instant" : s < 90 ? Math.round(s) + " s" : s < 5400 ? Math.round(s / 60) + " min" : s < 172800 ? Math.round(s / 3600) + " h" : s < 3e9 ? Math.round(s / 86400).toLocaleString("en") + " days" : "longer than your life"; }; return `<div class="vz-race">${r.items.map(([k, x], i) => `<div class="${i === r.hot ? "cur" : ""}"><b>${esc(k)}</b><span><i style="width:${Math.min(100, 4 + (Math.log10(Math.max(1, x)) / 12) * 96)}%"></i></span><em>${f(x)}</em><s>${T(x)}</s></div>`).join("")}</div><p class="vz-cap">Steps for n = ${r.n.toLocaleString("en")}. Bar length is on a log scale.</p>`; },
    spans: (r) => { const all = r.spans.concat(r.out), hi = Math.max(1, ...all.map((x) => x[1])), lo = Math.min(0, ...all.map((x) => x[0])), b = ([s, e], c) => { const L = ((s - lo) / (hi - lo)) * 100, W = Math.max(1.5, ((e - s) / (hi - lo)) * 100); return `<div><i class="${c}" style="left:${L}%;width:${W}%"></i><s style="left:${Math.min(86, L)}%">${s}–${e}</s></div>`; }; return `<div class="vz-spans">${r.spans.map((x, i) => b(x, i === r.cur ? "cur" : "win")).join("")}${r.out.length ? `<hr>${r.out.map((x) => b(x, "ok")).join("")}` : ""}</div>`; },
    ring: (r) => { const p = Array.from({ length: r.m }, (_, i) => { const t = -Math.PI / 2 + (2 * Math.PI * i) / r.m; return `<g class="vz-n ${r.st[i] || ""}"${T(r, i)}>${r.t ? `<circle class="vz-hit" cx="${50 + 21 * Math.cos(t)}" cy="${26 + 21 * Math.sin(t)}" r="6"/>` : ""}<circle cx="${50 + 21 * Math.cos(t)}" cy="${26 + 21 * Math.sin(t)}" r="4"/><text x="${50 + 21 * Math.cos(t)}" y="${26 + 21 * Math.sin(t)}">${i}</text></g>`; }); return `<svg class="vz-svg" viewBox="0 0 100 52" role="img" aria-label="Clock with ${r.m} positions"><circle class="vz-ring" cx="50" cy="26" r="21"/>${p.join("")}</svg>`; },
    graph: (r) => {
      const at = Object.fromEntries(r.nodes.map((n) => [n.id, n])), id = "ah" + ++uid; let R = 4.2;
      r.nodes.forEach((a, i) => r.nodes.slice(i + 1).forEach((b) => { const d = Math.hypot(a.x - b.x, a.y - b.y); if (d) R = Math.min(R, d * 0.42); })); R = Math.max(2, R);
      const E = r.edges.map((e, ei) => {
        const a = at[e.a], b = at[e.b]; if (!a || !b) return ""; const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d, x1 = a.x + ux * R, y1 = a.y + uy * R, x2 = b.x - ux * (R + (e.dir ? 1 : 0)), y2 = b.y - uy * (R + (e.dir ? 1 : 0)), bend = e.bend ? Math.min(13, 4 + d * 0.16) * (b.x < a.x ? 1 : -1) : 0, mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend;
        return `<path class="vz-e ${e.st || ""}" d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" ${e.dir ? `marker-end="url(#${id})"` : ""}/>${r.te ? `<path class="vz-hit vz-eh"${T(r, e.id ?? ei, r.te)} d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}"/>` : ""}${e.w != null ? `<g class="vz-w"><rect x="${mx - 2.6}" y="${my - 2.3}" width="5.2" height="4.6" rx="1.4"/><text x="${mx}" y="${my}">${e.w}</text></g>` : ""}`;
      });
      const H = Math.max(r.h, ...r.nodes.filter((n) => n.sub != null).map((n) => n.y + R + 4.4));
      // Put a node's small label on the first side that no line runs through.
      const subText = (n) => {
        const t = String(n.sub), hw = t.length * 0.82, at = new Map(r.nodes.map((m) => [m.id, m])), dirs = r.edges.filter((e) => e.a === n.id || e.b === n.id).map((e) => at.get(e.a === n.id ? e.b : e.a)).filter((m) => m && m !== n).map((m) => { const d = Math.hypot(m.x - n.x, m.y - n.y) || 1; return [(m.x - n.x) / d, (m.y - n.y) / d]; });
        const spots = [[0, R + 2.6], [0, -R - 2.4], [R + hw + 1, 0], [-R - hw - 1, 0], [R + hw - 0.5, R], [-R - hw + 0.5, R], [R + hw - 0.5, -R], [-R - hw + 0.5, -R]];
        const free = ([x, y]) => { const X = n.x + x, Y = n.y + y; if (X - hw < 0 || X + hw > 100 || Y < 1.4 || Y > H - 1.2) return false; if (r.nodes.some((m) => m !== n && Math.abs(m.x - X) < R + hw && Math.abs(m.y - Y) < R + 1.4)) return false; return dirs.every(([dx, dy]) => { for (let k = R; k < R + 2 * hw + 5; k += 0.5) if (Math.abs(dx * k - x) < hw + 0.5 && Math.abs(dy * k - y) < 1.7) return false; return true; }); };
        const [x, y] = spots.find(free) || spots[0]; return `<text class="vz-sub" x="${n.x + x}" y="${n.y + y}">${esc(t)}</text>`;
      };
      const N = r.nodes.map((n) => { const s = String(n.label), fs = Math.min(R * 0.95, (R * 2.6) / Math.max(1, s.length)); return `<g class="vz-n ${n.st || ""}"${T(r, n.id)}>${r.t ? `<circle class="vz-hit" cx="${n.x}" cy="${n.y}" r="${Math.max(R, 6.2)}"/>` : ""}<circle cx="${n.x}" cy="${n.y}" r="${R}"/><text x="${n.x}" y="${n.y}" style="font-size:${fs}px">${esc(s)}</text>${n.sub != null ? `${subText(n)}` : ""}</g>`; });
      return `<svg class="vz-svg" viewBox="0 0 100 ${H}" style="max-height:min(${Math.max(200, H * 6)}px, 36vh)" role="img" aria-label="Diagram with ${r.nodes.length} nodes"><defs><marker id="${id}" viewBox="0 0 6 6" refX="5" refY="3" markerUnits="userSpaceOnUse" markerWidth="2.6" markerHeight="2.6" orient="auto-start-reverse"><path d="M0 0L6 3L0 6z"/></marker></defs>${E.join("")}${N.join("")}</svg>`;
    },
  };
  function draw(host, fr) {
    const old = {}; if (!calm()) host.querySelectorAll("[data-key]").forEach((e) => (old[e.dataset.key] = e.getBoundingClientRect()));
    host.innerHTML = (fr.rows || []).map((r, i) => (DRAW[r.k] ? DRAW[r.k](r.k === "arr" || r.k === "bars" ? { ...r, st: r.st || {}, ptr: r.ptr || {} } : r.k === "stack" || r.k === "grid" ? { ...r, st: r.st || {} } : r, i) : "")).join("") + (fr.vars && Object.keys(fr.vars).length ? `<div class="vz-vars">${Object.entries(fr.vars).map(([k, v]) => `<span>${esc(k)} <b>${show(v)}</b></span>`).join("")}</div>` : "");
    // Values that moved glide to their new place, so a swap looks like a swap.
    if (!calm()) host.querySelectorAll("[data-key]").forEach((e) => { const o = old[e.dataset.key]; if (!o) return; const n = e.getBoundingClientRect(), dx = o.left - n.left, dy = e.classList.contains("vz-b") ? 0 : o.top - n.top; if (Math.abs(dx) > 1 || Math.abs(dy) > 1) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }); });
  }

  // A row of answers. Calls done(correct) once.
  function choices(opts, a, why, cx, done) {
    const box = el("div", "im-opts"), msg = el("p", "im-why"); msg.setAttribute("aria-live", "polite"); let over = false;
    opts.forEach((o, i) => box.append(btn(`<kbd>${i + 1}</kbd><span>${cx.inline ? cx.inline(o) : esc(o)}</span>`, "im-opt", () => {
      if (over) return; over = true; const ok = i === a; [...box.children].forEach((b, j) => { b.disabled = true; if (j === a) b.classList.add("ok"); else if (j === i) b.classList.add("no"); });
      msg.innerHTML = `<b>${ok ? "Yes." : "Not quite."}</b> ${cx.inline ? cx.inline(why || "") : esc(why || "")}`; msg.classList.add(ok ? "ok" : "no"); cx.sfx(ok ? "good" : "again"); done(ok);
    })));
    const w = el("div"); w.append(box, msg); return w;
  }

  // ---------- The visual player ----------
  const parse = (f, raw) => {
    if (f.kind === "ints") { const v = (String(raw).match(/-?\d+/g) || []).map(Number).filter((x) => Math.abs(x) < 1e6).slice(0, f.max); return v.length ? v : [...f.def]; }
    if (f.kind === "int") { const v = parseInt(raw, 10); return Number.isFinite(v) ? Math.max(f.lo, Math.min(f.hi, v)) : f.def; }
    if (f.kind === "str") return String(raw).slice(0, f.max) || f.def; return f.opts.includes(raw) ? raw : f.def;
  };
  const inputOf = (viz, given = {}) => Object.fromEntries(Object.entries(viz.fields).map(([k, f]) => [k, given[k] !== undefined ? (Array.isArray(given[k]) ? [...given[k]] : given[k]) : Array.isArray(f.def) ? [...f.def] : f.def]));
  function viz(item, host, cx) {
    const V = window.PathViz[item.algo]; let input = item.algo === "custom" ? { frames: item.frames } : inputOf(V, item.input), frames = V.run(JSON.parse(JSON.stringify(input))), i = 0, playing = false, run = 0;
    const pic = el("div", "vz-pic"), note = el("p", "vz-note"), quiz = el("div", "vz-quiz"), bar = el("div", "vz-bar"); note.setAttribute("aria-live", "polite"); const answered = new Set();
    const back = btn("‹", "vz-btn", () => { halt(); to(i - 1); }), play = btn("Play", "vz-btn vz-play", () => (playing ? halt() : auto())), next = btn("›", "vz-btn", () => { halt(); to(i + 1); }), scrub = el("input"), count = el("span", "vz-count");
    back.setAttribute("aria-label", "Previous frame"); next.setAttribute("aria-label", "Next frame"); scrub.type = "range"; scrub.min = 0; scrub.setAttribute("aria-label", "Frame"); scrub.addEventListener("input", () => { halt(); to(+scrub.value, true); });
    const open = () => frames[i].ask && !answered.has(i);
    function to(k, quiet) {
      k = Math.max(0, Math.min(frames.length - 1, k)); const moved = k !== i; i = k; const fr = frames[i]; draw(pic, fr); note.textContent = fr.note || ""; quiz.innerHTML = "";
      if (open()) { quiz.append(el("p", "vz-q", esc(fr.ask.q)), choices(fr.ask.opts, fr.ask.a, fr.ask.why, { ...cx, inline: null }, () => { answered.add(i); ui(); })); }
      ui(); if (i === frames.length - 1) cx.done(); if (moved && !quiet && !playing) { cx.say([{ text: fr.note }]); cx.sfx("flip"); }
    }
    function ui() { back.disabled = i === 0; next.disabled = i === frames.length - 1; scrub.max = frames.length - 1; scrub.value = i; count.textContent = `${i + 1} / ${frames.length}`; play.textContent = playing ? "Pause" : i === frames.length - 1 ? "Replay" : "Play"; }
    function halt() { if (playing) { playing = false; run++; cx.hush(); ui(); } }
    async function auto() {
      const my = ++run; playing = true; if (i === frames.length - 1) { answered.clear(); to(0, true); } ui();
      while (playing && my === run && host.isConnected) {
        const t0 = Date.now(); if (cx.voiceOn()) await cx.say([{ text: frames[i].note }]); await new Promise((r) => setTimeout(r, Math.max(250, 1500 - (Date.now() - t0))));
        if (my !== run) return; if (open() || i === frames.length - 1) { playing = false; ui(); return; } to(i + 1, true);
      }
    }
    bar.append(back, play, next, scrub, count); const dock = el("div", "vz-dock"); dock.append(note, quiz, bar); host.append(pic, dock);
    const names = Object.entries(V.fields);
    if (names.length) {
      const d = el("details", "vz-own"), form = el("form"); d.append(el("summary", "", "Try your own numbers"), form);
      names.forEach(([k, f]) => { const l = el("label", "", `<span>${esc(f.label)}</span>`), inp = el(f.kind === "pick" ? "select" : "input"); if (f.kind === "pick") f.opts.forEach((o) => { const x = el("option", "", esc(o)); x.value = o; inp.append(x); }); else { inp.autocomplete = "off"; inp.spellcheck = false; } inp.name = k; inp.value = Array.isArray(input[k]) ? input[k].join(" ") : input[k]; l.append(inp); form.append(l); });
      const go = btn("Run it", "vz-btn", () => {}); go.type = "submit"; form.append(go);
      form.addEventListener("submit", (e) => { e.preventDefault(); halt(); const inp = {}; names.forEach(([k, f]) => { inp[k] = parse(f, form.elements[k].value); form.elements[k].value = Array.isArray(inp[k]) ? inp[k].join(" ") : inp[k]; }); try { const fr = V.run(JSON.parse(JSON.stringify(inp))); if (fr.length) { frames = fr; input = inp; } } catch (x) { note.textContent = "Those values don't work here. Try smaller ones."; return; } answered.clear(); to(0, true); cx.sfx("tick"); });
      host.append(d);
    }
    to(0, true);
    return { keys: (k) => { if (k === "ArrowRight" && i < frames.length - 1) { halt(); to(i + 1); return true; } if (k === "ArrowLeft" && i > 0) { halt(); to(i - 1); return true; } return false; }, stop: halt, context: () => `Visual "${item.title || V.title}", frame ${i + 1}: ${frames[i].note}` };
  }

  // ---------- Practice cards ----------
  const codeBox = (code, lang, cx) => { const p = el("pre"), c = el("code", "language-" + (lang || "cpp")); c.textContent = code; p.append(c); const w = el("div"); w.append(p); cx.highlight(w); return w; };
  function predict(item, host, cx) { if (item.code) host.append(codeBox(item.code, item.lang, cx)); host.append(choices(item.opts, item.a, item.why, cx, () => cx.done())); return { context: () => `Question on screen: ${item.q}\nOptions: ${item.opts.join(" | ")}` }; }
  const norm = (s) => s.trim().replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, " ").replace(/ ?([^\w ]) ?/g, "$1");
  // Syntax drill: [[answer]] or [[answer||also fine]] marks a gap to type.
  function type(item, host, cx) {
    const pre = el("pre", "ty"), code = el("code"), gaps = []; let miss = 0;
    item.code.split(/(\[\[[\s\S]+?\]\](?!\]))/).forEach((s) => { const m = s.match(/^\[\[([\s\S]+)\]\]$/); if (!m) { const x = el("span", "hljs language-" + (item.lang || "cpp")); x.textContent = s; try { if (window.hljs) x.innerHTML = window.hljs.highlight(s, { language: item.lang || "cpp" }).value; } catch (e) {} code.append(x); return; } const ans = m[1].split("||"), inp = el("input"); inp.type = "text"; inp.autocomplete = "off"; inp.autocapitalize = "off"; inp.spellcheck = false; inp.setAttribute("autocorrect", "off"); inp.style.width = Math.max(3, ans[0].length + 2) + "ch"; inp.setAttribute("aria-label", `Gap ${gaps.length + 1}`); gaps.push({ inp, ans }); code.append(inp); });
    pre.append(code); const msg = el("p", "im-why"); msg.setAttribute("aria-live", "polite"); const row = el("div", "im-row"), good = (g) => g.ans.some((a) => norm(a) === norm(g.inp.value));
    const paint = (g, final) => { const ok = good(g); g.inp.classList.toggle("ok", ok); g.inp.classList.toggle("no", final && !ok); return ok; };
    const check = () => { const ok = gaps.map((g) => paint(g, true)).every(Boolean); msg.className = "im-why " + (ok ? "ok" : "no"); if (ok) { msg.innerHTML = `<b>That compiles.</b> ${cx.inline(item.why || "")}`; gaps.forEach((g) => (g.inp.readOnly = true)); chk.disabled = true; showB.hidden = true; cx.sfx("good"); cx.done(); } else { miss++; msg.innerHTML = item.hint && miss === 1 ? `<b>Close.</b> ${cx.inline(item.hint)}` : "<b>Not yet.</b> Look at the red gaps."; showB.hidden = miss < 2; cx.sfx("again"); (gaps.find((g) => !good(g)) || gaps[0]).inp.focus(); } };
    const chk = btn("Check", "im-btn prime", check), showB = btn("Show me", "im-btn", () => { gaps.forEach((g) => { g.inp.value = g.ans[0]; paint(g); }); msg.className = "im-why"; msg.innerHTML = `Read it once, then clear a gap and type it again from memory. ${cx.inline(item.why || "")}`; showB.hidden = true; }); showB.hidden = true;
    gaps.forEach((g, i) => { g.inp.addEventListener("input", () => { g.inp.classList.remove("no"); paint(g); }); g.inp.addEventListener("keydown", (e) => { if (e.key !== "Enter") return; e.preventDefault(); e.stopPropagation(); const n = gaps.slice(i + 1).find((x) => !x.inp.value); if (n) n.inp.focus(); else check(); }); });
    row.append(chk, showB); host.append(pre, row, msg); return { focus: () => gaps[0] && gaps[0].inp.focus({ preventScroll: true }), context: () => `Syntax drill. ${item.prompt || ""}\nCode with gaps:\n${item.code.replace(/\[\[[\s\S]+?\]\](?!\])/g, "____")}` };
  }
  function order(item, host, cx) {
    const right = item.lines, pool = [...right, ...(item.extra || [])].map((t, i) => ({ t, i })); let s = 7; for (let i = pool.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345 + right[0].length) % 2147483648; const j = s % (i + 1); [pool[i], pool[j]] = [pool[j], pool[i]]; } if (right.every((t, i) => pool[i] && pool[i].t === t)) pool.reverse();
    const mine = [], A = el("div", "or-mine"), B = el("div", "or-pool"), msg = el("p", "im-why"), row = el("div", "im-row"); let over = false; msg.setAttribute("aria-live", "polite"); const line = (o, fn) => btn(`<code>${esc(o.t.trim())}</code>`, "or-line", fn);
    const paint = () => { let d = 0; A.innerHTML = mine.length ? "" : `<p class="or-hint">Tap the lines below in the order they belong.</p>`; mine.forEach((o, k) => { const t = o.t.trim(); if (t.startsWith("}")) d--; const b = line(o, () => { if (over) return; mine.splice(k, 1); paint(); }); b.style.marginLeft = Math.max(0, d) * 22 + "px"; b.setAttribute("aria-label", `Remove: ${t}`); if (o.bad) b.classList.add("no"); if (over) b.classList.add("ok"); A.append(b); d += (t.match(/{/g) || []).length - (t.replace(/^}/, "").match(/}/g) || []).length; }); B.innerHTML = ""; pool.filter((o) => !mine.includes(o)).forEach((o) => B.append(line(o, () => { if (over) return; o.bad = false; mine.push(o); cx.sfx("tick"); paint(); }))); chk.disabled = over || mine.length < right.length; };
    const chk = btn("Check", "im-btn prime", () => { mine.forEach((o, k) => (o.bad = !right[k] || o.t.trim() !== right[k].trim())); const ok = mine.length === right.length && mine.every((o) => !o.bad); msg.className = "im-why " + (ok ? "ok" : "no"); if (ok) { over = true; msg.innerHTML = `<b>Exactly.</b> ${cx.inline(item.why || "")}`; cx.sfx("solve"); cx.done(); } else { msg.innerHTML = `<b>Almost.</b> The marked lines are out of place. Tap one to send it back.${item.hint ? " " + cx.inline(item.hint) : ""}`; cx.sfx("again"); } paint(); });
    row.append(chk); host.append(A, B, row, msg); paint(); return { context: () => `Ordering puzzle. ${item.prompt || ""}` };
  }
  function recall(item, host, cx) {
    const ta = el("textarea"); ta.rows = 3; ta.placeholder = "A sentence or two, in your own words…"; ta.setAttribute("aria-label", "Your answer"); const out = el("div", "rc-out"); out.hidden = true; out.innerHTML = item.html || cx.md(item.answer || ""); const row = el("div", "im-row"), msg = el("p", "im-why");
    const rev = btn("Compare", "im-btn prime", () => { out.hidden = false; rev.hidden = true; if (ta.value.trim() && cx.canAsk()) row.append(btn("Check mine with AI", "im-btn", () => cx.ask(`I was asked: "${item.q}"\nMy answer: "${ta.value.trim()}"\nThe model answer: "${out.textContent.trim().slice(0, 900)}"\nTell me briefly what I got right and the one thing I should fix.`))); row.append(btn("I had it", "im-btn", () => { msg.className = "im-why ok"; msg.textContent = "Good. It'll stick better because you pulled it out yourself."; cx.sfx("good"); cx.done(); }), btn("Not really", "im-btn", () => { msg.className = "im-why"; msg.textContent = "That's useful to know. Read it once more, then carry on."; cx.done(); })); });
    row.append(rev); host.append(ta, row, out, msg); return { focus: () => {}, context: () => `Recall question: ${item.q}` };
  }
  function cards(item, host, cx) {
    let q = [...item.cards], known = 0; const face = el("div", "fc"), row = el("div", "im-row");
    const turn = () => { row.innerHTML = ""; if (!q.length) { face.innerHTML = `<p>All ${known} recalled.</p>`; cx.sfx("solve"); cx.done(); return; } const c = q[0]; face.innerHTML = cx.md(c.front); row.append(btn("Show answer", "im-btn prime", () => { face.innerHTML = cx.md(c.front) + "<hr>" + cx.md(c.back); cx.highlight(face); cx.sfx("flip"); row.innerHTML = ""; row.append(btn("Knew it", "im-btn prime", () => { q.shift(); known++; cx.sfx("good"); turn(); }), btn("Again", "im-btn", () => { q.push(q.shift()); cx.sfx("again"); turn(); })); }), el("span", "vz-count", `${q.length} left`)); }; turn(); host.append(face, row); return { context: () => `Flashcard: ${q[0] ? q[0].front : ""}` };
  }
  window.PathPlay = { _: { el, esc, btn, draw, calm, choices, codeBox }, viz, predict, type, order, recall, cards, kinds: { viz: "See it", predict: "Predict", type: "Syntax", order: "Put it in order", recall: "From memory", cards: "Quick check", lab: "Your move", trace: "Trace the code", sort: "Sort it", explore: "Play with it" } };
})();
