// Visuals, part 1: arrays, strings, sorting, searching, matrices, number theory.
// Each visual is { title, fields, run(input) -> frames }. A frame is
//   { note, rows: [...], vars: {...}, ask: { q, opts, a, why } }
// `note` is one or two spoken-style sentences. `ask` pauses on that frame until the learner predicts.
// This file runs in the browser and in Node (tools/check_play.mjs), so it must not touch the DOM.
(function (root) {
  const VIZ = (root.PathViz = root.PathViz || {});
  const F = {
    ints: (label, def, max = 12) => ({ kind: "ints", label, def, max }),
    int: (label, def, lo = -999, hi = 999) => ({ kind: "int", label, def, lo, hi }),
    str: (label, def, max = 14) => ({ kind: "str", label, def, max }),
    pick: (label, def, opts) => ({ kind: "pick", label, def, opts }),
  };
  const arr = (label, cells, o = {}) => ({ k: "arr", label, cells: [...cells], ptr: { ...(o.ptr || {}) }, st: { ...(o.st || {}) }, ids: o.ids && [...o.ids], idx: o.idx !== false });
  const bars = (label, cells, o = {}) => ({ k: "bars", label, cells: [...cells], ptr: { ...(o.ptr || {}) }, st: { ...(o.st || {}) }, ids: o.ids && [...o.ids], water: o.water && [...o.water] });
  const grid = (label, cells, o = {}) => ({ k: "grid", label, cells: cells.map((r) => [...r]), st: { ...(o.st || {}) }, rows: o.rows, cols: o.cols });
  const text = (t) => ({ k: "text", t });
  const range = (l, r, s, base = {}) => { const o = { ...base }; for (let i = l; i <= r; i++) o[i] = s; return o; };
  const yn = (q, yes, why) => ({ q, opts: ["Yes", "No"], a: yes ? 0 : 1, why });
  // Multiple choice from numbers: the right value plus nearby or given distractors, in a stable order.
  const nums = (q, right, others, why) => {
    const s = [...new Set([right, ...others])].slice(0, 4); let d = 1;
    while (s.length < 3) { if (!s.includes(right + d)) s.push(right + d); d = d > 0 ? -d : -d + 1; }
    s.sort((x, y) => x - y); return { q, opts: s.map(String), a: s.indexOf(right), why };
  };
  root.PathVizKit = { F, arr, bars, grid, text, range, yn, nums };
  const add = (id, title, fields, run) => { VIZ[id] = { title, fields, run }; };

  // ---------- Prefix sums and ranges ----------
  add("prefix", "Prefix sums", { a: F.ints("Array", [3, 1, 4, 1, 5, 9]), l: F.int("l", 1, 0, 11), r: F.int("r", 4, 0, 11) }, ({ a, l, r }) => {
    const n = a.length, p = [0], f = []; r = Math.min(r, n - 1); l = Math.min(l, r);
    f.push({ note: "p is one longer than a. p[0] is 0, because before you've taken anything, the total is 0.", rows: [arr("a", a), arr("p", [0, ...Array(n).fill("")], { st: { 0: "ok" } })] });
    a.forEach((x, i) => {
      const old = p[i]; p.push(old + x);
      const show = [...p, ...Array(n - i - 1).fill("")];
      if (i === 2) f[f.length - 1].ask = nums(`p[2] is ${old} and a[2] is ${x}. What is p[3]?`, old + x, [x, old, old + x + 1], "Each new total is the previous total plus one new value.");
      f.push({ note: `p[${i + 1}] = p[${i}] + a[${i}] = ${old} + ${x} = ${old + x}.`, rows: [arr("a", a, { st: { [i]: "cur" } }), arr("p", show, { st: { [i]: "win", [i + 1]: "ok" } })] });
    });
    f[f.length - 1].ask = nums(`Now the sum of a[${l}..${r}]. Which value do you subtract from p[${r + 1}]?`, p[l], [p[r], a[l], p[Math.min(l + 1, n)]], `Subtract everything before index ${l}, and that is p[${l}].`);
    f.push({ note: `Sum of a[${l}..${r}] = p[${r + 1}] − p[${l}] = ${p[r + 1]} − ${p[l]} = ${p[r + 1] - p[l]}. Two lookups, no loop.`, rows: [arr("a", a, { st: range(l, r, "ok") }), arr("p", p, { st: { [r + 1]: "cur", [l]: "no" }, ptr: { [r + 1]: "end", [l]: "before" } })], vars: { answer: p[r + 1] - p[l] } });
    return f;
  });
  add("diff", "Difference array: many range updates", { n: F.int("Length", 7, 3, 12), ups: F.ints("Updates as l r x", [1, 3, 5, 2, 5, 2], 12) }, ({ n, ups }) => {
    const d = Array(n + 1).fill(0), f = [{ note: "Every cell starts at 0. Instead of touching a whole range, we'll mark only where each change starts and stops.", rows: [arr("d", d)] }];
    for (let q = 0; q + 2 < ups.length; q += 3) {
      let [l, r, x] = ups.slice(q, q + 3); l = Math.max(0, Math.min(l, n - 1)); r = Math.max(l, Math.min(r, n - 1));
      if (q === 3) f[f.length - 1].ask = { q: `Add ${x} to cells ${l}..${r}. Where does the −${x} go?`, opts: [`d[${r}]`, `d[${r + 1}]`, `d[${l}]`], a: 1, why: `Cell ${r} should still get the ${x}, so the change is cancelled one step later.` };
      d[l] += x; d[r + 1] -= x;
      f.push({ note: `Add ${x} to cells ${l}..${r}: put +${x} at d[${l}] and −${x} at d[${r + 1}]. Two writes, whatever the length.`, rows: [arr("d", d, { st: { [l]: "ok", [r + 1]: "no" } })] });
    }
    const a = []; let run = 0;
    for (let i = 0; i < n; i++) { run += d[i]; a.push(run); f.push({ note: `Running total at ${i}: ${run}. That is the final value of cell ${i}.`, rows: [arr("d", d, { st: { [i]: "cur" } }), arr("a", [...a, ...Array(n - i - 1).fill("")], { st: { [i]: "ok" } })], vars: { running: run } }); }
    return f;
  });
  add("contribution", "Contribution of one element", { a: F.ints("Array", [2, 1, 3], 7) }, ({ a }) => {
    const n = a.length, f = [{ note: "We want the sum of all subarray sums. Instead of listing subarrays, ask how many of them contain each element.", rows: [arr("a", a)] }]; let tot = 0;
    a.forEach((x, i) => {
      const c = (i + 1) * (n - i);
      if (i === 1) f[f.length - 1].ask = nums(`How many subarrays contain index 1? (${i + 1} possible starts, ${n - i} possible ends)`, c, [i + 1 + n - i, n, c + 1], "Every start pairs with every end, so multiply.");
      tot += x * c;
      f.push({ note: `Index ${i}: ${i + 1} possible starts times ${n - i} possible ends gives ${c} subarrays. It contributes ${x} times ${c} = ${x * c}.`, rows: [arr("a", a, { st: { ...range(0, i, "win"), ...range(i, n - 1, "ok"), [i]: "cur" } })], vars: { "starts": i + 1, "ends": n - i, total: tot } });
    });
    f.push({ note: `Total: ${tot}. One pass instead of looking at every subarray.`, rows: [arr("a", a, { st: range(0, n - 1, "ok") })], vars: { total: tot } });
    return f;
  });
  add("carry", "Carry forward: best day to buy", { a: F.ints("Prices", [7, 1, 5, 3, 6, 4]) }, ({ a }) => {
    let mn = Infinity, mi = 0, best = 0; const f = [{ note: "Walk through the days once. Carry one thing forward: the cheapest price so far.", rows: [bars("price", a)] }];
    a.forEach((x, i) => {
      if (i === 4 || (a.length <= 4 && i === 2)) f[f.length - 1].ask = nums(`Today's price is ${x} and the cheapest so far is ${mn}. What profit if you sell today?`, Math.max(0, x - mn), [x, mn, best], "Today's price minus the cheapest earlier price.");
      const nu = x < mn; if (nu) { mn = x; mi = i; }
      const p = x - mn, b = p > best; if (b) best = p;
      f.push({ note: nu ? `Day ${i}: price ${x} is a new minimum. Selling today earns 0.` : `Day ${i}: ${x} − ${mn} = ${p}.${b ? " New best!" : ` Best stays ${best}.`}`, rows: [bars("price", a, { ptr: { [mi]: "min", [i]: mi === i ? "today, min" : "today" }, st: { ...range(i + 1, a.length - 1, "dim"), [mi]: "ok", [i]: nu ? "ok" : "cur" } })], vars: { min: mn, best } });
    });
    return f;
  });
  add("climbs", "Add every rise", { a: F.ints("Prices", [7, 1, 5, 3, 6, 4]) }, ({ a }) => {
    let t = 0; const f = [{ note: "You may trade as often as you like. So collect every upward step and skip every fall.", rows: [bars("price", a, { st: { 0: "cur" } })], vars: { profit: 0 } }];
    for (let i = 1; i < a.length; i++) {
      const s = a[i] - a[i - 1]; if (i === 2) f[f.length - 1].ask = yn(`From ${a[1]} to ${a[2]}: do we collect this step?`, s > 0, "We keep a step only when the price goes up.");
      if (s > 0) t += s;
      f.push({ note: s > 0 ? `Up by ${s}. Pocket it: profit is ${t}.` : `${s === 0 ? "Flat" : "Down by " + -s}. Skip it; you simply weren't holding.`, rows: [bars("price", a, { st: { [i - 1]: s > 0 ? "ok" : "dim", [i]: s > 0 ? "ok" : "no" } })], vars: { profit: t } });
    }
    return f;
  });
  add("kadane", "Kadane: extend or restart", { a: F.ints("Array", [-2, 1, -3, 4, -1, 2, 1, -5, 4]) }, ({ a }) => {
    let cur = a[0], best = a[0], s = 0, bl = 0, br = 0;
    const f = [{ note: `Start with the first element. The best subarray ending here is just ${a[0]}.`, rows: [arr("a", a, { st: { 0: "cur" } })], vars: { cur, best } }];
    for (let i = 1; i < a.length; i++) {
      const ext = cur + a[i], re = a[i] > ext;
      if (i === 3 || i === 5) f[f.length - 1].ask = { q: `cur is ${cur}, next is ${a[i]}. Extend or restart?`, opts: ["Extend the subarray", `Restart at ${a[i]}`], a: re ? 1 : 0, why: re ? "A negative running sum only drags the next number down." : "The running sum still helps, so keep it." };
      if (re) { cur = a[i]; s = i; } else cur = ext;
      const nb = cur > best; if (nb) { best = cur; bl = s; br = i; }
      f.push({ note: (re ? `${ext} is worse than starting fresh, so restart at ${a[i]}.` : `Extend: the sum ending here is ${cur}.`) + (nb ? ` New best: ${best}.` : ""), rows: [arr("a", a, { st: { ...range(s, i, "win"), [i]: "cur" } })], vars: { cur, best } });
    }
    f.push({ note: `The answer is ${best}, from index ${bl} to ${br}.`, rows: [arr("a", a, { st: range(bl, br, "ok") })], vars: { best } });
    return f;
  });
  // ---------- Windows and two pointers ----------
  add("winfix", "Fixed window: slide, don't recount", { a: F.ints("Array", [2, 1, 5, 1, 3, 2]), k: F.int("k", 3, 1, 8) }, ({ a, k }) => {
    k = Math.min(k, a.length); let s = a.slice(0, k).reduce((x, y) => x + y, 0), best = s;
    const f = [{ note: `Add up the first ${k} elements once: ${s}.`, rows: [arr("a", a, { st: range(0, k - 1, "win") })], vars: { sum: s, best } }];
    for (let i = k; i < a.length; i++) {
      const o = a[i - k], ns = s + a[i] - o;
      if (i === k + 1 || a.length === k + 1) f[f.length - 1].ask = nums(`The sum is ${s}. ${a[i]} enters and ${o} leaves. New sum?`, ns, [s + a[i], s - o, s], "Add the one that enters, subtract the one that leaves.");
      s = ns; best = Math.max(best, s);
      f.push({ note: `${a[i]} enters, ${o} leaves. The sum becomes ${s}. Best is ${best}.`, rows: [arr("a", a, { st: { ...range(i - k + 1, i, "win"), [i]: "ok", [i - k]: "no" } })], vars: { sum: s, best } });
    }
    return f;
  });
  add("winvar", "Growing and shrinking window", { a: F.ints("Array (positive)", [2, 1, 3, 2, 1, 1, 4]), lim: F.int("Limit", 6, 1, 99) }, ({ a, lim }) => {
    a = a.map(Math.abs); let l = 0, s = 0, best = 0; const f = [{ note: `Find the longest stretch with sum at most ${lim}. The right edge explores; the left edge repairs.`, rows: [arr("a", a)], vars: { sum: 0, best: 0 } }]; let asked = 0;
    const row = (r, m) => arr("a", a, { st: { ...range(l, r, "win"), ...m }, ptr: l === r ? { [l]: "L R" } : { [l]: "L", [r]: "R" } });
    for (let r = 0; r < a.length; r++) {
      s += a[r]; f.push({ note: `Take in ${a[r]}. The sum is ${s}${s > lim ? ", over the limit." : "."}`, rows: [row(r, { [r]: s > lim ? "no" : "cur" })], vars: { sum: s, best } });
      if (s > lim && asked++ < 1) f[f.length - 1].ask = { q: "The window is over the limit. What now?", opts: ["Move L right until it's valid", "Start again from R", "Move R left"], a: 0, why: "Dropping from the left is enough, and neither pointer ever goes backwards." };
      while (s > lim && l <= r) { const o = a[l]; s -= o; l++; f.push({ note: `Drop ${o} from the left. The sum is ${s}.`, rows: [l <= r ? row(r, { [l - 1]: "no" }) : arr("a", a, { st: { [r]: "no" } })], vars: { sum: s, best } }); }
      if (r - l + 1 > best) { best = r - l + 1; f.push({ note: `Valid window of length ${best}. That's the longest yet.`, rows: [arr("a", a, { st: range(l, r, "ok") })], vars: { sum: s, best } }); }
    }
    return f;
  });
  add("uniq", "Longest stretch without repeats", { s: F.str("Text", "abcabcbb", 12) }, ({ s }) => {
    const c = [...s], seen = new Set(); let l = 0, best = 0; const f = [{ note: "The window must never hold the same letter twice. We remember what's inside in a set.", rows: [arr("s", c)] }]; let asked = 0;
    c.forEach((ch, r) => {
      if (seen.has(ch) && asked++ < 1) f[f.length - 1].ask = { q: `Next is '${ch}', and it's already inside. What do we do?`, opts: ["Remove letters from the left until it's gone", "Empty the window", `Skip '${ch}'`], a: 0, why: "Only the part up to the earlier copy has to go. The rest is still good." };
      while (seen.has(ch)) { const o = c[l]; seen.delete(o); l++; f.push({ note: `'${ch}' is a repeat. Drop '${o}' from the left.`, rows: [arr("s", c, { st: { ...(l <= r - 1 ? range(l, r - 1, "win") : {}), [l - 1]: "no", [r]: "cur" } })], vars: { inside: [...seen].join(" ") || "empty", best } }); }
      seen.add(ch); best = Math.max(best, r - l + 1);
      f.push({ note: `Add '${ch}'. The window is ${r - l + 1} long; best is ${best}.`, rows: [arr("s", c, { st: { ...range(l, r, "win"), [r]: "ok" } })], vars: { inside: [...seen].join(" "), best } });
    });
    return f;
  });
  add("pairsum", "Two pointers on a sorted array", { a: F.ints("Array (gets sorted)", [1, 3, 4, 6, 8, 11]), t: F.int("Target", 10) }, ({ a, t }) => {
    a = [...a].sort((x, y) => x - y); let l = 0, r = a.length - 1; const f = [{ note: `Find two numbers that add to ${t}. Start with the smallest and the largest.`, rows: [arr("a", a, { ptr: { 0: "L", [r]: "R" } })] }]; let asked = 0;
    while (l < r) {
      const s = a[l] + a[r], fr = { note: `${a[l]} + ${a[r]} = ${s}. ${s === t ? "Found it!" : s < t ? "Too small." : "Too big."}`, rows: [arr("a", a, { ptr: { [l]: "L", [r]: "R" }, st: { ...range(0, l - 1, "dim"), ...range(r + 1, a.length - 1, "dim"), [l]: s === t ? "ok" : "cur", [r]: s === t ? "ok" : "cur" } })], vars: { sum: s, target: t } };
      f.push(fr); if (s === t) return f;
      if (asked++ < 2) fr.ask = { q: `The sum is too ${s < t ? "small" : "big"}. Which pointer moves?`, opts: ["L moves right", "R moves left"], a: s < t ? 0 : 1, why: s < t ? `${a[l]} already has its largest partner, so it can never reach ${t}.` : `${a[r]} already has its smallest partner, so it's always too big.` };
      s < t ? l++ : r--;
    }
    f.push({ note: `The pointers met. No pair adds to ${t}.`, rows: [arr("a", a, { st: range(0, a.length - 1, "dim") })] }); return f;
  });
  add("water", "Trapping rain water", { a: F.ints("Heights", [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]) }, ({ a }) => {
    a = a.map((x) => Math.max(0, x)); const n = a.length, L = [], R = []; let m = 0; a.forEach((x, i) => (L[i] = m = Math.max(m, x))); m = 0; for (let i = n - 1; i >= 0; i--) R[i] = m = Math.max(m, a[i]);
    const w = Array(n).fill(0), f = [{ note: "Water above a bar is held in by the tallest wall on its left and the tallest on its right.", rows: [bars("height", a)] }]; let t = 0, asked = 0;
    a.forEach((x, i) => {
      const lev = Math.min(L[i], R[i]), h = lev - x;
      if (h > 0 && asked++ < 1) f[f.length - 1].ask = nums(`Bar ${i} has height ${x}. Tallest left is ${L[i]}, tallest right is ${R[i]}. How much water sits on it?`, h, [L[i], R[i], Math.max(L[i], R[i]) - x], "The lower wall sets the water level. Then subtract the bar itself.");
      w[i] = h; t += h; f.push({ note: h ? `Bar ${i}: level is min(${L[i]}, ${R[i]}) = ${lev}, minus height ${x}, holds ${h}.` : `Bar ${i} holds nothing; it reaches the water level itself.`, rows: [bars("height", a, { water: w, st: { [i]: "cur" } })], vars: { "tallest left": L[i], "tallest right": R[i], total: t } });
    });
    return f;
  });
  add("dutch", "Three-way partition (0, 1, 2)", { a: F.ints("0s, 1s and 2s", [2, 0, 1, 2, 1, 0], 10) }, ({ a }) => {
    a = a.map((x) => ((x % 3) + 3) % 3); const id = a.map((_, i) => i); let lo = 0, mid = 0, hi = a.length - 1; const f = [];
    const sw = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; [id[i], id[j]] = [id[j], id[i]]; };
    const row = () => { const p = {}; [["lo", lo], ["mid", mid], ["hi", hi]].forEach(([n, i]) => { if (i >= 0 && i < a.length) p[i] = p[i] ? p[i] + " " + n : n; }); return [arr("a", a, { ids: id, ptr: p, st: { ...range(0, lo - 1, "ok"), ...range(lo, mid - 1, "win"), ...range(hi + 1, a.length - 1, "no"), ...(mid <= hi ? { [mid]: "cur" } : {}) } })]; };
    f.push({ note: "Zeros go left of lo, twos go right of hi, and mid inspects what's still unknown.", rows: row() }); let asked = 0;
    while (mid <= hi) {
      const x = a[mid];
      if (x === 2 && asked++ < 1) f[f.length - 1].ask = yn("mid is on a 2. After swapping it to the back, should mid move forward?", false, "The value that just arrived from the back hasn't been looked at yet.");
      if (x === 0) { sw(lo, mid); lo++; mid++; f.push({ note: "A 0: swap it to the front region, then move lo and mid.", rows: row() }); }
      else if (x === 1) { mid++; f.push({ note: "A 1 is already in the middle. Just move mid.", rows: row() }); }
      else { sw(mid, hi); hi--; f.push({ note: "A 2: swap it to the back and shrink hi. mid stays put.", rows: row() }); }
    }
    f.push({ note: "Sorted in a single pass.", rows: [arr("a", a, { ids: id, st: range(0, a.length - 1, "ok") })] }); return f;
  });
  add("missing", "First missing positive", { a: F.ints("Array", [3, 4, -1, 1], 9) }, ({ a }) => {
    const n = a.length, id = a.map((_, i) => i), f = [{ note: "Every value v from 1 to n has a home: index v minus 1. Send each value home by swapping.", rows: [arr("a", a, { ids: id })] }]; let asked = 0;
    for (let i = 0; i < n; i++) {
      while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] !== a[i]) {
        const v = a[i], j = v - 1; if (asked++ < 1) f[f.length - 1].ask = nums(`Where does the value ${v} live?`, j, [v, v + 1, 0], "Values start at 1 but indices start at 0.");
        [a[i], a[j]] = [a[j], a[i]]; [id[i], id[j]] = [id[j], id[i]];
        f.push({ note: `${v} goes home to index ${j}. Now look at what arrived at index ${i}.`, rows: [arr("a", a, { ids: id, st: { [j]: "ok", [i]: "cur" } })] });
      }
      f.push({ note: `Index ${i} is settled: ${a[i] === i + 1 ? a[i] + " is home" : a[i] + " has no home to go to"}.`, rows: [arr("a", a, { ids: id, st: { [i]: a[i] === i + 1 ? "ok" : "dim" } })] });
    }
    const k = a.findIndex((x, i) => x !== i + 1), ans = k < 0 ? n + 1 : k + 1;
    f.push({ note: `The first index holding the wrong value tells the answer: ${ans} is missing.`, rows: [arr("a", a, { ids: id, st: k < 0 ? {} : { [k]: "no" } })], vars: { answer: ans } }); return f;
  });
  // ---------- Searching ----------
  add("bsearch", "Binary search", { a: F.ints("Array (gets sorted)", [2, 5, 8, 12, 16, 23, 38, 56], 14), x: F.int("Look for", 23) }, ({ a, x }) => {
    a = [...a].sort((p, q) => p - q); let l = 0, r = a.length - 1, asked = 0; const f = [{ note: `Looking for ${x}. If it exists, it's somewhere between lo and hi.`, rows: [arr("a", a, { ptr: { [l]: "lo", [r]: "hi" }, st: range(l, r, "win") })] }];
    while (l <= r) {
      const m = l + ((r - l) >> 1), p = {}; [["lo", l], ["mid", m], ["hi", r]].forEach(([n, i]) => (p[i] = p[i] ? p[i] + " " + n : n));
      const fr = { note: `The middle is index ${m}, holding ${a[m]}.${a[m] === x ? " Found it!" : ""}`, rows: [arr("a", a, { ptr: p, st: { ...range(0, a.length - 1, "dim"), ...range(l, r, "win"), [m]: a[m] === x ? "ok" : "cur" } })], vars: { lo: l, mid: m, hi: r, "still possible": r - l + 1 } };
      f.push(fr); if (a[m] === x) return f;
      if (asked++ < 2) fr.ask = { q: `${a[m]} is ${a[m] < x ? "less" : "more"} than ${x}. Which half can we throw away?`, opts: ["Left half and the middle", "Right half and the middle"], a: a[m] < x ? 0 : 1, why: a[m] < x ? "Sorted order: everything to the left is even smaller." : "Sorted order: everything to the right is even bigger." };
      if (a[m] < x) l = m + 1; else r = m - 1;
      f.push({ note: l <= r ? `Now only indices ${l} to ${r} remain.` : `lo passed hi: ${x} isn't here.`, rows: [arr("a", a, { ptr: l <= r ? (l === r ? { [l]: "lo hi" } : { [l]: "lo", [r]: "hi" }) : {}, st: { ...range(0, a.length - 1, "dim"), ...range(l, r, "win") } })], vars: { lo: l, hi: r, "still possible": Math.max(0, r - l + 1) } });
    }
    return f;
  });
  add("lower", "First position ≥ x (lower_bound)", { a: F.ints("Array (gets sorted)", [1, 3, 3, 5, 7, 9]), x: F.int("x", 3) }, ({ a, x }) => {
    a = [...a].sort((p, q) => p - q); let l = 0, r = a.length; const f = [{ note: `Picture every cell answering one question: am I at least ${x}? The answers go no, no, then yes, yes. We want the first yes.`, rows: [arr("a", a), arr("≥ x?", a.map((v) => (v >= x ? "yes" : "no")), { idx: false, st: Object.fromEntries(a.map((v, i) => [i, v >= x ? "ok" : "dim"])) })] }]; let asked = 0;
    while (l < r) {
      const m = (l + r) >> 1, ok = a[m] >= x;
      const fr = { note: `mid is ${m}, value ${a[m]}. ${ok ? "It's a yes, but maybe not the first." : "It's a no."}`, rows: [arr("a", a, { ptr: { [m]: "mid" }, st: { ...range(0, a.length - 1, "dim"), ...range(l, r - 1, "win"), [m]: "cur" } })], vars: { lo: l, hi: r } }; f.push(fr);
      if (asked++ < 2) fr.ask = { q: ok ? "It's a yes. What do we keep?" : "It's a no. What do we do?", opts: ["hi = mid (keep mid)", "lo = mid + 1 (drop mid)"], a: ok ? 0 : 1, why: ok ? "mid might itself be the first yes, so it has to stay." : "mid can't be the answer, so step past it." };
      ok ? (r = m) : (l = m + 1);
    }
    f.push({ note: l < a.length ? `lo and hi met at ${l}: the first value at least ${x} is ${a[l]}.` : `Every value is smaller than ${x}, so the answer is the end, ${l}.`, rows: [arr("a", a, { st: l < a.length ? { [l]: "ok" } : {} })], vars: { answer: l } }); return f;
  });
  add("bsanswer", "Binary search on the answer", { a: F.ints("Pile sizes", [3, 6, 7, 11], 8), h: F.int("Hours", 8, 1, 60) }, ({ a, h }) => {
    a = a.map((x) => Math.max(1, Math.abs(x))); h = Math.max(h, a.length); const top = Math.max(...a), need = (s) => a.reduce((t, x) => t + Math.ceil(x / s), 0); let l = 1, r = top, asked = 0;
    const speeds = Array.from({ length: top }, (_, i) => i + 1), show = top <= 20; const f = [{ note: `Eat all the piles within ${h} hours. What's the slowest speed that works? Any faster speed also works, so the answers go no, no, yes, yes.`, rows: [arr("piles", a, { idx: false }), ...(show ? [arr("speed", speeds, { idx: false })] : [])] }];
    while (l < r) {
      const m = (l + r) >> 1, t = need(m), ok = t <= h, fr = { note: `Try speed ${m}: it takes ${t} hours. ${ok ? "That works." : "Too slow."}`, rows: [arr("hours per pile", a.map((x) => Math.ceil(x / m)), { idx: false }), ...(show ? [arr("speed", speeds, { idx: false, st: { ...range(0, top - 1, "dim"), ...range(l - 1, r - 1, "win"), [m - 1]: ok ? "ok" : "no" } })] : [])], vars: { lo: l, hi: r, hours: t, limit: h } };
      if (asked++ < 2) fr.ask = { q: `Speed ${m} ${ok ? "works" : "is too slow"}. Where next?`, opts: ["Try slower, keep this one", "Try faster"], a: ok ? 0 : 1, why: ok ? "It works, but a slower speed might too." : "Slower speeds would only take longer." };
      f.push(fr); ok ? (r = m) : (l = m + 1);
    }
    f.push({ note: `The slowest speed that works is ${l}.`, rows: show ? [arr("speed", speeds, { idx: false, st: { ...range(0, l - 2, "dim"), ...range(l - 1, top - 1, "win"), [l - 1]: "ok" } })] : [text(String(l))], vars: { answer: l } }); return f;
  });
  // ---------- Sorting ----------
  const sorter = (id, title, body) => add(id, title, { a: F.ints("Array", [5, 2, 9, 1, 6], 9) }, ({ a }) => {
    a = [...a]; const ids = a.map((_, i) => i), f = []; const sw = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; [ids[i], ids[j]] = [ids[j], ids[i]]; };
    const push = (note, st = {}, ptr = {}, vars, ask) => f.push({ note, rows: [bars("a", a, { ids, st, ptr })], vars, ask });
    body({ a, ids, sw, push, f }); push("Sorted.", range(0, a.length - 1, "ok")); return f;
  });
  sorter("bubble", "Bubble sort", ({ a, sw, push }) => {
    const n = a.length; push("Compare neighbours. If they're in the wrong order, swap. The biggest value drifts to the end.");
    for (let i = 0; i < n - 1; i++) { let any = false; const done = range(n - i, n - 1, "ok");
      for (let j = 0; j < n - 1 - i; j++) { const bad = a[j] > a[j + 1], x = a[j], y = a[j + 1]; push(`Compare ${x} and ${y}.`, { ...done, [j]: "cur", [j + 1]: "cur" }, {}, { pass: i + 1 }, i === 0 && j < 2 ? yn(`${x} then ${y}: swap?`, bad, "Swap only when the left one is bigger.") : undefined); if (bad) { sw(j, j + 1); any = true; push(`${x} is bigger, so they swap.`, { ...done, [j]: "win", [j + 1]: "win" }, {}, { pass: i + 1 }); } }
      if (!any) { push("A whole pass without a swap means it's already sorted. Stop early.", done); return; } push(`${a[n - 1 - i]} has reached its final place.`, range(n - 1 - i, n - 1, "ok"), {}, { pass: i + 1 }); }
  });
  sorter("selection", "Selection sort", ({ a, sw, push }) => {
    const n = a.length; push("Find the smallest value in the unsorted part and put it at the front of that part.");
    for (let i = 0; i < n - 1; i++) { let m = i; const done = range(0, i - 1, "ok"); for (let j = i + 1; j < n; j++) { const b = a[j] < a[m]; if (b) m = j; push(b ? `${a[j]} is the smallest so far.` : `${a[j]} isn't smaller than ${a[m]}.`, { ...done, [j]: "cur", [m]: "win" }, { [m]: "min" }); }
      push(m === i ? `${a[i]} is already in place.` : `Swap ${a[m]} into position ${i}.`, { ...done, [m]: "win", [i]: "cur" }, {}, undefined, i === 0 ? nums("How many swaps does this whole pass need, at most?", 1, [n, n - 1, 2], "Selection sort compares a lot but swaps at most once per pass.") : undefined); sw(i, m); }
  });
  sorter("insertion", "Insertion sort", ({ a, sw, push }) => {
    push("Like sorting cards in your hand: the left part is always sorted, and each new card slides into place.", { 0: "ok" });
    for (let i = 1; i < a.length; i++) { const x = a[i]; let j = i; push(`Pick up ${x}.`, { ...range(0, i - 1, "ok"), [i]: "cur" }, {}, undefined, i === 1 ? yn(`Does ${x} need to slide left past ${a[0]}?`, a[0] > x, "It slides past every larger value.") : undefined); while (j > 0 && a[j - 1] > x) { const y = a[j - 1]; sw(j, j - 1); j--; push(`${y} is bigger, so ${x} slides left past it.`, { ...range(0, i, "ok"), [j]: "cur" }); } push(`${x} settles at index ${j}.`, range(0, i, "ok")); }
  });
  sorter("quick", "Quicksort: partition around a pivot", ({ a, sw, push }) => {
    let asked = 0; const fin = {};
    const go = (l, r) => { if (l > r) return; if (l === r) { fin[l] = "ok"; return; } const p = a[r]; let i = l; push(`Pivot is ${p}. Everything smaller goes to its left.`, { ...range(0, a.length - 1, "dim"), ...range(l, r, "win"), ...fin, [r]: "cur" }, { [r]: "pivot", [l]: "i" });
      for (let j = l; j < r; j++) { const s = a[j] < p, x = a[j]; if (asked++ === 0) push(`Look at ${x}.`, { ...range(l, r, "win"), [j]: "cur" }, { [r]: "pivot", [j]: "j" }, undefined, yn(`Does ${x} belong in the "smaller than ${p}" side?`, s, "Compare with the pivot only.")); if (s) { sw(i, j); push(`${x} is smaller than ${p}: move it into the small side.`, { ...range(0, a.length - 1, "dim"), ...range(l, r, "win"), ...fin, ...range(l, i, "ok"), [r]: "cur" }, { [r]: "pivot" }); i++; } }
      sw(i, r); fin[i] = "ok"; push(`Drop the pivot between the two sides. ${p} is now in its final place for good.`, { ...range(0, a.length - 1, "dim"), ...range(l, r, "win"), ...fin }); go(l, i - 1); go(i + 1, r); };
    go(0, a.length - 1);
  });
  add("merge", "Merge sort", { a: F.ints("Array", [5, 2, 9, 1, 6, 3, 8, 4], 8) }, ({ a }) => {
    const n = a.length; let lv = a.map((x) => [x]); const f = [{ note: "Split all the way down. A single element is already sorted, so start from pieces of size 1.", rows: [{ k: "groups", label: "pieces", groups: lv.map((g) => [...g]) }] }]; let asked = 0;
    while (lv.length > 1) { const nx = []; for (let i = 0; i < lv.length; i += 2) { if (i + 1 >= lv.length) { nx.push(lv[i]); continue; } const A = lv[i], B = lv[i + 1], o = []; let x = 0, y = 0;
        while (x < A.length || y < B.length) { const ta = y >= B.length || (x < A.length && A[x] <= B[y]); if (A.length >= 2 && B.length >= 2 && x + y < 1 && asked++ < 1) f.push({ note: "Merge two sorted pieces. Only the two front values can be the next smallest.", rows: [arr("left", A, { idx: false, st: { [x]: "cur" } }), arr("right", B, { idx: false, st: { [y]: "cur" } })], ask: { q: "Which one goes into the result first?", opts: [String(A[x]), String(B[y])], a: ta ? 0 : 1, why: "Both pieces are sorted, so the smaller front is the smallest overall." } });
          o.push(ta ? A[x++] : B[y++]); if (A.length + B.length >= 4) f.push({ note: `Take ${o[o.length - 1]}.`, rows: [arr("left", A, { idx: false, st: { ...range(0, x - 1, "dim"), ...(x < A.length ? { [x]: "cur" } : {}) } }), arr("right", B, { idx: false, st: { ...range(0, y - 1, "dim"), ...(y < B.length ? { [y]: "cur" } : {}) } }), arr("merged", [...o, ...Array(A.length + B.length - o.length).fill("")], { idx: false, st: { [o.length - 1]: "ok" } })] }); }
        nx.push(o); } lv = nx; f.push({ note: lv.length > 1 ? `Now ${lv.length} sorted pieces remain.` : `One sorted piece. About log₂(${n}) levels, and each level touches all ${n} values once.`, rows: [{ k: "groups", label: "pieces", groups: lv.map((g) => [...g]) }] }); }
    return f;
  });
  add("counting", "Counting sort", { a: F.ints("Small numbers (0 to 9)", [3, 1, 3, 0, 2, 1], 12) }, ({ a }) => {
    a = a.map((x) => Math.min(9, Math.abs(x))); const m = Math.max(...a), c = Array(m + 1).fill(0), f = [{ note: "When values are small, don't compare. Count.", rows: [arr("a", a), arr("count", c)] }]; a.forEach((x, i) => { c[x]++; f.push({ note: `Saw a ${x}. count[${x}] is now ${c[x]}.`, rows: [arr("a", a, { st: { [i]: "cur" } }), arr("count", c, { st: { [x]: "ok" } })] }); });
    const o = []; c.forEach((k, v) => { for (let i = 0; i < k; i++) o.push(v); if (k) f.push({ note: `Write ${v} out ${k} ${k === 1 ? "time" : "times"}.`, rows: [arr("count", c, { st: { [v]: "cur" } }), arr("out", [...o, ...Array(a.length - o.length).fill("")], { st: range(o.length - k, o.length - 1, "ok") })] }); }); return f;
  });
  // ---------- Matrices ----------
  const mat = (n, m) => Array.from({ length: n }, (_, i) => Array.from({ length: m }, (_, j) => i * m + j + 1)); const RC = { n: F.int("Rows", 3, 1, 6), m: F.int("Columns", 4, 1, 6) };
  add("spiral", "Spiral order", RC, ({ n, m }) => {
    const g = mat(n, m), st = {}, out = [], f = [{ note: "Four walls: top, bottom, left, right. Walk along one wall, then move it inward.", rows: [grid("", g)] }]; let t = 0, b = n - 1, l = 0, r = m - 1;
    const leg = (cells, note, ask) => { if (ask) f[f.length - 1].ask = ask; cells.forEach(([i, j]) => { st[i + "," + j] = "cur"; out.push(g[i][j]); }); f.push({ note, rows: [grid("", g, { st }), text(out.join(" "))] }); cells.forEach(([i, j]) => (st[i + "," + j] = "dim")); }; const R = (a, b) => { const o = []; for (let i = a; a <= b ? i <= b : i >= b; i += a <= b ? 1 : -1) o.push(i); return o; }; let first = true;
    while (t <= b && l <= r) { leg(R(l, r).map((j) => [t, j]), "Along the top, left to right. Then the top wall moves down."); t++; if (t <= b) { leg(R(t, b).map((i) => [i, r]), "Down the right side. Then the right wall moves in.", first ? { q: "After the top row, which way now?", opts: ["Down the right side", "Back along the next row", "Down the left side"], a: 0, why: "We always turn clockwise." } : undefined); } r--; first = false; if (t <= b && l <= r) { leg(R(r, l).map((j) => [b, j]), "Back along the bottom, right to left. Bottom wall moves up."); } b--; if (t <= b && l <= r) { leg(R(b, t).map((i) => [i, l]), "Up the left side. Left wall moves in."); } l++; } return f;
  });
  add("rotate", "Rotate 90°: transpose, then flip rows", { n: F.int("Size", 3, 2, 5) }, ({ n }) => {
    const g = mat(n, n), ids = g.map((r) => [...r]), f = [{ note: "Rotate clockwise without a second matrix. Two easy moves do it.", rows: [{ ...grid("", g), ids: ids.map((r) => [...r]) }], ask: { q: "First we mirror across the main diagonal. Which cells don't move?", opts: ["The diagonal itself", "The corners", "The first row"], a: 0, why: "On the diagonal, row equals column, so swapping them changes nothing." } }]; const s = (note, st) => f.push({ note, rows: [{ ...grid("", g, { st }), ids: ids.map((r) => [...r]) }] });
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { [g[i][j], g[j][i]] = [g[j][i], g[i][j]]; [ids[i][j], ids[j][i]] = [ids[j][i], ids[i][j]]; } s("Transpose: rows became columns.", Object.fromEntries(g.map((_, i) => [i + "," + i, "win"]))); g.forEach((r) => r.reverse()); ids.forEach((r) => r.reverse()); s("Reverse every row. That's a clockwise quarter turn.", {}); return f;
  });
  add("prefix2d", "2D prefix sums", { r1: F.int("Top row", 1, 0, 3), c1: F.int("Left column", 1, 0, 3), r2: F.int("Bottom row", 2, 0, 3), c2: F.int("Right column", 3, 0, 3) }, ({ r1, c1, r2, c2 }) => {
    const g = [[3, 0, 1, 4], [5, 6, 3, 2], [1, 2, 0, 1], [4, 1, 0, 1]]; if (r1 > r2) [r1, r2] = [r2, r1]; if (c1 > c2) [c1, c2] = [c2, c1]; const S = (r, c) => { let s = 0; for (let i = 0; i <= r; i++) for (let j = 0; j <= c; j++) s += g[i][j]; return s; }; const box = (a, b, c, d, k, o = {}) => { for (let i = a; i <= c; i++) for (let j = b; j <= d; j++) o[i + "," + j] = k; return o; };
    const all = S(r2, c2), up = r1 ? S(r1 - 1, c2) : 0, lf = c1 ? S(r2, c1 - 1) : 0, co = r1 && c1 ? S(r1 - 1, c1 - 1) : 0, t = all - up - lf + co;
    return [{ note: "We want the sum of the marked rectangle. We already know the sum of every rectangle that starts at the top-left corner.", rows: [grid("", g, { st: box(r1, c1, r2, c2, "ok") })] }, { note: `Start with everything down to its bottom-right corner: ${all}.`, rows: [grid("", g, { st: box(0, 0, r2, c2, "win") })], vars: { sum: all } }, { note: `Remove the strip above: minus ${up}.`, rows: [grid("", g, { st: box(0, 0, r1 - 1, c2, "no", box(0, 0, r2, c2, "win")) })], vars: { sum: all - up } }, { note: `Remove the strip on the left: minus ${lf}.`, rows: [grid("", g, { st: box(0, 0, r2, c1 - 1, "no", box(0, 0, r2, c2, "win")) })], vars: { sum: all - up - lf }, ask: { q: "Something was subtracted twice. What do we do with the top-left corner block?", opts: ["Add it back once", "Subtract it again", "Nothing"], a: 0, why: "It was in both strips, so it left twice and must come back once." } }, { note: `Add the corner back: plus ${co}. The answer is ${t}.`, rows: [grid("", g, { st: box(0, 0, r1 - 1, c1 - 1, "cur", box(r1, c1, r2, c2, "ok")) })], vars: { answer: t } }];
  });
  add("submatrix", "How many submatrices contain a cell?", { n: F.int("Rows", 3, 1, 5), m: F.int("Columns", 4, 1, 6), i: F.int("i", 1, 0, 4), j: F.int("j", 1, 0, 5) }, ({ n, m, i, j }) => {
    i = Math.min(i, n - 1); j = Math.min(j, m - 1); const g = Array.from({ length: n }, () => Array(m).fill("")); g[i][j] = "X"; const box = (a, b, c, d, k) => { const o = {}; for (let x = a; x <= c; x++) for (let y = b; y <= d; y++) o[x + "," + y] = k; o[i + "," + j] = "cur"; return o; }; const A = (i + 1) * (j + 1), B = (n - i) * (m - j);
    return [{ note: `A rectangle is fixed by two corners. How many rectangles contain the cell (${i}, ${j})?`, rows: [grid("", g, { st: { [i + "," + j]: "cur" }, rows: true, cols: true })] }, { note: `The top-left corner can be any of these ${A} cells.`, rows: [grid("", g, { st: box(0, 0, i, j, "win"), rows: true, cols: true })], vars: { "top-left choices": A } }, { note: `The bottom-right corner can be any of these ${B} cells.`, rows: [grid("", g, { st: box(i, j, n - 1, m - 1, "ok"), rows: true, cols: true })], vars: { "top-left choices": A, "bottom-right choices": B }, ask: nums(`${A} choices for one corner, ${B} for the other. How many rectangles?`, A * B, [A + B, A * B - 1, 2 * (A + B)], "The two choices are independent, so multiply.") }, { note: `${A} times ${B} is ${A * B}.`, rows: [grid("", g, { st: { ...box(0, 0, i, j, "win"), ...box(i, j, n - 1, m - 1, "ok") }, rows: true, cols: true })], vars: { answer: A * B } }];
  });
  add("staircase", "Staircase search in a sorted matrix", { x: F.int("Look for", 9) }, ({ x }) => {
    const g = [[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]]; let i = 0, j = 3, asked = 0; const st = {}, f = [{ note: "Rows and columns are sorted. Start at the top-right: left is smaller, down is bigger.", rows: [grid("", g, { st: { "0,3": "cur" } })] }];
    while (i < 4 && j >= 0) { const v = g[i][j]; if (v === x) { f.push({ note: `Found ${x}.`, rows: [grid("", g, { st: { ...st, [i + "," + j]: "ok" } })] }); return f; } if (asked++ < 2) f[f.length - 1].ask = { q: `We're on ${v} and want ${x}. What can we cross out?`, opts: ["This whole column", "This whole row"], a: v > x ? 0 : 1, why: v > x ? "Everything below it in the column is even bigger." : "Everything to its left in the row is even smaller." }; if (v > x) { for (let k = 0; k < 4; k++) st[k + "," + j] = "dim"; j--; } else { for (let k = 0; k < 4; k++) st[i + "," + k] = "dim"; i++; } f.push({ note: v > x ? `${v} is too big: cross out its column, step left.` : `${v} is too small: cross out its row, step down.`, rows: [grid("", g, { st: { ...st, ...(i < 4 && j >= 0 ? { [i + "," + j]: "cur" } : {}) } })] }); }
    f[f.length - 1].note += ` We walked off the edge, so ${x} isn't here.`; return f;
  });
  add("intervals", "Merge overlapping intervals", { a: F.ints("Pairs: start end", [1, 3, 8, 10, 2, 6, 15, 18, 9, 12], 12) }, ({ a }) => {
    let v = []; for (let i = 0; i + 1 < a.length; i += 2) v.push([Math.min(a[i], a[i + 1]), Math.max(a[i], a[i + 1])]); const row = (o) => ({ k: "spans", spans: v.map((x) => [...x]), out: o.out ? o.out.map((x) => [...x]) : [], cur: o.cur }); const f = [{ note: "Overlaps are hard to see in a random order.", rows: [row({})], ask: { q: "What should we sort by?", opts: ["Start", "Length", "Nothing needed"], a: 0, why: "Sorted by start, an interval can only overlap the group we're currently building." } }]; v.sort((p, q) => p[0] - q[0] || p[1] - q[1]); f.push({ note: "Sorted by start. Now one sweep is enough.", rows: [row({})] }); const out = [];
    v.forEach((x, i) => { const L = out[out.length - 1]; if (L && x[0] <= L[1]) { const o = L[1]; L[1] = Math.max(L[1], x[1]); f.push({ note: `${x[0]} starts before ${o} ends, so they overlap. Stretch the end to ${L[1]}.`, rows: [row({ out, cur: i })] }); } else { out.push([...x]); f.push({ note: L ? `${x[0]} starts after ${L[1]}. There's a gap, so begin a new group.` : `Begin the first group: ${x[0]} to ${x[1]}.`, rows: [row({ out, cur: i })] }); } }); return f;
  });
  add("palin", "Palindromes: expand around a centre", { s: F.str("Text", "babad", 11) }, ({ s }) => {
    const c = [...s], n = c.length; let bl = 0, bb = 0; const f = [{ note: "Every palindrome has a centre. Stand on a centre and grow outwards while both ends match.", rows: [arr("s", c)] }]; let asked = 0;
    for (let k = 0; k < 2 * n - 1; k++) { let l = k >> 1, r = l + (k % 2); if (k % 2 && c[l] !== c[r]) continue; while (l >= 0 && r < n && c[l] === c[r]) { if (r - l + 1 > bb) { bb = r - l + 1; bl = l; } f.push({ note: l === r ? `Centre on '${c[l]}'.` : `'${c[l]}' matches '${c[r]}': "${s.slice(l, r + 1)}" is a palindrome.`, rows: [arr("s", c, { st: range(l, r, "ok") })], vars: { best: s.slice(bl, bl + bb) } }); l--; r++; } if (l >= 0 && r < n) { if (asked++ < 1) f[f.length - 1].ask = yn(`Next we compare '${c[l]}' and '${c[r]}'. Can we keep growing?`, false, "One mismatch blocks every larger palindrome with this centre."); f.push({ note: `'${c[l]}' and '${c[r]}' differ. This centre is finished.`, rows: [arr("s", c, { st: { ...range(l + 1, r - 1, "win"), [l]: "no", [r]: "no" } })], vars: { best: s.slice(bl, bl + bb) } }); } } return f;
  });
  add("freq", "Frequency map", { a: F.ints("Array", [4, 2, 4, 7, 2, 4]) }, ({ a }) => {
    const m = new Map(), f = [{ note: "One pass. For each value, look it up and add one.", rows: [arr("a", a)] }]; a.forEach((x, i) => { if (i === 2) f[f.length - 1].ask = yn(`Is ${x} already in the map?`, m.has(x), "The map remembers everything we've passed."); m.set(x, (m.get(x) || 0) + 1); const k = [...m.keys()].sort((p, q) => p - q); f.push({ note: `${x} has now appeared ${m.get(x)} ${m.get(x) === 1 ? "time" : "times"}.`, rows: [arr("a", a, { st: { [i]: "cur" } }), { k: "map", label: "count", pairs: k.map((y) => [y, m.get(y)]), hot: x }] }); }); return f;
  });
  add("twosum", "Two Sum with a map", { a: F.ints("Array", [2, 11, 7, 15]), t: F.int("Target", 9) }, ({ a, t }) => {
    const m = new Map(), f = [{ note: `For each number, ask: has its partner already walked past? Target is ${t}.`, rows: [arr("a", a)] }]; for (let i = 0; i < a.length; i++) { const w = t - a[i]; if (i === 1) f[f.length - 1].ask = nums(`We're at ${a[i]}. Which partner do we look for?`, w, [a[i], t, a[0]], "Target minus the current number."); const hit = m.has(w); if (hit) { f.push({ note: `${a[i]} needs ${w}, and it's in the map at index ${m.get(w)}. Done!`, rows: [arr("a", a, { st: { [i]: "ok", [m.get(w)]: "ok" } }), { k: "map", label: "seen", pairs: [...m], hot: w }] }); return f; } m.set(a[i], i); f.push({ note: `${a[i]} needs ${w}. Not seen yet, so remember ${a[i]} at index ${i}.`, rows: [arr("a", a, { st: { [i]: "cur" } }), { k: "map", label: "seen", pairs: [...m], hot: a[i] }] }); } f.push({ note: "No pair adds up.", rows: [arr("a", a)] }); return f;
  });
  // ---------- Numbers and bits ----------
  add("sieve", "Sieve of Eratosthenes", { n: F.int("Up to", 40, 10, 60) }, ({ n }) => {
    const W = 10, H = Math.ceil(n / W), st = { "0,0": "dim" }, g = Array.from({ length: H }, (_, i) => Array.from({ length: W }, (_, j) => (i * W + j + 1 <= n ? i * W + j + 1 : ""))), key = (x) => Math.floor((x - 1) / W) + "," + ((x - 1) % W), f = [{ note: "1 isn't prime. Everything else is a suspect until something divides it.", rows: [grid("", g, { st })] }], comp = {};
    for (let p = 2; p * p <= n; p++) { if (comp[p]) continue; st[key(p)] = "ok"; if (p === 3 || p === 5) f[f.length - 1].ask = nums(`${p} is prime. What's the first multiple of ${p} we still need to cross out?`, p * p, [2 * p, p * p + p, p * (p - 1)], `Smaller multiples of ${p} have a smaller factor, so they're already gone.`); const hit = []; for (let k = p * p; k <= n; k += p) { if (!comp[k]) hit.push(k); comp[k] = 1; st[key(k)] = "no"; } f.push({ note: `${p} is still standing, so it's prime. Cross out its multiples, starting at ${p * p}.`, rows: [grid("", g, { st })], vars: { "newly crossed": hit.length } }); for (let k = p * p; k <= n; k += p) st[key(k)] = "dim"; }
    for (let x = 2; x <= n; x++) if (!comp[x]) st[key(x)] = "ok"; f.push({ note: `The next prime squared is past ${n}, so whatever is left standing is prime.`, rows: [grid("", g, { st })] }); return f;
  });
  add("gcd", "Euclid's algorithm", { a: F.int("a", 48, 1, 9999), b: F.int("b", 18, 1, 9999) }, ({ a, b }) => {
    const f = [{ note: `Any number that divides both ${a} and ${b} also divides the remainder. So keep replacing.`, rows: [arr("", [a, b], { idx: false })] }]; let k = 0; while (b) { const r = a % b; if (k++ === 0) f[0].ask = nums(`What is ${a} mod ${b}?`, r, [Math.floor(a / b), b - r, r + b], "The remainder after dividing."); f.push({ note: `${a} mod ${b} is ${r}. The pair becomes ${b} and ${r}.`, rows: [arr("", [b, r], { idx: false, st: { 1: "cur" } })] }); [a, b] = [b, r]; } f.push({ note: `The remainder reached 0, so the gcd is ${a}.`, rows: [arr("", [a], { idx: false, st: { 0: "ok" } })] }); return f;
  });
  add("fastpow", "Fast power", { b: F.int("Base", 3, 2, 9), e: F.int("Exponent", 13, 1, 30) }, ({ b, e }) => {
    let res = 1n, base = BigInt(b), x = e, k = 0; const bits = [...e.toString(2)], f = [{ note: `${e} in binary is ${e.toString(2)}. Each 1 tells us which squared powers to multiply in.`, rows: [arr("exponent bits", bits, { idx: false })], vars: { result: 1, base: b } }]; while (x) { const on = x & 1; if (k === 1) f[f.length - 1].ask = yn(`The next bit is ${on}. Do we multiply it into the result?`, !!on, "Only 1 bits take part. The base squares either way."); if (on) res *= base; f.push({ note: on ? `This bit is 1: multiply the result by ${base}.` : `This bit is 0: leave the result alone.`, rows: [arr("exponent bits", bits, { idx: false, st: { [bits.length - 1 - k]: on ? "ok" : "cur" } })], vars: { result: String(res), "base now": String(base), "then squared": String(base * base) } }); base *= base; x >>= 1; k++; } f.push({ note: `${b} to the ${e} took ${k} rounds instead of ${e} multiplications.`, rows: [text(`${b}^${e} = ${res}`)] }); return f;
  });
  add("bits", "Bit operations", { a: F.int("a", 12, 0, 255), b: F.int("b", 10, 0, 255), op: F.pick("Operation", "AND", ["AND", "OR", "XOR"]) }, ({ a, b, op }) => {
    const w = Math.max(4, a.toString(2).length, b.toString(2).length), B = (x) => [...x.toString(2).padStart(w, "0")], g = { AND: (x, y) => x & y, OR: (x, y) => x | y, XOR: (x, y) => x ^ y }[op], c = g(a, b), rule = { AND: "1 only when both are 1", OR: "1 when at least one is 1", XOR: "1 when they differ" }[op], o = Array(w).fill(""), A = B(a), Q = B(b), f = [{ note: `${op}, column by column: ${rule}.`, rows: [arr(String(a), A, { idx: false }), arr(String(b), Q, { idx: false }), arr("result", o, { idx: false })] }]; for (let i = w - 1; i >= 0; i--) { const r = g(+A[i], +Q[i]); if (i === w - 2) f[f.length - 1].ask = { q: `${A[i]} ${op} ${Q[i]} is…`, opts: ["0", "1"], a: r, why: rule + "." }; o[i] = r; f.push({ note: `${A[i]} ${op} ${Q[i]} gives ${r}.`, rows: [arr(String(a), A, { idx: false, st: { [i]: "cur" } }), arr(String(b), Q, { idx: false, st: { [i]: "cur" } }), arr("result", o, { idx: false, st: { [i]: "ok" } })] }); } f[f.length - 1].note += ` Read as a number, the result is ${c}.`; return f;
  });
  add("dynarr", "How vector grows", { n: F.int("Pushes", 9, 1, 17) }, ({ n }) => {
    let cap = 1, a = [], copies = 0; const f = [{ note: "A vector keeps spare room. When the room runs out, it moves to a block twice as big.", rows: [arr("memory", [""])], vars: { size: 0, capacity: 1, copies: 0 } }]; for (let i = 1; i <= n; i++) { if (i === 5) f[f.length - 1].ask = yn(`Size ${a.length}, capacity ${cap}. Does the next push need a bigger block?`, a.length === cap, "It only moves when size has reached capacity."); if (a.length === cap) { copies += a.length; cap *= 2; f.push({ note: `Full. Get a block of ${cap} and copy ${a.length} ${a.length === 1 ? "value" : "values"} across.`, rows: [arr("memory", [...a, ...Array(cap - a.length).fill("")], { st: range(0, a.length - 1, "win") })], vars: { size: a.length, capacity: cap, copies } }); } a.push(i); f.push({ note: `push_back(${i}) lands in free space. Instant.`, rows: [arr("memory", [...a, ...Array(cap - a.length).fill("")], { st: { [i - 1]: "ok" } })], vars: { size: a.length, capacity: cap, copies } }); } f.push({ note: `${n} pushes cost only ${copies} copies in total. That's why push_back is O(1) on average.`, rows: [arr("memory", [...a, ...Array(cap - a.length).fill("")])], vars: { copies } }); return f;
  });
  add("modring", "Modulo is a clock", { m: F.int("m", 5, 2, 12), a: F.int("Start", 3, -50, 50), d: F.int("Add", 4, -50, 50) }, ({ m, a, d }) => {
    const M = (x) => ((x % m) + m) % m, s = M(a), t = M(a + d), c = Array.from({ length: m }, (_, i) => i); return [{ note: `With mod ${m}, numbers live on a clock with ${m} positions: 0 to ${m - 1}.`, rows: [{ k: "ring", m, st: {} }], ask: nums(`Where does ${a} land?`, s, [M(a + 1), M(a - 1), 0], "Wrap around until you're between 0 and m − 1.") }, { note: `${a} lands on ${s}.`, rows: [{ k: "ring", m, st: { [s]: "cur" } }], vars: { position: s }, ask: nums(`Now move ${d}. Where do we end up?`, t, [M(t + 1), M(t - 1), M(d)], `(${a} + ${d}) mod ${m}.`) }, { note: `We end on ${t}. Taking mod before or after the addition gives the same place.`, rows: [{ k: "ring", m, st: { [s]: "win", [t]: "ok" } }], vars: { position: t } }];
  });
  add("growth", "How fast does the work grow?", { n: F.int("n", 16, 1, 1000000) }, ({ n }) => {
    const L = Math.log2(Math.max(n, 2)), rows = [["O(1)", 1], ["O(log n)", Math.ceil(L)], ["O(n)", n], ["O(n log n)", Math.ceil(n * L)], ["O(n²)", n * n], ["O(2ⁿ)", Math.pow(2, n)]], f = []; const say = { "O(1)": "Constant: the same work for any n.", "O(log n)": "Logarithmic: double n and you add just one step.", "O(n)": "Linear: double n, double the work.", "O(n log n)": "What good sorting costs. Barely worse than linear.", "O(n²)": "Every pair. Double n, four times the work.", "O(2ⁿ)": "Every subset. Add one to n and the work doubles." };
    rows.forEach((r, i) => f.push({ note: say[r[0]], rows: [{ k: "race", n, items: rows.slice(0, i + 1), hot: i }] })); f[3].ask = nums("If n doubles, how many times more work is O(n²)?", 4, [2, 8, 16], "(2n)² is 4n²."); f[f.length - 1].note += " A computer does very roughly 100 million simple steps a second. Change n and see who survives."; return f;
  });
})(typeof window !== "undefined" ? window : globalThis);
