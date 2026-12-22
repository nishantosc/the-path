// Drawings for notes, made from a few typed words: ```array, ```tree and ```graph blocks turn into pictures.
(() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])), r1 = (n) => Math.round(n * 10) / 10;
  const words = (s) => s.replace(/^[[{(]|[\]})]$/g, "").split(/[\s,]+/).filter(Boolean);
  // First line: the values. Then "i = 0, j = 4" puts arrows under boxes, and "mark = 1-3" colours some.
  function array(src) {
    const L = src.split("\n").map((l) => l.trim()).filter(Boolean), v = words(L.shift() || "").slice(0, 64), at = {}, on = new Set(); if (!v.length) return "";
    L.join(",").split(",").forEach((p) => { const m = p.match(/^\s*(.+?)\s*=\s*(\d+)(?:\s*-\s*(\d+))?\s*$/); if (!m) return; const a = +m[2], b = m[3] ? +m[3] : a; if (/^mark$/i.test(m[1])) for (let k = a; k <= Math.min(b, v.length - 1); k++) on.add(k); else (at[a] = at[a] || []).push(m[1]); });
    const last = on.size ? [...on] : [], say = `Array: ${v.join(", ")}.${Object.keys(at).map((k) => ` ${at[k].join(" and ")} at ${k}.`).join("")}${last.length ? ` Marked: ${last.join(", ")}.` : ""}`;
    return `<div class="nd-a" role="img" aria-label="${esc(say)}">${v.map((x, k) => `<span class="${on.has(k) ? "on" : ""}"><small>${k}</small><b>${esc(x)}</b><i>${at[k] ? "↑<br>" + esc(at[k].join(", ")) : ""}</i></span>`).join("")}</div>`;
  }
  const box = (x, y, w, t, round) => `<g><rect x="${r1(x - w / 2)}" y="${r1(y - 18)}" width="${r1(w)}" height="36" rx="${round ? 18 : 9}"/><text x="${r1(x)}" y="${r1(y + 5)}">${esc(t)}</text></g>`, wide = (t) => Math.max(36, t.length * 9 + 18);
  const svg = (w, h, say, body) => `<svg class="nd-g" viewBox="0 0 ${r1(w)} ${r1(h)}" width="${r1(w)}" height="${r1(h)}" role="img" aria-label="${esc(say)}">${body}</svg>`;
  // Level by level, the way LeetCode writes trees: 8 3 10 1 6 _ 14. A dash, _ or null is a missing child.
  function tree(src) {
    const v = words(src).slice(0, 63), no = (x) => x == null || /^(_|-|null|#|n)$/i.test(x); if (!v.length || no(v[0])) return "";
    const root = { t: v[0], d: 0 }, Q = [root]; let k = 1; while (Q.length && k < v.length) { const n = Q.shift(); for (const s of ["l", "r"]) { if (k < v.length) { const x = v[k++]; if (!no(x)) { n[s] = { t: x, d: n.d + 1 }; Q.push(n[s]); } } } }
    const all = []; (function go(n) { if (!n) return; go(n.l); n.x = all.length; all.push(n); go(n.r); })(root); const step = Math.max(...all.map((n) => wide(n.t))) * 0.62 + 16, X = (n) => n.x * step + 40, Y = (n) => n.d * 62 + 22;
    return svg(all.length * step + 80 - step, Math.max(...all.map((n) => n.d)) * 62 + 44, "Tree, level by level: " + v.join(" "), all.flatMap((n) => [n.l, n.r].filter(Boolean).map((c) => `<path d="M${r1(X(n))} ${Y(n)}L${r1(X(c))} ${Y(c)}"/>`)).join("") + all.map((n) => box(X(n), Y(n), wide(n.t), n.t, true)).join(""));
  }
  // One connection per line: "A -> B", "A -- B" (no direction), "A -> B : 5" (a label). Chains work too: 1 -> 2 -> 3.
  function graph(src) {
    const N = new Map(), E = [], node = (t) => { t = t.trim(); if (!N.has(t)) N.set(t, { t, in: 0, out: [] }); return N.get(t); };
    src.split("\n").slice(0, 60).forEach((l) => { if (!l.trim()) return; const m = l.match(/^(.*?\S)(?:\s+:\s*(.+))?$/), p = m[1].split(/\s*(->|→|<-|\s--?\s)\s*/); let a = p[0].trim() && node(p[0]); for (let k = 1; k + 1 < p.length; k += 2) { if (!p[k + 1].trim()) continue; const b = node(p[k + 1]), op = p[k].trim(); if (!a) { a = b; continue; } const [f, t] = op === "<-" ? [b, a] : [a, b]; E.push({ f, t, dir: !/^--?$/.test(op), w: m[2] }); f.out.push(t); t.out.push(f); if (!/^--?$/.test(op)) t.in++; a = b; } });
    const all = [...N.values()].slice(0, 40); if (!all.length) return ""; const D = (n, t) => E.some((e) => e.f === n && e.t === t);
    const seeds = [...all.filter((n) => !n.in && E.some((e) => e.dir)), ...all]; for (const s of seeds) { if (s.lv != null) continue; s.lv = 0; const Q = [s]; while (Q.length) { const n = Q.shift(); n.out.forEach((t) => { if (t.lv == null && (D(n, t) || !E.some((e) => e.dir && e.f === t && e.t === n))) { t.lv = n.lv + 1; Q.push(t); } }); } }
    const cols = [], row = E.some((e) => e.w) ? 78 : 62; all.forEach((n) => (cols[n.lv] = cols[n.lv] || []).push(n)); const lab = E.some((e) => e.w) ? 30 : 0, tall = Math.max(...cols.map((c) => c.length)), bend = E.some((e) => Math.abs(e.f.lv - e.t.lv) > 1 || (e.f !== e.t && E.some((o) => o.f === e.t && o.t === e.f))), H = tall * row + (bend ? 56 : 0), top = bend ? 40 : 0; let x = 6; cols.forEach((c) => { const w = Math.max(...c.map((n) => wide(n.t))); c.forEach((n, k) => { n.x = x + w / 2; n.y = top + (tall * row - c.length * row) / 2 + k * row + row / 2; }); x += w + 44 + lab; }); if (E.some((e) => e.w && e.f.lv === e.t.lv)) x += 40;
    const edge = (n, tx, ty) => { const dx = tx - n.x, dy = ty - n.y, s = Math.min(Math.abs(dx) ? (wide(n.t) / 2 + 3) / Math.abs(dx) : 1e9, Math.abs(dy) ? 21 / Math.abs(dy) : 1e9); return [n.x + dx * s, n.y + dy * s]; };
    const lines = E.filter((e) => e.f !== e.t && e.f.x != null && e.t.x != null).map((e) => { const { f, t } = e, two = E.some((o) => o !== e && o.f === t && o.t === f), far = Math.abs(f.lv - t.lv) > 1 || (f.lv === t.lv && Math.abs(f.y - t.y) > row + 1), side = f.lv === t.lv; let mx = (f.x + t.x) / 2, my = (f.y + t.y) / 2; if (far || two) { if (side) mx += 54; else my -= (far ? 34 + 14 * Math.abs(f.lv - t.lv) : 26) * (two && f.lv > t.lv ? -1 : 1); my = Math.max(4 - (f.y + t.y) / 2 + 4, my); } const a = edge(f, mx, my), b = edge(t, mx, my), lx = (a[0] + 2 * mx + b[0]) / 4, ly = (a[1] + 2 * my + b[1]) / 4;
      let head = ""; if (e.dir) { const an = Math.atan2(b[1] - my || b[1] - a[1], b[0] - mx || b[0] - a[0]), P = (d) => `${r1(b[0] - 9 * Math.cos(an + d))} ${r1(b[1] - 9 * Math.sin(an + d))}`; head = `<path class="h" d="M${P(0.42)}L${r1(b[0])} ${r1(b[1])}L${P(-0.42)}"/>`; }
      return `<path d="M${r1(a[0])} ${r1(a[1])}Q${r1(mx)} ${r1(my)} ${r1(b[0])} ${r1(b[1])}"/>${head}${e.w ? `<text class="w" x="${r1(side ? lx + 6 + 4.5 * e.w.length : lx)}" y="${r1(side ? ly + 5 : ly - 7)}">${esc(e.w)}</text>` : ""}`; }).join("");
    return svg(x - 38 - lab, H, "Graph: " + E.map((e) => `${e.f.t} ${e.dir ? "to" : "with"} ${e.t.t}${e.w ? ` (${e.w})` : ""}`).join(", "), lines + all.map((n) => box(n.x, n.y, wide(n.t), n.t)).join(""));
  }
  window.PathDraw = { array, tree, graph };
})();
