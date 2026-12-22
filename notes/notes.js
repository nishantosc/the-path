// Your own notes, anywhere in a lesson. A note sits right under the paragraph, code or step it belongs to, in both
// the document and immersive mode. Each one remembers the words around it, so it finds its place again if a lesson changes.
(() => {
  const KEY = "the-path-notes", esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }, SV = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const KIND = {
    note: ["Note", SV('<path d="M5 19l1-4L16.500 4.500l3 3L9 18z"/>'), "Say it in your own words. That's what makes it stick."],
    key: ["Key idea", SV('<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.500 10.900c.6.5 1 1.200 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0012 3z"/>'), "The one thing to remember from here."],
    watch: ["Watch out", SV('<path d="M12 4L2.800 19.500h18.400zM12 10v4.500M12 17v.3"/>'), "A mistake you made, or one you want to avoid."],
    ask: ["Quiz me", SV('<path d="M9 9a3 3 0 115 2.200c-1.200 1-2 1.500-2 3M12 17.500v.3"/><circle cx="12" cy="12" r="9"/>'), "A question for later. It comes back in Review until you know it."],
    open: ["Still unsure", SV('<circle cx="12" cy="12" r="9"/><path d="M12 7v5.500l3.500 2"/>'), "What doesn't make sense yet? It waits at the top of your notes."],
  };
  const BLOCKS = [["Code", "```cpp\n", "for (int i = 0; i < n; i++) {\n    \n}", "\n```"], ["Array", "```array\n", "3 1 4 1 5\ni = 0, j = 4\nmark = 1-2", "\n```"], ["Tree", "```tree\n", "8 3 10 1 6 _ 14", "\n```"], ["Graph", "```graph\n", "A -> B : 5\nB -> C\nA -> C", "\n```"], ["Table", "", "| Step | i | sum |\n|---|---|---|\n| 1 | 0 | 3 |\n| 2 | 1 | 4 |", ""], ["Steps", "", "1. First\n2. Then\n3. Finally", ""]];
  let X = null, ed = null, target = null, RT = null;

  // ---------- storage ----------
  let raw = null, mem = {};
  function all() { let s = null; try { s = localStorage.getItem(KEY); } catch (e) {} if (s !== raw) { raw = s; mem = {}; try { const o = JSON.parse(s || "{}").n || {}; Object.keys(o).forEach((k) => { const n = o[k]; if (n && typeof n.text === "string") mem[k] = { ...n, id: k, kind: KIND[n.kind] ? n.kind : "note", l: typeof n.l === "string" ? n.l : "", back: typeof n.back === "string" ? n.back : "", a: n.a && typeof n.a === "object" ? n.a : null }; }); } catch (e) {} } return mem; }
  // Reads the newest version first, so a second tab never overwrites notes written in this one.
  function write(id, n) { const o = { ...all() }; if (n) o[id] = n; else delete o[id]; try { localStorage.setItem(KEY, JSON.stringify({ v: 1, n: o })); } catch (e) { X.toast("⚠️", "This note couldn't be saved", "The browser's storage is full or turned off. Copy your text somewhere safe first."); return false; } all(); X.changed(n && n.kind === "ask" ? null : "nt:" + id); return true; }
  const of = (l) => Object.values(all()).filter((n) => n.l === l).sort((a, b) => a.c - b.c);

  // ---------- text to page ----------
  // Raw HTML is shown as text, links and pictures must be web addresses.
  let M = null;
  function html(t) {
    if (!M) M = new window.marked.Marked({ breaks: true, renderer: { html: (h) => esc(typeof h === "string" ? h : h.text || h.raw || "") } });
    const x = document.createElement("template"); x.innerHTML = M.parse(String(t || ""));
    x.content.querySelectorAll("a").forEach((a) => { if (!/^https?:/i.test(a.getAttribute("href") || "")) a.removeAttribute("href"); else { a.target = "_blank"; a.rel = "noopener noreferrer"; } });
    x.content.querySelectorAll("img").forEach((i) => { if (!/^https:/i.test(i.getAttribute("src") || "")) i.remove(); else { i.loading = "lazy"; i.referrerPolicy = "no-referrer"; } });
    x.content.querySelectorAll("h1,h2,h3,h4,h5,h6").forEach((h) => { const p = el("p", "nt-t"); p.append(...h.childNodes); h.replaceWith(p); });
    x.content.querySelectorAll("pre > code").forEach((c) => { const k = (c.className.match(/language-(\w+)/) || [])[1]; if (!window.PathDraw[k]) return; let d = ""; try { d = window.PathDraw[k](c.textContent); } catch (e) {} if (d) c.parentElement.replaceWith(el("div", "nd", d)); });
    x.content.querySelectorAll("table").forEach((t) => { const w = el("div", "nt-w"); t.replaceWith(w); w.append(t); }); return x.innerHTML;
  }
  function view(n) {
    const k = KIND[n.kind], e = el("aside", "nt nt-" + n.kind); e.dataset.nt = n.id; e.dataset.quiet = 1; e.setAttribute("aria-label", "Your note: " + k[0]);
    e.innerHTML = `<div class="nt-h">${k[1]}<span>${k[0]}</span>${n.kind === "open" ? '<button type="button" data-nta="solve">I get it now</button>' : ""}<button type="button" data-nta="edit" aria-label="Edit this note">Edit</button></div><div class="nt-b">${html(n.text)}</div>${n.kind === "ask" && n.back ? `<details><summary>Show the answer</summary><div class="nt-b">${html(n.back)}</div></details>` : ""}`; X.highlight(e); return e;
  }

  // ---------- finding a note's place ----------
  const SEL = "h1,h2,h3,h4,p,pre,ul,ol,li,table,blockquote,details", norm = (s) => s.replace(/\s+/g, " ").trim();
  const textOf = (e) => { if (!e.querySelector(".nt,.nt-ed,.verdict")) return norm(e.textContent); const c = e.cloneNode(true); c.querySelectorAll(".nt,.nt-ed,.verdict").forEach((x) => x.remove()); return norm(c.textContent); };
  function lift(e, root) { if (!e || !root.contains(e) || e === root) return null; e = e.closest(SEL); if (!e || !root.contains(e) || e === root || e.closest(".nt,.nt-ed,.toc,.im-ide,.im-play,.im-row,.rest,.im-crumb,.loading")) return null; const up = e.closest("li,blockquote,table"); return up && root.contains(up) ? up : e; }
  function blocks(root) { let h = "", i = 0; const out = []; root.querySelectorAll(SEL).forEach((e) => { if (lift(e, root) !== e) return; const t = textOf(e); if (/^H[1-4]$/.test(e.tagName)) { h = t; i = 0; } out.push({ e, t, h, i: i++ }); }); return out; }
  const anchor = (B, e) => { const b = B.find((x) => x.e === e); return b ? { t: b.t.slice(0, 160), h: b.h.slice(0, 120), i: b.i, n: B.filter((x) => x.t.slice(0, 160) === b.t.slice(0, 160)).indexOf(b) } : null; };
  const like = (a, b) => { const A = new Set(a.toLowerCase().split(/\W+/).filter(Boolean)), Bs = new Set(b.toLowerCase().split(/\W+/).filter(Boolean)); let k = 0; A.forEach((w) => Bs.has(w) && k++); return A.size && Bs.size ? k / Math.max(A.size, Bs.size) : 0; };
  function find(B, a, strict) {
    if (!a || !a.t) return null; const same = B.filter((b) => b.t.slice(0, 160) === a.t); if (same.length) return { b: same.find((b) => b.h.slice(0, 120) === a.h && b.i === a.i) || same.filter((b) => b.h.slice(0, 120) === a.h)[0] || same[Math.min(a.n || 0, same.length - 1)] };
    const best = B.map((b) => [like(b.t.slice(0, 160), a.t) + (b.h.slice(0, 120) === a.h ? 0.15 : 0), b]).sort((x, y) => y[0] - x[0])[0]; if (best && best[0] >= 0.65) return { b: best[1] }; if (strict) return null;
    const sec = B.filter((b) => b.h.slice(0, 120) === a.h); return sec.length ? { b: sec[Math.min(a.i || 0, sec.length - 1)], moved: true } : null;
  }
  function put(e, node, root) {
    if (e.tagName === "LI" && !root.closest(".im")) { e.append(node); return; } if (e.tagName === "LI") while (e.parentElement.closest("ul,ol") && root.contains(e.parentElement.closest("ul,ol"))) e = e.parentElement.closest("ul,ol");
    if (e.tagName === "TABLE" && e.parentElement.matches(".im-tw")) e = e.parentElement; let at = e; while (at.nextElementSibling && at.nextElementSibling.matches(".nt,.verdict")) at = at.nextElementSibling; at.after(node);
  }
  const late = (n) => { const e = view(n); e.append(el("p", "nt-m", "The lesson text here has changed since you wrote this.")); return e; };

  // Document (and the reader beside immersive mode): place every note of the lesson.
  function attach(root, l) {
    root.querySelectorAll(".nt").forEach((x) => x.remove()); const N = of(l); if (N.length) { const B = blocks(root); N.map((n) => [n, find(B, n.a)]).forEach(([n, f]) => { if (f && f.b) put(f.b.e, f.moved ? late(n) : view(n), root); else root.append(n.a ? late(n) : view(n)); }); }
    if (root.id !== "md") return; host(root, l); if (target) { const t = target; target = null; const e = root.querySelector(`[data-nt="${CSS.escape(t)}"]`); if (e) { for (let d = e.parentElement.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; requestAnimationFrame(() => { e.scrollIntoView({ block: "center" }); e.classList.add("search-hit"); }); return true; } }
  }
  // Immersive: which step does each note belong to? Worked out once per lesson, from the words, like in the document.
  const stepKey = (s) => { const t = s.item ? JSON.stringify(s.item, (k, v) => (k === "html" || k === "tokens" || k === "first" ? undefined : v)) : s.kind + "|" + s.title; let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33) ^ t.charCodeAt(i); return s.kind + (h >>> 0).toString(36); };
  function where(r) {
    if (!r.nmap) { r.nB = r.steps.map((s) => { if (!s.units) return []; const x = el("div"); x.innerHTML = window.marked.parser(s.units.flatMap((u) => u.tokens)); const h = el("h2"); h.innerHTML = window.marked.parseInline(String(s.md || s.title || "")); x.prepend(h); return blocks(x); }); r.nmap = {}; }
    of(r.id).forEach((n) => { if (r.nmap[n.id] != null) return; const a = n.a; let k = a && a.k ? r.steps.findIndex((s) => stepKey(s) === a.k) : -1; if (k < 0) k = a ? r.nB.findIndex((B) => B.some((b) => b.t.slice(0, 160) === a.t && b.h.slice(0, 120) === a.h)) : -1; if (k < 0) k = a ? r.nB.findIndex((B) => find(B, a, true)) : -1; if (k < 0 && a) k = r.steps.findIndex((s) => s.kind !== "play" && norm(s.title || "") === a.h); r.nmap[n.id] = k < 0 ? r.steps.length - 1 : k; }); return r.nmap;
  }
  function step(r, i, box) { if (r.virt) return; const N = of(r.id); host(box, r.id, r, i); if (!N.length) return; const m = where(r), root = box; let B = null; N.filter((n) => m[n.id] === i).forEach((n) => { B = B || blocks(root); const f = !(n.a && n.a.k) && find(B, n.a, true); if (f) put(f.b.e, view(n), root); else (box.querySelector(":scope > .im-body") || box).append(view(n)); }); }

  // ---------- the + beside a block ----------
  let plus = null, H = null, over = null;
  function host(root, l, r = null, i = -1) { root.classList.add("nt-host"); root._nt = { l, r, i }; }
  const hostOf = (e) => e && e.closest && e.closest(".nt-host");
  function showPlus(e, root, touch) {
    if (!plus) { plus = el("button", "nt-plus", SV('<path d="M12 5v14M5 12h14"/>') + "<span>Add note</span>"); plus.type = "button"; plus.setAttribute("aria-label", "Add a note here"); plus.addEventListener("mousedown", (x) => x.preventDefault()); plus.addEventListener("click", (x) => { x.stopPropagation(); const [a, b] = [over, H]; hidePlus(); if (a && a.isConnected) compose(b, a); }); }
    over = e; H = root; const R = root.getBoundingClientRect(), b = (e.tagName === "TABLE" && e.closest(".im-tw") ? e.closest(".im-tw") : e).getBoundingClientRect(), clip = (root.closest(".im-stage") || document.querySelector("#main")).getBoundingClientRect(), room = R.left - clip.left >= 46; plus.className = "nt-plus" + (touch ? " tap" : room ? "" : " in"); root.append(plus);
    plus.style.top = (touch ? b.bottom - R.top - 6 : b.top - R.top - 6 + (/^H/.test(e.tagName) ? b.height / 2 - 14 : 0)) + "px"; plus.style.left = touch ? "auto" : room ? "-46px" : Math.min(b.width, R.width) - 40 + "px"; plus.style.right = touch ? "0" : "auto";
  }
  function hidePlus() { if (plus) plus.remove(); over = null; }
  document.addEventListener("pointerover", (x) => { if (x.pointerType !== "mouse" || (plus && plus.contains(x.target))) return; const h = hostOf(x.target); if (!h) return; const e = lift(x.target, h); if (e && (e !== over || !plus.isConnected) && !(ed && ed.box.contains(x.target))) showPlus(e, h); });
  document.addEventListener("click", (x) => {
    const b = x.target.closest("[data-nta]"); if (b) { const id = b.closest("[data-nt]").dataset.nt, n = all()[id]; if (!n) return; if (b.dataset.nta === "solve") { write(id, { ...n, kind: "note", u: Date.now() }); X.sfx("solve"); refresh(id); X.toast("🌱", "Good", "It's a normal note now. Edit it if you want to add what made it click."); } else edit(n, b.closest(".nt")); return; }
    if (x.pointerType !== "touch") return; const h = hostOf(x.target); if (!h || x.target.closest("a,button,summary,input,textarea,select,.nt,.nt-ed,.im-play") || String(getSelection())) { if (!x.target.closest(".nt-plus")) hidePlus(); return; } const e = lift(x.target, h); if (e && e !== over) showPlus(e, h, true); else hidePlus();
  });

  // ---------- writing ----------
  // One editor at a time, right where the note will be. Leaving the page saves what you wrote.
  function editor(n, box, place, isNew) {
    commit(); const s = { n: { ...n }, was: n, box, isNew, old: null }; ed = s; place(box); const o = s.n;
    const draw = () => {
      box.className = "nt-ed nt-" + o.kind; box.dataset.quiet = 1; const k = KIND[o.kind];
      box.innerHTML = `<div class="nt-k" role="group" aria-label="Kind of note">${Object.entries(KIND).map(([id, x]) => `<button type="button" data-k="${id}" aria-pressed="${id === o.kind}">${x[1]}${x[0]}</button>`).join("")}</div><label><span class="sr">${o.kind === "ask" ? "Question" : "Your note"}</span><textarea class="nt-x" rows="3" placeholder="${esc(k[2])}"></textarea></label>${o.kind === "ask" ? '<label class="nt-al">Answer<textarea class="nt-y" rows="2" placeholder="Hidden until you ask for it"></textarea></label>' : ""}<div class="nt-i" role="group" aria-label="Insert"><span>Insert</span>${BLOCKS.map((b, i) => `<button type="button" data-b="${i}">${b[0]}</button>`).join("")}</div><div class="nt-p" hidden><small>Preview</small><div class="nt-b"></div></div><div class="nt-c" aria-live="polite"></div><div class="nt-f"><button type="button" class="btn small" data-e="save">Save</button><button type="button" class="alt" data-e="cancel">Cancel</button>${window.PathVoice && window.PathVoice.key() ? '<button type="button" class="alt" data-e="check" title="Sends this note and the text it belongs to, to Google Gemini">Check it for mistakes</button>' : ""}${isNew ? "" : '<button type="button" class="alt nt-del" data-e="del">Delete</button>'}</div>`;
      const x = box.querySelector(".nt-x"), y = box.querySelector(".nt-y"); x.value = o.text; if (y) y.value = o.back || ""; let last = x, tm = 0;
      const size = (t) => { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight + 2, innerHeight * 0.5) + "px"; }, prev = () => { const t = o.text + (y ? "\n\n" + (o.back || "") : ""), p = box.querySelector(".nt-p"), on = /```|^\s*(\||\d+\.\s|[-*]\s|>\s|#)|[*`_[]/m.test(t); p.hidden = !on; if (on) { p.lastChild.innerHTML = html(t); X.highlight(p); } };
      [x, y].filter(Boolean).forEach((t) => { size(t); t.addEventListener("focus", () => (last = t)); t.addEventListener("input", () => { o.text = x.value; if (y) o.back = y.value; size(t); clearTimeout(tm); tm = setTimeout(prev, 120); }); t.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.stopPropagation(); commit(true); } }); }); prev();
      box.onclick = (e) => {
        const kb = e.target.closest("[data-k]"), bb = e.target.closest("[data-b]"), eb = e.target.closest("[data-e]");
        if (kb) { o.kind = kb.dataset.k; draw(); box.querySelector(".nt-x").focus({ preventScroll: true }); }
        else if (bb) { const [, pre, mid, post] = BLOCKS[+bb.dataset.b], t = last, v = t.value, sel = v.slice(t.selectionStart, t.selectionEnd), body = pre && sel.trim() ? sel : mid, b0 = v.slice(0, t.selectionStart).replace(/\s+$/, ""), a0 = v.slice(pre && sel.trim() ? t.selectionEnd : t.selectionEnd).replace(/^\s+/, ""), head = (b0 ? b0 + "\n\n" : "") + pre; t.value = head + body + post + "\n" + (a0 ? "\n" + a0 : ""); t.focus(); t.setSelectionRange(head.length, head.length + body.length); t.dispatchEvent(new Event("input")); prev(); }
        else if (eb) ({ save: () => commit(true), cancel, del: remove, check: () => check(eb) })[eb.dataset.e]();
      };
    };
    draw(); const x = box.querySelector(".nt-x"); x.focus({ preventScroll: true }); x.setSelectionRange(x.value.length, x.value.length); const q = box.getBoundingClientRect(); if (q.bottom > innerHeight - 90 || q.top < 60) box.scrollIntoView({ block: "center" });
  }
  function blank(l, a, text = "") { return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), l, a, kind: "note", text, back: "", c: Date.now(), u: Date.now() }; }
  function compose(root, e, text = "") {
    const c = root._nt; if (!c) return; const s = getSelection(), sel = s.rangeCount && e && e.contains(s.anchorNode) ? norm(String(s)) : ""; if (sel) { text = `> ${sel.slice(0, 600)}\n\n` + text; s.removeAllRanges(); }
    let a = e ? anchor(blocks(root), e) : null; const st = c.r && c.r.steps[c.i]; if (st && !st.units) { let k = c.i; while (k > 0 && !(c.r.steps[k].units && c.r.steps[k].kind === "text")) k--; where(c.r); const B = c.r.nB[k] || [], b = B[B.length - 1]; a = { ...(b ? anchor(B, b.e) : { t: "", h: "", i: 0 }), k: stepKey(st) }; e = null; }
    // Inside immersive mode a part may not show its heading, so take the place from the whole step.
    if (st && st.units && a && !a.k) { where(c.r); const B = c.r.nB[c.i], b = B.find((x) => x.t.slice(0, 160) === a.t); if (b) a = anchor(B, b.e); }
    const n = blank(c.l, a, text); if (c.r) { where(c.r); c.r.nmap[n.id] = c.i; } if (window.PathVoice && c.r) window.PathVoice.stop(); editor(n, el("div"), (box) => { if (e) put(e, box, root); else (root.querySelector(":scope > .im-body") || root).append(box); }, true);
  }
  function edit(n, node) { const box = el("div"); editor(n, box, () => { node.replaceWith(box); }, false); }
  // Saves the open editor. Empty new notes just disappear; an existing note is never emptied by accident.
  function commit(loud) {
    const s = ed; if (!s) return; const o = s.n; o.text = o.text.replace(/\s+$/, ""); const empty = !o.text.trim() && !(o.kind === "ask" && o.back.trim()); if (empty) { ed = null; if (s.isNew) s.box.remove(); else s.box.replaceWith(view(s.was)); return; }
    const same = !s.isNew && o.text === s.was.text && o.kind === s.was.kind && (o.back || "") === (s.was.back || ""); if (o.kind !== "ask") o.back = ""; if (!same) { o.u = Date.now(); if (!write(o.id, o)) return; if (s.isNew) window.PathStudy.count("notes"); } ed = null; const v = view(o); s.box.replaceWith(v); if (loud) { X.sfx("solve"); v.querySelector('[data-nta="edit"]').focus({ preventScroll: true }); } if (location.hash === "#notes") RT && RT();
  }
  function cancel() { const s = ed; if (!s) return; ed = null; const o = s.n, lost = o.text.trim() && (s.isNew || o.text !== s.was.text); if (s.isNew) s.box.remove(); else s.box.replaceWith(view(s.was)); if (lost) X.toast("↩️", s.isNew ? "Note thrown away" : "Changes thrown away", "", "", ["Undo", () => { if (write(o.id, o)) refresh(o.id); }]); }
  function remove() { const s = ed; if (!s) return; ed = null; s.box.remove(); const n = s.was, st = X.cardState("nt:" + n.id); write(n.id, null); X.toast("🗑️", "Note deleted", "", "", ["Undo", () => { if (write(n.id, n)) { X.cardState("nt:" + n.id, st); refresh(n.id); } }]); if (location.hash === "#notes") RT && RT(); }
  // Draws the notes on screen again, wherever we are.
  function refresh() { if (location.hash === "#notes") { RT && RT(); return; } const im = window.PathImmersive._(); if (im && im.steps) { im.root.querySelectorAll(".im-stage .nt").forEach((x) => x.remove()); const parts = [...im.root.querySelectorAll(".im-stage .im-part")]; if (parts.length) parts.forEach((p) => step(im, +p.dataset.k, p)); else step(im, im.i, im.root.querySelector(".im-col")); return; } const r = document.querySelector("#md"); if (r && r._nt) attach(r, r._nt.l); }
  async function check(b) {
    const s = ed, out = s.box.querySelector(".nt-c"), o = s.n; if (!o.text.trim()) { out.textContent = "Write something first."; return; } b.disabled = true; out.textContent = "Reading your note…"; const l = X.lessonOf(o.l);
    const sys = `A first-year computer science student wrote a personal note while studying${l ? ` the lesson "${l.title}"` : ""}. Check it for factual mistakes about C++, algorithms or data structures. Reply in under 80 words, plain and warm. If it is right, say so in one sentence and stop, or add the one thing that would make it more useful. If something is wrong or misleading, say exactly what and give the correct version. Do not rewrite the whole note. Never use LaTeX or dollar signs.${o.a && o.a.t ? `\n\nThe note belongs to this part of the lesson: "${o.a.h}: ${o.a.t}"` : ""}`;
    try { const t = await window.PathVoice.chat(sys, [{ role: "user", text: o.text + (o.kind === "ask" ? "\n\nAnswer: " + o.back : "") }], () => {}); if (ed === s) out.innerHTML = html(t); } catch (e) { if (ed === s) out.textContent = e.message; } b.disabled = false;
  }
  const nodeOf = (s) => (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement), seen = (e) => (e.checkVisibility ? e.checkVisibility() : !!e.offsetParent) && e.getBoundingClientRect().height > 0; // not inside a closed hint
  // N: a note for what you're looking at (or for the words you've selected).
  function here(text = "") {
    const im = window.PathImmersive._(); hidePlus(); if (im) { if (!im.steps || im.virt) return; const P = [...im.root.querySelectorAll(".im-stage .im-part")].pop() || im.root.querySelector(".im-col"), s = getSelection(), h = s.rangeCount && !s.isCollapsed && hostOf(nodeOf(s)); if (h) { const e = lift(nodeOf(s), h); if (e) { compose(h, e, text); return; } } const B = blocks(P).filter((b) => seen(b.e)); compose(P, B.length ? B[B.length - 1].e : null, text); return; }
    const r = document.querySelector("#md"); if (!r || !r._nt) return; const s = getSelection(); let e = s.rangeCount && !s.isCollapsed ? lift(nodeOf(s), r) : null; if (!e) { const B = blocks(r).filter((b) => seen(b.e)); e = (B.filter((b) => b.e.getBoundingClientRect().top < innerHeight * 0.45).pop() || B[0]).e; } compose(r, e, text);
  }
  document.addEventListener("keydown", (e) => { if (e.key.toLowerCase() !== "n" || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]") || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || !location.hash.startsWith("#l-")) return; e.preventDefault(); here(); });
  addEventListener("pagehide", () => commit());

  // ---------- all notes on one page ----------
  let filt = "", word = "";
  function page(v) {
    RT = () => list(v); const N = Object.values(all());
    v.innerHTML = `<header class="pg-h sec-h"><div><h1>Notes</h1><p>${N.length ? "Everything you've written, in the order of the path." : "Your own words, right inside the lessons."}</p></div><button type="button" class="btn small" id="nt-new">New note</button></header><div id="nt-ed"></div>${N.length ? `<div class="nt-bar"><div class="seg" role="group" aria-label="Show">${[["", "All"], ["open", "Still unsure"], ["ask", "Quiz me"], ["key", "Key ideas"]].map(([k, t]) => `<button type="button" data-f="${k}" aria-pressed="${k === filt}">${t}</button>`).join("")}</div><input type="search" id="nt-q" placeholder="Find in notes" aria-label="Find in notes" value="${esc(word)}"></div>` : ""}<div id="nt-l"></div>${N.length ? '<p><button type="button" class="alt" id="nt-dl">Download all as a Markdown file</button></p>' : ""}`;
    v.querySelector("#nt-new").addEventListener("click", () => { editor(blank("", null), el("div"), (b) => v.querySelector("#nt-ed").replaceChildren(b), true); });
    if (N.length) { v.querySelector(".seg").addEventListener("click", (e) => { const b = e.target.closest("[data-f]"); if (!b) return; filt = b.dataset.f; v.querySelectorAll("[data-f]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); list(v); }); v.querySelector("#nt-q").addEventListener("input", (e) => { word = e.target.value; list(v); }); v.querySelector("#nt-dl").addEventListener("click", download); } list(v);
  }
  const byPath = () => { const O = X.order(), pos = (l) => { const i = O.indexOf(l); return l && i >= 0 ? i : l ? 9998 : -1; }; const g = new Map(); Object.values(all()).sort((a, b) => pos(a.l) - pos(b.l) || (a.l < b.l ? -1 : a.l > b.l ? 1 : a.c - b.c)).forEach((n) => { if (!g.has(n.l)) g.set(n.l, []); g.get(n.l).push(n); }); return g; };
  const title = (l) => (l ? (X.lessonOf(l) || { title: l }).title : "Not tied to a lesson");
  function list(v) {
    const box = v.querySelector("#nt-l"); if (!box) return; if (!ed) v.querySelector("#nt-ed").replaceChildren(); const any = Object.keys(all()).length; if (!any !== !v.querySelector(".nt-bar")) { if (!ed) page(v); return; }
    if (!any) { box.innerHTML = `<ol class="nt-how"><li><b>Find the spot.</b> In any lesson, point at a paragraph and press the <span class="nt-ex">+</span> beside it. On a phone, tap the paragraph. The <kbd>N</kbd> key works too.</li><li><b>Write it your way.</b> Pick a kind of note, and insert code, a table or a drawing if it helps.</li><li><b>Meet it again.</b> Notes stay in the lesson. A “Quiz me” note also comes back in Review.</li></ol><p class="mut">Drawings are typed. For example, <code>8 3 10 1 6 _ 14</code> in a tree block becomes:</p>`; const d = el("div", "nt nt-note"); d.innerHTML = `<div class="nt-b">${html("```tree\n8 3 10 1 6 _ 14\n```")}</div>`; box.append(d); return; }
    const w = word.toLowerCase().split(/\s+/).filter(Boolean), ok = (n) => (!filt || n.kind === filt) && w.every((t) => (n.text + " " + n.back + " " + title(n.l)).toLowerCase().includes(t)), un = !filt && !w.length ? Object.values(all()).filter((n) => n.kind === "open") : []; box.replaceChildren(); let c = 0;
    const row = (n) => { const d = el("div", "nt-r"); d.append(view(n)); if (n.a && X.lessonOf(n.l)) { const a = el("a", "alt", "Open in the lesson"); a.href = "#l-" + n.l; a.addEventListener("click", () => { target = n.id; }); d.append(a); } c++; return d; };
    if (un.length) { const s = el("section", "", `<h2>Still unsure</h2>`); un.forEach((n) => { const r = row(n); r.prepend(el("p", "nt-w2", esc(title(n.l)))); s.append(r); }); box.append(s); }
    byPath().forEach((N, l) => { const S = N.filter((n) => ok(n) && !un.includes(n)); if (!S.length) return; const s = el("section", "", `<h2>${esc(title(l))}</h2>`); S.forEach((n) => s.append(row(n))); box.append(s); }); if (!c) box.append(el("p", "mut", "No notes match."));
  }
  function download() { const out = ["# My notes from the Path", ""]; byPath().forEach((N, l) => { out.push(`## ${title(l)}`, ""); N.forEach((n) => { out.push(`**${KIND[n.kind][0]}**${n.a && n.a.h ? ` (${n.a.h})` : ""}`, "", n.text, ""); if (n.kind === "ask" && n.back) out.push("Answer: " + n.back, ""); }); }); const a = el("a"); a.href = URL.createObjectURL(new Blob([out.join("\n")], { type: "text/markdown" })); a.download = `the-path-notes-${X.todayStr()}.md`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }

  window.PathNotes = { init: (x) => (X = x), attach, step, page, here, flush: () => { commit(); hidePlus(); }, html, title, go: (id) => { const n = all()[id]; if (!n) return "notes"; if (!n.a || !X.lessonOf(n.l)) return "notes"; target = id; return "l-" + n.l; }, again: refresh, all: () => Object.values(all()),
    cards: () => Object.values(all()).filter((n) => n.kind === "ask" && n.text.trim()).map((n) => ({ id: "nt:" + n.id, type: "your question", mine: true, lesson: n.l, front: n.text, back: n.back || "You didn't write an answer. Say it out loud, then check the lesson." })) };
})();
