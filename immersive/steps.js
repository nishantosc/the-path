// Turns a lesson's Markdown into a list of steps, one screen each. Pure logic (needs marked), so it is
// also used by tools/check_play.mjs. Nothing in the lesson is dropped: every token lands in exactly one step.
(function (root) {
  const words = (t) => (String(t || "").replace(/<[^>]+>/g, " ").match(/\S+/g) || []).length;
  const plain = (s) => String(s || "").replace(/<[^>]+>/g, "").replace(/[`*]/g, "").replace(/\s+/g, " ").trim();
  const LIMIT = 95;

  // <details> spans several tokens; keep each one whole.
  function unitsOf(tokens) {
    const out = []; let open = null, depth = 0;
    for (const t of tokens) {
      const d = t.type === "html" ? (t.raw.match(/<details/g) || []).length - (t.raw.match(/<\/details>/g) || []).length : 0;
      if (open) { open.tokens.push(t); depth += d; if (depth <= 0) { out.push(open); open = null; depth = 0; } continue; }
      if (d > 0) { open = { kind: "details", tokens: [t], w: 0 }; depth = d; continue; }
      if (t.type === "space" || t.type === "hr" || t.type === "def") continue;
      if (t.type === "list" && words(t.raw) > 130 && t.items.length > 5) {
        const half = Math.ceil(t.items.length / Math.ceil(words(t.raw) / 110)); for (let i = 0; i < t.items.length; i += half) { const it = t.items.slice(i, i + half); out.push({ kind: "list", w: 111, tokens: [{ ...t, items: it, raw: it.map((x) => x.raw).join("\n"), start: t.ordered ? (+t.start || 1) + i : t.start }] }); } continue;
      }
      out.push({ kind: t.type, tokens: [t], w: words(t.raw) });
    }
    if (open) out.push(open); return out;
  }
  // A paragraph that only introduces what follows: it ends with a colon, or it's a short bold label ("Common traps").
  const label = (u) => { const t = u.tokens[0], k = t.type === "paragraph" && t.tokens; return !!k && k.length === 1 && k[0].type === "strong" && u.w <= 12; };
  const intro = (u) => u.kind !== "details" && (label(u) || /[:：]\s*$/.test(plain(u.tokens[0].raw)));
  const heavy = (u) => u.kind === "code" || u.kind === "table";

  function build(tokens, play, cards) {
    const steps = [], chaps = []; let hIndex = -1, chap = null, sec = null, owed = [];
    // Sections: a heading plus what follows it, up to the next heading.
    const secs = [{ title: "", depth: 1, body: [] }]; let inD = 0;
    for (const t of tokens) {
      const d = t.type === "html" ? (t.raw.match(/<details/g) || []).length - (t.raw.match(/<\/details>/g) || []).length : 0;
      if (t.type === "heading") hIndex++;
      if (t.type === "heading" && !inD && t.depth <= 4) secs.push({ title: plain(t.text), md: t.text, depth: t.depth, h: hIndex, body: [] }); else secs[secs.length - 1].body.push(t);
      inD = Math.max(0, inD + d);
    }
    const items = ((play && play.items) || []).map((x) => ({ ...x }));
    const push = (s) => { s.chap = chaps.length - 1; s.i = steps.length; steps.push(s); chaps[s.chap].n++; };
    const flushOwed = () => { if (!owed.length) return; const o = owed.shift(); push({ kind: "play", title: "From memory", h: o.h, item: { type: "recall", q: `Without looking back: what was the main point of “${o.title.replace(/^\d+[.)]\s*/, "")}”?`, tokens: o.tokens } }); };
    let recalls = 0, parent = "", over = "", inProblems = false;
    // A big section ("The idea" can hold forty screens) gets one chapter per part, so the finish line is always close.
    const parts = {}; let top = null; secs.forEach((s) => { if (s.depth === 2) { top = s; parts[s.h] = 0; } else if (s.depth === 3 && top) parts[top.h]++; });
    let split = false;
    secs.forEach((s) => {
      const us = unitsOf(s.body);
      if (s.depth === 1) { if (!s.title && !us.length) return; chaps.push({ title: "Start", n: 0 }); push({ kind: "intro", title: s.title, h: s.h, units: us }); return; }
      if (s.depth === 2 || !chaps.length) { while (owed.length) flushOwed(); const last = chaps[chaps.length - 1]; if (last && !last.n) chaps.pop(); chaps.push({ title: s.title, n: 0 }); parent = ""; over = ""; inProblems = /^problems/i.test(s.title); split = parts[s.h] >= 3 && !inProblems && !/^(common|check yourself)/i.test(s.title); }
      else if (s.depth === 3) { parent = s.title; if (split) { while (owed.length > 1) flushOwed(); if (chaps[chaps.length - 1].n) chaps.push({ title: s.title, n: 0 }); else chaps[chaps.length - 1].title = s.title; } }
      const crumb = s.depth === 4 && parent ? parent : chaps[chaps.length - 1].title !== s.title ? chaps[chaps.length - 1].title : "";
      // A heading with nothing under it isn't worth a screen: its name goes above the first part instead.
      if (s.depth === 2 && !us.length) over = s.title;
      const base = { title: s.title, md: s.md, h: s.h, crumb: crumb || (over !== s.title ? over : ""), depth: s.depth }; if (over !== s.title) over = "";
      const mine = items.filter((x) => plain(x.at) === s.title && !x._used); mine.forEach((x) => (x._used = 1));
      mine.filter((x) => x.pos === "start").forEach((x) => push({ kind: "play", ...base, item: x }));
      const pn = inProblems && s.title.match(/^P(\d+)\s*[·.:-]/);
      if (pn) { push({ kind: "problem", ...base, p: +pn[1], units: us }); }
      else {
        let cur = [], w = 0, part = 0; const flush = () => { if (!cur.length) return; push({ kind: "text", ...base, part: part++, units: cur }); cur = []; w = 0; };
        us.forEach((u, i) => {
          const nx = us[i + 1], big = heavy(u), had = cur.some(heavy), leads = cur.length && intro(cur[cur.length - 1]);
          if (u.kind === "details" && cur.filter((x) => x.kind === "details").length >= 3) flush();
          if (cur.length && u.kind !== "details" && !leads && ((had && (big || w + u.w > LIMIT + 25)) || (!big && w + u.w > LIMIT) || (big && w > LIMIT * 0.9))) flush();
          // A paragraph that introduces the next block travels with it.
          if (cur.length && nx && heavy(nx) && /[:：]\s*$/.test(plain(u.tokens[0].raw)) && w > 60 && u.kind !== "details") flush();
          else if (cur.length && !leads && nx && label(u) && w > 40) flush();
          cur.push(u); w += u.w || 0;
          if (had && !big && u.kind !== "details" && !(nx && intro(u)) && !(nx && nx.kind === "details")) flush();
        });
        flush();
      }
      mine.filter((x) => x.pos !== "start").forEach((x) => push({ kind: "play", ...base, item: x }));
      // One section later (not straight away), ask for the key point back: spaced retrieval beats rereading.
      const wasOwed = owed.length; const keys = us.filter((u) => u.kind === "blockquote" && /^>\s*\*\*(Remember|In one sentence|Rule of thumb)/i.test(u.tokens[0].raw));
      if (wasOwed) flushOwed();
      if (keys.length && s.depth <= 3 && recalls < 3 && !inProblems && !/^(why this matters|where this leads|check yourself|common)/i.test(s.title)) { owed.push({ title: s.title, h: s.h, tokens: keys.flatMap((k) => k.tokens) }); recalls++; }
    });
    while (owed.length) flushOwed();
    if (cards && cards.length) { chaps.push({ title: "Quick check", n: 0 }); const pick = [], step = Math.max(1, Math.floor(cards.length / 4)); for (let i = 0; i < cards.length && pick.length < 4; i += step) pick.push(cards[i]); push({ kind: "play", title: "Quick check", item: { type: "cards", q: "Four cards from this lesson. Say the answer before you flip.", cards: pick } }); }
    chaps.push({ title: "Done", n: 0 }); push({ kind: "end", title: "That's the lesson" });
    return { steps, chaps, unused: items.filter((x) => !x._used).map((x) => x.at) };
  }
  root.PathSteps = { build, plain, words };
})(typeof window !== "undefined" ? window : globalThis);
