// Voice for immersive mode, plus the Gemini calls the Ask pane uses.
// Studio voice: Google's Gemini speech through the learner's own API key, cached on the device.
// Fallback: the device's best built-in voice, so there is always sound without any setup.
// The key lives only in this browser's localStorage. Nothing here ever ships a key.
(() => {
  const API = "https://generativelanguage.googleapis.com/v1beta", CACHE = "path-voice-v1", CACHE_MAX = 600;
  const get = (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  const set = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} };
  const json = (k, d) => { try { return JSON.parse(get(k)) || d; } catch (e) { return d; } };
  // Perspicacity is served from the same address, so a key the learner saved there works here too.
  const key = () => get("path.gemini.key") || get("pp.gemini.key");
  const keySource = () => (get("path.gemini.key") ? "path" : get("pp.gemini.key") ? "perspicacity" : "");
  const ver = (n) => parseFloat((n.match(/(\d+(?:\.\d+)?)/) || [0, 0])[1]);
  const P = { engine: "auto", voice: "Kore", device: "", rate: 1, ...json("path.voice.prefs", {}) };
  const savePrefs = () => set("path.voice.prefs", JSON.stringify(P));

  async function call(path, init = {}, ms = 30000) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
    let r;
    try { r = await fetch(API + path, { ...init, signal: ctl.signal, headers: { "Content-Type": "application/json", "x-goog-api-key": key() } }); }
    catch (e) { const x = new Error(e.name === "AbortError" ? "Gemini took too long to answer." : "Couldn't reach Gemini. Check your connection."); x.status = 0; throw x; }
    finally { clearTimeout(t); }
    if (!r.ok) {
      const x = new Error(r.status === 429 ? "This key has reached its Gemini limit for now." : [400, 401, 403].includes(r.status) ? "Google didn't accept this key." : `Gemini returned an error (${r.status}).`);
      x.status = r.status; throw x;
    }
    return r.json();
  }
  async function listModels() {
    const j = await call("/models?pageSize=200");
    const names = (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent")).map((m) => m.name.replace(/^models\//, ""));
    const m = { tts: names.filter((n) => /tts/.test(n)), chat: names.filter((n) => /^gemini.*flash/.test(n) && !/tts|image|live|audio|embed|exp|preview/.test(n)) };
    set("path.gemini.models", JSON.stringify(m)); return m;
  }
  const models = async () => { const m = json("path.gemini.models", null); return m && m.tts ? m : listModels(); };
  async function saveKey(k) { const old = get("path.gemini.key"); set("path.gemini.key", String(k || "").trim()); set("path.gemini.models", ""); rest.until = 0; if (!k) return null; try { return await listModels(); } catch (e) { set("path.gemini.key", old); throw e; } }

  // ---------- Chat ----------
  async function chat(system, turns) {
    const m = await models(), order = m.chat.sort((a, b) => ver(b) - ver(a) || /lite/.test(a) - /lite/.test(b)).slice(0, 4);
    if (!order.length) throw new Error("Your key lists no Gemini chat model.");
    let err;
    for (const model of order) {
      try {
        const j = await call(`/models/${model}:generateContent`, { method: "POST", body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })) }) }, 45000);
        const t = ((j.candidates || [])[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("").trim();
        if (t) return t; err = new Error("Gemini sent an empty answer. Try again.");
      } catch (e) { err = e; if ([400, 401, 403].includes(e.status)) throw e; }
    }
    throw err;
  }

  // ---------- Studio speech ----------
  const memo = new Map(), rest = { until: 0 };
  const hash = (s) => { let a = 0x811c9dc5, b = 0x45d9f3b; for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 16777619); b = Math.imul(b ^ s.charCodeAt(i), 2246822507); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
  const url = (k) => new URL("__voice/" + hash(k) + ".wav", location.href.split("#")[0]).href;
  function wav(bytes, rate) {
    const h = new DataView(new ArrayBuffer(44)), w = (o, s) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); h.setUint32(4, 36 + bytes.length, true); w(8, "WAVEfmt "); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
    h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, "data"); h.setUint32(40, bytes.length, true);
    return new Blob([h, bytes], { type: "audio/wav" });
  }
  async function make(text, voice, k) {
    try { const c = await caches.open(CACHE), hit = await c.match(url(k)); if (hit) return hit.blob(); } catch (e) {}
    const m = await models(); let err = new Error("Your key lists no Gemini speech model.");
    for (const model of m.tts.sort((a, b) => ver(b) - ver(a) || /pro/.test(a) - /pro/.test(b)).slice(0, 4)) {
      try {
        const j = await call(`/models/${model}:generateContent`, { method: "POST", body: JSON.stringify({ contents: [{ parts: [{ text }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } } }) });
        const part = ((j.candidates || [])[0]?.content?.parts || []).find((p) => p.inlineData); if (!part) { err = new Error("Gemini returned no audio."); continue; }
        const bin = atob(part.inlineData.data), bytes = new Uint8Array(bin.length & ~1); for (let i = 0; i < bytes.length; i++) bytes[i] = bin.charCodeAt(i);
        const blob = wav(bytes, +((part.inlineData.mimeType || "").match(/rate=(\d+)/) || [0, 24000])[1]);
        caches.open(CACHE).then(async (c) => { await c.put(url(k), new Response(blob, { headers: { "Content-Type": "audio/wav" } })); const ks = await c.keys(); for (const x of ks.slice(0, Math.max(0, ks.length - CACHE_MAX))) await c.delete(x); }).catch(() => {});
        return blob;
      } catch (e) { err = e; if (e.status && e.status !== 429 && e.status < 500 && e.status !== 404) break; }
    }
    throw err;
  }
  function synth(text) {
    const k = P.voice + "|" + text;
    if (!memo.has(k)) { const p = make(text, P.voice, k); memo.set(k, p); p.catch(() => memo.delete(k)); if (memo.size > 40) memo.delete(memo.keys().next().value); }
    return memo.get(k);
  }

  // ---------- Device speech ----------
  const SS = window.speechSynthesis || null;
  const score = (v) => { const n = v.name; let s = 0; if (/natural|neural/i.test(n)) s += 60; if (/online/i.test(n)) s += 30; if (/premium|enhanced|siri/i.test(n)) s += 45; if (/google/i.test(n)) s += 55; if (/samantha|ava|allison|serena|daniel|karen|moira|rishi/i.test(n)) s += 15; if (/desktop|espeak|zira|david|mark|hazel/i.test(n) && !/natural/i.test(n)) s -= 40; if (/en-(IN|GB|US|AU)/i.test(v.lang)) s += 6; return s; };
  const deviceVoices = () => (SS ? SS.getVoices().filter((v) => /^en/i.test(v.lang)).sort((a, b) => score(b) - score(a)) : []);
  const engine = () => (P.engine !== "device" && key() && Date.now() > rest.until ? "studio" : SS ? "device" : "none");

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
  const pack = (blocks) => { const out = []; for (const b of blocks) for (const s of b.text.length > 1500 ? sentences(b.text, 1500) : [b.text]) { const last = out[out.length - 1]; if (last && last.text.length + s.length < 1500) { last.text += "\n" + s; last.parts.push({ el: b.el, n: s.length }); } else out.push({ text: s, parts: [{ el: b.el, n: s.length }] }); } return out; };
  const clean = (bs) => bs.map((b) => ({ el: b.el, text: speakable(b.text) })).filter((b) => /[a-z0-9]/i.test(b.text));

  async function studio(blocks, my) {
    const parts = pack(blocks);
    // Someone flicking through steps shouldn't spend a speech request on each one.
    await new Promise((r) => setTimeout(r, 350)); if (my !== token) return false;
    for (let i = 0; i < parts.length; i++) {
      const p = synth(parts[i].text); if (parts[i + 1]) synth(parts[i + 1].text).catch(() => {});
      const blob = await p; if (my !== token) return false;
      if (paused) { await new Promise((r) => (wake = r)); if (my !== token) return false; }
      const src = URL.createObjectURL(blob), tot = parts[i].parts.reduce((s, x) => s + x.n, 0);
      try {
        await new Promise((res, rej) => {
          note = res; audio.src = src; audio.defaultPlaybackRate = audio.playbackRate = P.rate; audio.preservesPitch = true;
          audio.onended = res; audio.onerror = () => rej(new Error("The audio couldn't play."));
          audio.ontimeupdate = () => { if (my !== token || !audio.duration) return; let at = (audio.currentTime / audio.duration) * tot; for (const x of parts[i].parts) { if ((at -= x.n) <= 0) { L.mark(x.el); break; } } };
          audio.play().catch(rej);
        });
      } finally { URL.revokeObjectURL(src); audio.ontimeupdate = null; }
      if (my !== token) return false;
    }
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
    const run = async (eng) => { live = eng; emit(); return eng === "studio" ? studio(blocks, my) : device(blocks, my); };
    let ok = false; const eng = forceDevice ? (SS ? "device" : "none") : engine();
    if (eng === "none") return false;
    try { ok = await run(eng); }
    catch (e) {
      if (my !== token) return false;
      if (e.name === "NotAllowedError") L.blocked();
      else if (e.name === "SpeechFailed") {} else if (eng === "studio") { rest.until = Date.now() + (e.status === 429 ? 15 : 2) * 60000; L.trouble(e); try { ok = await run("device"); } catch (x) { if (x.name === "NotAllowedError") L.blocked(); } }
    }
    if (my === token) { live = null; note = null; L.mark(null); emit(); }
    return ok && my === token;
  }
  function stop() { token++; paused = false; live = null; audio.pause(); if (SS) SS.cancel(); const n = note, w = wake; note = wake = null; if (n) n(); if (w) w(); L.mark(null); emit(); }
  function pause() { if (!live || paused) return; paused = true; live === "studio" ? audio.pause() : SS && SS.pause(); emit(); }
  function resume() { if (!paused) return; paused = false; const w = wake; wake = null; if (w) w(); else if (live === "studio") audio.play().catch(() => {}); if (SS) SS.resume(); emit(); }
  let ahead = 0;
  const prefetch = (list) => { clearTimeout(ahead); if (engine() !== "studio") return; const p = pack(clean(list)); if (p[0]) ahead = setTimeout(() => synth(p[0].text).catch(() => {}), 1800); };
  const setRate = (r) => { P.rate = r; audio.defaultPlaybackRate = audio.playbackRate = r; savePrefs(); };
  const STUDIO = [["Kore", "firm, clear"], ["Aoede", "breezy"], ["Puck", "upbeat"], ["Charon", "informative"], ["Leda", "youthful"], ["Zephyr", "bright"]];
  const Voice = (window.PathVoice = { say, stop, pause, resume, prefetch, chat, key, keySource, saveKey, engine, deviceVoices, speakable, setRate, savePrefs, P, STUDIO, on: (o) => Object.assign(L, o), isOn: () => !!live, isPaused: () => paused });
})();
