// Voice for immersive mode, plus the Gemini calls the Ask pane uses.
// Studio voice: Google's Gemini speech, streamed so it starts in about a second, and kept on the device once heard.
// Fallbacks, in order: saved audio, your own key, your Perspicacity keys, the built-in keys (keys.js), each with every speech
// model it can use, and finally the device's best built-in voice, which carries on from the paragraph you had reached.
(() => {
  const API = "https://generativelanguage.googleapis.com/v1beta", CACHE = "path-voice-v1", CACHE_MAX = 600, HOUR = 3600e3;
  const get = (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  const set = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} };
  const json = (k, d) => { try { return JSON.parse(get(k)) || d; } catch (e) { return d; } };
  const hash = (s) => { let a = 0x811c9dc5, b = 0x45d9f3b; for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 16777619); b = Math.imul(b ^ s.charCodeAt(i), 2246822507); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
  const ver = (n) => parseFloat((n.match(/(\d+(?:\.\d+)?)/) || [0, 0])[1]);
  const P = { engine: "auto", voice: "Kore", device: "", rate: 1, ...json("path.voice.prefs", {}) };
  const savePrefs = () => set("path.voice.prefs", JSON.stringify(P));

  // ---------- Keys: which to try, and which are resting ----------
  // Perspicacity is served from the same address, so keys saved there work here too.
  const allKeys = () => [...new Set([get("path.gemini.key"), get("pp.gemini.key"), ...get("pp.gemini.backups").split(/[\s,]+/), ...(window.PathKeys || [])].filter(Boolean))];
  const keySource = () => (get("path.gemini.key") ? "path" : get("pp.gemini.key") ? "perspicacity" : (window.PathKeys || []).length ? "builtin" : "");
  const REST = "path.gemini.rest", rests = () => json(REST, {}), tag = (k, m) => hash(k) + (m ? "|" + m : "");
  const restFor = (k, m, ms) => { const r = rests(), now = Date.now(); for (const x in r) if (r[x] < now) delete r[x]; r[tag(k, m)] = now + ms; set(REST, JSON.stringify(r)); };
  const awake = (k, m) => { const r = rests(), now = Date.now(); return !(r[tag(k)] > now) && !(m && r[tag(k, m)] > now); };
  const key = () => allKeys().find((k) => awake(k)) || allKeys()[0] || "";
  // What an error means: the key is refused (rest it for hours), this model is used up or missing on it (rest just that pair), or bad luck.
  function learn(e, k, m) {
    const raw = e.raw || "";
    if (e.status === 401 || e.status === 403 || (e.status === 400 && /api.?key/i.test(raw))) restFor(k, "", 6 * HOUR);
    else if (e.status === 404) restFor(k, m, 24 * HOUR);
    else if (e.status === 429) restFor(k, m, /per ?day|limit: 0\b/i.test(raw) ? 3 * HOUR : 60e3);
    else if (e.late) allKeys().forEach((x) => restFor(x, m, 90e3)); // hanging or overloaded is the model's problem, whichever key asks
    else if (e.status >= 500) allKeys().forEach((x) => restFor(x, m, 1500));
  }
  async function call(k, path, init = {}, ms = 30000, ctl = new AbortController()) {
    const t = setTimeout(() => ctl.abort(), ms); let r;
    try { r = await fetch(API + path, { ...init, signal: ctl.signal, headers: { "Content-Type": "application/json", "x-goog-api-key": k } }); }
    catch (e) { const x = new Error(e.name === "AbortError" ? "Gemini took too long to answer." : "Couldn't reach Gemini. Check your connection."); x.status = 0; x.late = e.name === "AbortError"; throw x; }
    finally { clearTimeout(t); }
    if (!r.ok) {
      const x = new Error(r.status === 429 ? "Gemini's free limit is used up for now." : [400, 401, 403].includes(r.status) ? "Google didn't accept this key." : r.status >= 500 ? "Gemini is very busy right now. Try again in a moment." : `Gemini returned an error (${r.status}).`);
      x.status = r.status; x.raw = await r.text().catch(() => ""); throw x;
    }
    return r;
  }
  // Streams one answer, handing each piece to onPart. `first` is how long to wait for the first piece.
  async function stream(k, model, body, first, onPart, ctl) {
    const r = await call(k, `/models/${model}:streamGenerateContent?alt=sse`, { method: "POST", body: JSON.stringify(body) }, first, ctl);
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = "", n = 0;
    const slow = (ms) => new Promise((_, no) => setTimeout(() => no(Object.assign(new Error("Gemini took too long to answer."), { status: 0, late: true })), ms));
    try {
      for (;;) {
        const got = rd.read(); got.catch(() => {}); const { value, done } = await Promise.race([got, slow(n ? 20000 : first)]); buf += done ? "\n" : dec.decode(value, { stream: true });
        let c; while ((c = buf.indexOf("\n")) >= 0) { const line = buf.slice(0, c).trim(); buf = buf.slice(c + 1); if (!line.startsWith("data:")) continue; let j; try { j = JSON.parse(line.slice(5)); } catch (e) { continue; } for (const p of (j.candidates || [])[0]?.content?.parts || []) { if (p.thought) continue; if (onPart(p)) n++; } }
        if (done) return n;
      }
    } catch (e) { rd.cancel().catch(() => {}); if (e.status == null) e = Object.assign(new Error("The connection to Gemini dropped."), { status: 0 }); throw e; }
  }

  const MODELS = "path.gemini.models"; let listing = null;
  async function listModels(only) {
    let err = new Error("No Gemini key is set."); const ks = only ? [only] : [...allKeys().filter((k) => awake(k)), ...allKeys().filter((k) => !awake(k))];
    for (const k of ks) try {
      const j = await (await call(k, "/models?pageSize=200", {}, 12000)).json(), names = (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent")).map((m) => m.name.replace(/^models\//, ""));
      const m = { at: Date.now(), tts: names.filter((n) => /tts/.test(n)), chat: names.filter((n) => /^gemini.*flash/.test(n) && !/tts|image|live|audio|embed|exp|preview|omni/.test(n)) }; set(MODELS, JSON.stringify(m)); return m;
    } catch (e) { err = e; if (!only) learn(e, k); }
    throw err;
  }
  const known = () => { const m = json(MODELS, null); return m && m.tts && m.chat ? m : null; };
  const models = async () => { const m = known(); if (m && Date.now() - (m.at || 0) < 7 * 24 * HOUR) return m; try { return await (listing = listing || listModels().finally(() => (listing = null))); } catch (e) { if (m) return m; throw e; } };
  // Newest first; the light version of a model comes right after it, slow "pro" and undated ones last.
  const speechOrder = (m) => m.tts.slice().sort((a, b) => /pro/.test(a) - /pro/.test(b) || ver(b) - ver(a) || /lite/.test(a) - /lite/.test(b));
  const chatOrder = (m) => { const s = m.chat.slice().sort((a, b) => ver(b) - ver(a)), big = s.filter((n) => !/lite/.test(n)), small = s.filter((n) => /lite/.test(n)); const out = []; for (let i = 0; i < Math.max(big.length, small.length); i++) out.push(big[i], small[i]); return out.filter(Boolean); };
  async function saveKey(k) { k = String(k || "").trim(); if (k) await listModels(k); set("path.gemini.key", k); set(REST, ""); rest.until = 0; }

  // ---------- Chat ----------
  const lastGood = { model: "", at: 0 };
  async function chat(system, turns, onText = () => {}) {
    const m = await models(), all = chatOrder(m), good = lastGood.at > Date.now() - 20 * 60000 && all.includes(lastGood.model) ? [lastGood.model] : [], order = [...new Set([...good, ...all])]; let err = new Error("No Gemini chat model is available right now.");
    const body = { systemInstruction: { parts: [{ text: system }] }, contents: turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })) };
    // Busy models can hang for a long time. So when one stays quiet for two seconds, the next starts too, and the first to speak wins.
    for (let round = 0; round < 2; round++) {
      if (round) await new Promise((r) => setTimeout(r, 2000)); const list = order.flatMap((x) => allKeys().map((k) => [k, x]));
      const text = await new Promise((done) => {
        const live = new Set(); let winner = null, timer = 0;
        const next = () => {
          clearTimeout(timer); if (winner) return; const busy = new Set([...live].map((o) => o.model)), free = list.filter((x) => awake(...x)), pick = free.find((x) => !busy.has(x[1])) || free[0]; if (!pick) { if (!live.size) done(""); return; } if (live.size >= 3) { timer = setTimeout(next, 3000); return; }
          list.splice(list.indexOf(pick), 1); const [k, x] = pick, me = { model: x, ctl: new AbortController(), out: "" }; live.add(me); timer = setTimeout(next, 2200);
          stream(k, x, body, 20000, (p) => { if (!p.text || (winner && winner !== me)) return false; if (!winner) { winner = me; lastGood.model = x; lastGood.at = Date.now(); clearTimeout(timer); live.forEach((o) => o !== me && o.ctl.abort()); } me.out += p.text; onText(me.out); return true; }, me.ctl)
            .then(() => { live.delete(me); if (winner === me) done(me.out.trim()); else if (!winner) { err = new Error("Gemini sent an empty answer. Try again."); next(); } }, (e) => {
              live.delete(me); if (winner === me) { done(me.out.trim() + "\n\n*(The connection dropped here. Ask me to go on.)*"); return; } if (winner) return; err = e; learn(e, k, x); if (e.status === 0 && !navigator.onLine) { list.length = 0; if (!live.size) done(""); return; } next();
            });
        };
        next();
      });
      if (text) return text; if (!navigator.onLine) break;
    }
    throw [401, 403, 404, 429].includes(err.status) || !err.status && /No Gemini/.test(err.message) ? new Error("The free Gemini limit is used up for now. Try again later, or add your own free key in the voice and key settings.") : err;
  }

  // ---------- Studio speech ----------
  // One request becomes a job: pieces of audio that can start playing while the rest is still arriving.
  const memo = new Map(), rest = { until: 0 };
  const url = (k) => new URL("__voice/" + hash(k) + ".wav", location.href.split("#")[0]).href;
  function wav(list, rate) {
    const len = list.reduce((s, x) => s + x.length, 0), h = new DataView(new ArrayBuffer(44)), w = (o, s) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); h.setUint32(4, 36 + len, true); w(8, "WAVEfmt "); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
    h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, "data"); h.setUint32(40, len, true);
    return new Blob([h, ...list], { type: "audio/wav" });
  }
  const join = (list) => { const o = new Uint8Array(list.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of list) { o.set(x, i); i += x.length; } return o; };
  // The last quiet 160 ms after `from` (bytes), so a cut lands in a pause and can't be heard.
  function quiet(b, from, rate) {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength), win = Math.floor(rate * 0.16), hop = Math.floor(win / 4);
    for (let e = Math.floor(b.length / 2); e - win > from / 2; e -= hop) { let m = 0; for (let i = e - win; i < e && m < 500; i += 4) m = Math.max(m, Math.abs(v.getInt16(i * 2, true))); if (m < 500) return (e - (win >> 1)) * 2; }
    return 0;
  }
  const tick = (job) => { const w = job.wake; job.wake = []; w.forEach((f) => f()); };
  const push = (job, bytes, rate) => { if (!bytes.length) return; const secs = bytes.length / 2 / rate; job.segs.push({ blob: wav([bytes], rate), secs }); job.secs += secs; tick(job); };
  async function make(job, text, voice, k) {
    try { const c = await caches.open(CACHE), hit = await c.match(url(k)); if (hit) { const b = await hit.blob(); job.segs.push({ blob: b, secs: (b.size - 44) / 48000 }); job.secs = job.segs[0].secs; return; } } catch (e) {}
    const m = await models(); let err = new Error("No Gemini speech model is available right now.");
    const body = { contents: [{ parts: [{ text }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } } };
    for (const model of speechOrder(m)) for (const key of allKeys()) {
      if (!awake(key, model)) continue; const all = []; let rate = 24000, open = [], n = 0, tried = 0, begun = false;
      try {
        await stream(key, model, body, ver(model) >= 3.8 ? 5000 : 18000, (p) => {
          if (!p.inlineData) return false; const bin = atob(p.inlineData.data); let b = new Uint8Array(bin.length); for (let i = 0; i < b.length; i++) b[i] = bin.charCodeAt(i);
          rate = +((p.inlineData.mimeType || "").match(/rate=(\d+)/) || [0, rate])[1]; if (!begun && b.length > 44 && bin.startsWith("RIFF")) b = b.slice(44); begun = true;
          all.push(b); open.push(b); n += b.length; const min = (job.segs.length ? 9 : 2.5) * rate * 2;
          // Look for a pause every quarter second of new audio, not on every tiny piece.
          if (n > min && n - tried > rate / 2) { tried = n; const flat = join(open), cut = quiet(flat, min, rate); open = [flat]; if (cut) { push(job, flat.slice(0, cut), rate); open = [flat.slice(cut)]; n = open[0].length; tried = 0; } }
          return true;
        });
        const flat = join(open); push(job, flat.slice(0, flat.length & ~1), rate); if (!all.length) { err = new Error("Gemini returned no audio."); restFor(key, model, 20e3); continue; }
        const blob = wav([join(all)], rate); caches.open(CACHE).then(async (c) => { await c.put(url(k), new Response(blob, { headers: { "Content-Type": "audio/wav" } })); const ks = await c.keys(); for (const x of ks.slice(0, Math.max(0, ks.length - CACHE_MAX))) await c.delete(x); }).catch(() => {});
        return;
      } catch (e) { err = e; learn(e, key, model); if (job.segs.length || (e.status === 0 && !navigator.onLine)) throw e; }
    }
    throw err;
  }
  function synth(text) {
    const k = P.voice + "|" + text;
    if (!memo.has(k)) { const job = { segs: [], secs: 0, done: false, err: null, wake: [] }; memo.set(k, job); make(job, text, P.voice, k).then(() => (job.done = true), (e) => { job.err = e; memo.delete(k); }).then(() => tick(job)); if (memo.size > 40) memo.delete(memo.keys().next().value); }
    return memo.get(k);
  }
  // The i-th piece of a job: a piece, null when the job has ended, or a throw when it failed.
  async function piece(job, i, ms) {
    const end = Date.now() + ms;
    for (;;) { if (job.segs[i]) return job.segs[i]; if (job.err) throw job.err; if (job.done) return null; const left = end - Date.now(); if (left <= 0) throw Object.assign(new Error("The studio voice is slow right now."), { slow: true }); await new Promise((r) => { job.wake.push(r); setTimeout(r, left); }); }
  }

  // ---------- Device speech ----------
  const SS = window.speechSynthesis || null;
  const score = (v) => { const n = v.name; let s = 0; if (/natural|neural/i.test(n)) s += 60; if (/online/i.test(n)) s += 30; if (/premium|enhanced|siri/i.test(n)) s += 45; if (/google/i.test(n)) s += 55; if (/samantha|ava|allison|serena|daniel|karen|moira|rishi/i.test(n)) s += 15; if (/desktop|espeak|zira|david|mark|hazel/i.test(n) && !/natural/i.test(n)) s -= 40; if (/en-(IN|GB|US|AU)/i.test(v.lang)) s += 6; return s; };
  const deviceVoices = () => (SS ? SS.getVoices().filter((v) => /^en/i.test(v.lang)).sort((a, b) => score(b) - score(a)) : []);
  const speechLeft = () => { const m = known(), ks = allKeys(); return m ? m.tts.some((x) => ks.some((k) => awake(k, x))) : ks.length > 0; };
  const engine = () => (P.engine !== "device" && Date.now() > rest.until && speechLeft() ? "studio" : SS ? "device" : "none");

  // Written text into something pleasant to hear.
  const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "ⁿ": "n", "⁻": "-", "ᵏ": "k" };
  const speakable = (t) => String(t || "")
    .replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻ᵏ]+)/g, (m) => { const s = [...m].map((c) => SUP[c]).join(""); return s === "2" ? " squared" : s === "3" ? " cubed" : " to the " + s.replace("-", "minus "); })
    .replace(/\bO\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g, "O of $1").replace(/\be\.g\.,?/gi, "for example").replace(/\bi\.e\.,?/gi, "that is").replace(/\bvs\.?\b/gi, "versus")
    .replace(/!=|≠/g, " is not equal to ").replace(/<=|≤/g, " at most ").replace(/>=|≥/g, " at least ").replace(/==/g, " equals ").replace(/\+\+/g, " plus plus ").replace(/&&/g, " and ").replace(/\|\|/g, " or ")
    .replace(/\[([^\][]{1,24})\]/g, " of $1 ").replace(/→|->/g, " to ").replace(/←/g, " from ").replace(/×|·(?=\s*\d)/g, " times ").replace(/−/g, " minus ").replace(/≈|~(?=\s*\d)/g, " about ").replace(/(\d) ?h\b/g, "$1 hours").replace(/∞/g, " infinity ").replace(/√/g, " square root of ").replace(/\.\./g, " to ")
    .replace(/C\+\+| C plus plus /g, " C plus plus ").replace(/::/g, " ").replace(/[`*_#✓✗★☆{}<>]/g, " ").replace(/\s*·\s*/g, ", ").replace(/\s+([,.;:?!])/g, "$1").replace(/\s+/g, " ").trim();
  const sentences = (t, max) => { const out = []; for (const s of t.split(/(?<=[.!?:;]) +/)) { let x = s; while (x.length > max) { let c = x.lastIndexOf(" ", max); if (c < 40) c = max; out.push(x.slice(0, c)); x = x.slice(c).trim(); } if (x) out.push(x); } return out; };

  // ---------- Player: say([{ text, el }]) ----------
  const audio = new Audio(); audio.preload = "auto";
  let token = 0, paused = false, wake = null, live = null, note = null;
  const L = { state: () => {}, mark: () => {}, blocked: () => {}, trouble: () => {} };
  const emit = () => L.state({ on: !!live, paused, engine: live });
  // Studio requests are packed (one per card where possible), because free keys allow few speech requests a day.
  const pack = (blocks) => { const out = []; for (const b of blocks) for (const s of b.text.length > 1500 ? sentences(b.text, 1500) : [b.text]) { const last = out[out.length - 1]; if (last && last.text.length + s.length < 1500) { last.text += "\n" + s; last.parts.push({ b, n: s.length }); } else out.push({ text: s, parts: [{ b, n: s.length }] }); } return out; };
  const clean = (bs) => bs.map((b) => ({ el: b.el, text: speakable(b.text) })).filter((b) => /[a-z0-9]/i.test(b.text));

  async function studio(blocks, my) {
    const parts = pack(blocks);
    // Someone flicking through steps shouldn't spend a speech request on each one.
    await new Promise((r) => setTimeout(r, 350)); if (my !== token) return false;
    let at = blocks[0];
    try {
      for (let i = 0; i < parts.length; i++) {
        const job = synth(parts[i].text), chars = parts[i].parts.reduce((s, x) => s + x.n, 0); if (parts[i + 1]) synth(parts[i + 1].text); let before = 0;
        for (let k = 0; ; k++) {
          const seg = await piece(job, k, k ? 25000 : 10000); if (my !== token) return false; if (!seg) break;
          if (paused) { await new Promise((r) => (wake = r)); if (my !== token) return false; }
          const src = URL.createObjectURL(seg.blob);
          try {
            await new Promise((res, rej) => {
              note = res; audio.src = src; audio.defaultPlaybackRate = audio.playbackRate = P.rate; audio.preservesPitch = true;
              audio.onended = res; audio.onerror = () => rej(new Error("The audio couldn't play."));
              // Which paragraph is being read: exact once all audio is in, a good estimate (about 15 letters a second) before that.
              audio.ontimeupdate = () => { if (my !== token) return; const total = job.done ? job.secs : Math.max(job.secs, chars / 15); let c = ((before + audio.currentTime) / total) * chars; for (const x of parts[i].parts) if ((c -= x.n) <= 0) { at = x.b; L.mark(at.el); break; } };
              audio.play().catch(rej);
            });
          } finally { URL.revokeObjectURL(src); audio.ontimeupdate = null; }
          if (my !== token) return false; before += seg.secs;
        }
      }
    } catch (e) { e.left = blocks.slice(blocks.indexOf(at)); throw e; }
    return true;
  }
  async function device(blocks, my) {
    if (!SS) return false;
    if (!SS.getVoices().length) await new Promise((r) => { const t = setTimeout(r, 700); SS.addEventListener("voiceschanged", () => { clearTimeout(t); r(); }, { once: true }); });
    if (my !== token) return false;
    const vs = deviceVoices(), v = vs.find((x) => x.name === P.device) || vs[0];
    for (const b of blocks) for (const s of sentences(b.text, 220)) {
      if (my !== token) return false; L.mark(b.el);
      if (paused) { await new Promise((r) => (wake = r)); if (my !== token) return false; }
      await new Promise((res, rej) => {
        const u = new SpeechSynthesisUtterance(s); if (v) { u.voice = v; u.lang = v.lang; } u.rate = P.rate;
        // Some browsers never fire onend, so a generous timer keeps the lesson moving.
        const t = setTimeout(res, 4000 + (s.length * 130) / P.rate); const ok = () => { clearTimeout(t); res(); }, no = (name) => { clearTimeout(t); rej(Object.assign(new Error(name), { name })); }, t0 = performance.now(); let began = false;
        // Before the first click, browsers may "finish" speech at once in silence: that's blocked, not heard.
        note = ok; u.onstart = () => (began = true); u.onend = () => (!began && my === token && performance.now() - t0 < 120 ? no("NotAllowedError") : ok());
        u.onerror = (e) => (e.error === "not-allowed" ? no("NotAllowedError") : ["interrupted", "canceled"].includes(e.error) ? ok() : no("SpeechFailed"));
        Voice._u = u; SS.speak(u);
      });
    }
    return my === token;
  }
  // Resolves true when everything was heard, false when it was cut short or couldn't play.
  async function say(list, { forceDevice = false } = {}) {
    stop(); const my = token, blocks = clean(list); if (!blocks.length) return true;
    const run = async (eng, list = blocks) => { live = eng; emit(); return eng === "studio" ? studio(list, my) : device(list, my); };
    let ok = false; const eng = forceDevice ? (SS ? "device" : "none") : engine();
    if (eng === "none") return false;
    try { ok = await run(eng); }
    catch (e) {
      if (my !== token) return false;
      if (e.name === "NotAllowedError") L.blocked();
      else if (e.name === "SpeechFailed") {} else if (eng === "studio") { if (!e.slow) { rest.until = Date.now() + (speechLeft() ? 1 : 15) * 60000; L.trouble(e); } try { ok = await run("device", e.left); } catch (x) { if (x.name === "NotAllowedError") L.blocked(); } }
    }
    if (my === token) { live = null; note = null; L.mark(null); emit(); }
    return ok && my === token;
  }
  function stop() { token++; paused = false; live = null; audio.pause(); if (SS) SS.cancel(); const n = note, w = wake; note = wake = null; if (n) n(); if (w) w(); L.mark(null); emit(); }
  function pause() { if (!live || paused) return; paused = true; live === "studio" ? audio.pause() : SS && SS.pause(); emit(); }
  function resume() { if (!paused) return; paused = false; const w = wake; wake = null; if (w) w(); else if (live === "studio") audio.play().catch(() => {}); if (SS) SS.resume(); emit(); }
  let ahead = 0;
  const prefetch = (list) => { clearTimeout(ahead); if (engine() !== "studio") return; const p = pack(clean(list)); if (p[0]) ahead = setTimeout(() => synth(p[0].text), 1800); };
  const setRate = (r) => { P.rate = r; audio.defaultPlaybackRate = audio.playbackRate = r; savePrefs(); };
  const STUDIO = [["Kore", "firm, clear"], ["Aoede", "breezy"], ["Puck", "upbeat"], ["Charon", "informative"], ["Leda", "youthful"], ["Zephyr", "bright"]];
  const Voice = (window.PathVoice = { say, stop, pause, resume, prefetch, chat, key, keySource, saveKey, engine, awake: () => allKeys().filter((k) => awake(k)).length, deviceVoices, speakable, setRate, savePrefs, P, STUDIO, on: (o) => Object.assign(L, o), isOn: () => !!live, isPaused: () => paused });
})();
