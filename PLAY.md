# Writing practice for immersive mode

Immersive mode shows a lesson one step at a time. It builds the reading steps by itself from `lessons/<id>.md`.
Your file, `play/<id>.json`, adds the things the learner *does* between them. Never edit the lesson.

The learner: a first-year CS student, comfortable with basic C++ (loops, functions, vectors), new to most DSA. Aims: uni DSA
exam, internship interviews, ICPC. They learn best by trying, seeing and short bursts. They write real programs in their own
IDE, so nothing here should feel like an online judge.

## What the research says, and what that means here
- What learners *do* with a visual matters more than what it shows. So give visuals a purpose: say what to watch for.
- Pulling an answer from memory beats rereading. Ask right after an idea, and ask about the idea, not trivia.
- Guessing before seeing makes the explanation stick. A good predict question is answerable by thinking, and its wrong
  options are mistakes people really make.
- Ordering given lines teaches the shape of code faster than writing it from nothing.
- Syntax drills are worth 20 to 40 seconds, no more. Only for syntax worth having in the fingers.

## Format
`{ "items": [ ... ] }`, items in lesson order. Every item has `at`: the exact text of an `##`, `###` or `####` heading in the
lesson (not a problem heading, not inside `<details>`). The item appears at the end of that heading's section
(`"pos": "start"` puts it before). Text fields allow inline Markdown (`code`, **bold**).

1. **viz**: `{ "at", "type": "viz", "algo", "input": {...}, "title"?, "say" }`. `say` is one or two sentences: what to watch for.
   `input` is optional; use it to match the lesson's own example numbers. Fields come from the visual (list below).
2. **viz, hand-made**: `"algo": "custom", "title", "say", "frames": [ { "note", "rows": [...], "vars"?: {}, "ask"?: {"q","opts","a","why"} } ]`.
   For ideas with no ready-made visual (pointers, references, object lifetime, inheritance, processes, 2-SAT...). 4 to 10 frames.
   `note` is one or two spoken sentences. `ask` is answered before moving on. Rows:
   - `{"k":"arr","label","cells":[..],"st":{"0":"cur"},"ptr":{"2":"i"},"idx":true}` (always include `st` and `ptr`, may be `{}`)
   - `{"k":"bars",...same}` numbers as bar heights
   - `{"k":"grid","label","cells":[[..],[..]],"st":{"0,1":"ok"}}` (optional `"rows"`, `"cols"`: arrays of header labels, or true)
   - `{"k":"mem","label","boxes":[{"label":"p","value":"0x10","to":"x","st":"cur"}]}` variables in memory; `to` draws "→ x"
   - `{"k":"stack","label","cells":[bottom..top],"st":{}}` · `{"k":"map","label","pairs":[[key,value]],"hot":key}` · `{"k":"text","t"}`
   - `{"k":"graph","h":56,"nodes":[{"id","label","x":0-100,"y":5-h,"st"?,"sub"?}],"edges":[{"a","b","w"?,"dir"?:true,"st"?}]}`
   States: `cur` (now), `win` (in play), `ok`, `no`, `dim`.
3. **predict**: `{ "q", "code"?, "opts":[2-4], "a": index, "why" }`. If it asks what C++ code prints, `code` must be a complete
   program and you must add `"run": {}` (or `{"stdin":"..."}`); the checker compiles and runs it. Vary the position of the right answer.
4. **type**: `{ "title", "prompt", "code", "hint"?, "why"?, "pre", "post" }`. Gaps in `code`: `[[n + 1]]`, or `[[a||also right]]` listing every
   natural variant (whitespace is ignored already). 1 to 3 gaps, each something worth typing, at most about 35 characters, in at most 8 lines of code.
   `pre` + `code` + `post` must compile as C++; `pre`/`post` are never shown. `prompt` says what the code should do, so a gap is never a riddle.
5. **order**: `{ "title", "prompt", "lines":[4-10 in the right order, indented], "extra"?:[1-2 tempting wrong lines], "hint"?, "why"?, "pre", "post" }`.
   Only one order may be right, so avoid independent neighbours (put two declarations on one line instead). Must compile.
6. **recall**: `{ "q", "answer" }`. Learner types from memory, then compares. For "why" and "when", two or three sentences.
Java: add `"lang": "java"` to code items. There's no Java compiler here, so take Java code from the lesson and keep it simple.

## Dose
5 to 9 items per lesson, spread out: at most two under one heading, none under Why this matters, Java corner (unless it's a Java lesson),
Go deeper or Where this leads. Usually 1 to 3 viz, 2 to 3 predict, 1 to 2 type or order, 0 to 1 recall. Skip a kind when it doesn't fit;
a career or strategy lesson may have only predict (realistic situations) and recall. The app already adds recall of "Remember" boxes and
four flashcards, so don't repeat those. Every item must teach something the learner would otherwise get wrong or forget.

## Voice
Warm, plain, direct; short sentences; "you" and "we". No em dashes, no hype, no exam-paper tone. `why` explains the reason, never just restates
the answer, and helps the person who picked wrong. Notes and `say` are read aloud, so write them to be heard.

## Check
From `C:/Users/black/Downloads/cppdsajava`: `node tools/check_play.mjs the-path <id> <id>`. It must print ALL OK. Then reread each item once as the
learner: is it correct, answerable from what they've read so far, and worth their time? Work out every answer yourself; the checker can't check reasoning.

## Ready-made visuals and their input fields
- `prefix` Prefix sums: a (ints, default [3,1,4,1,5,9], max 12); l (int, default 1, 0 to 11); r (int, default 4, 0 to 11)
- `diff` Difference array: many range updates: n (int, default 7, 3 to 12); ups (ints, default [1,3,5,2,5,2], max 12)
- `contribution` Contribution of one element: a (ints, default [2,1,3], max 7)
- `carry` Carry forward: best day to buy: a (ints, default [7,1,5,3,6,4], max 12)
- `climbs` Add every rise: a (ints, default [7,1,5,3,6,4], max 12)
- `kadane` Kadane: extend or restart: a (ints, default [-2,1,-3,4,-1,2,1,-5,4], max 12)
- `winfix` Fixed window: slide, don't recount: a (ints, default [2,1,5,1,3,2], max 12); k (int, default 3, 1 to 8)
- `winvar` Growing and shrinking window: a (ints, default [2,1,3,2,1,1,4], max 12); lim (int, default 6, 1 to 99)
- `uniq` Longest stretch without repeats: s (str, default "abcabcbb", max 12)
- `pairsum` Two pointers on a sorted array: a (ints, default [1,3,4,6,8,11], max 12); t (int, default 10, -999 to 999)
- `water` Trapping rain water: a (ints, default [0,1,0,2,1,0,1,3,2,1,2,1], max 12)
- `dutch` Three-way partition (0, 1, 2): a (ints, default [2,0,1,2,1,0], max 10)
- `missing` First missing positive: a (ints, default [3,4,-1,1], max 9)
- `bsearch` Binary search: a (ints, default [2,5,8,12,16,23,38,56], max 14); x (int, default 23, -999 to 999)
- `lower` First position ≥ x (lower_bound): a (ints, default [1,3,3,5,7,9], max 12); x (int, default 3, -999 to 999)
- `bsanswer` Binary search on the answer: a (ints, default [3,6,7,11], max 8); h (int, default 8, 1 to 60)
- `bubble` Bubble sort: a (ints, default [5,2,9,1,6], max 9)
- `selection` Selection sort: a (ints, default [5,2,9,1,6], max 9)
- `insertion` Insertion sort: a (ints, default [5,2,9,1,6], max 9)
- `quick` Quicksort: partition around a pivot: a (ints, default [5,2,9,1,6], max 9)
- `merge` Merge sort: a (ints, default [5,2,9,1,6,3,8,4], max 8)
- `counting` Counting sort: a (ints, default [3,1,3,0,2,1], max 12)
- `spiral` Spiral order: n (int, default 3, 1 to 6); m (int, default 4, 1 to 6)
- `rotate` Rotate 90°: transpose, then flip rows: n (int, default 3, 2 to 5)
- `prefix2d` 2D prefix sums: r1 (int, default 1, 0 to 3); c1 (int, default 1, 0 to 3); r2 (int, default 2, 0 to 3); c2 (int, default 3, 0 to 3)
- `submatrix` How many submatrices contain a cell?: n (int, default 3, 1 to 5); m (int, default 4, 1 to 6); i (int, default 1, 0 to 4); j (int, default 1, 0 to 5)
- `staircase` Staircase search in a sorted matrix: x (int, default 9, -999 to 999)
- `intervals` Merge overlapping intervals: a (ints, default [1,3,8,10,2,6,15,18,9,12], max 12)
- `palin` Palindromes: expand around a centre: s (str, default "babad", max 11)
- `freq` Frequency map: a (ints, default [4,2,4,7,2,4], max 12)
- `twosum` Two Sum with a map: a (ints, default [2,11,7,15], max 12); t (int, default 9, -999 to 999)
- `sieve` Sieve of Eratosthenes: n (int, default 40, 10 to 60)
- `gcd` Euclid's algorithm: a (int, default 48, 1 to 9999); b (int, default 18, 1 to 9999)
- `fastpow` Fast power: b (int, default 3, 2 to 9); e (int, default 13, 1 to 30)
- `bits` Bit operations: a (int, default 12, 0 to 255); b (int, default 10, 0 to 255); op (AND|OR|XOR, default "AND")
- `dynarr` How vector grows: n (int, default 9, 1 to 17)
- `modring` Modulo is a clock: m (int, default 5, 2 to 12); a (int, default 3, -50 to 50); d (int, default 4, -50 to 50)
- `growth` How fast does the work grow?: n (int, default 16, 1 to 1000000)
- `brackets` Matching brackets with a stack: s (str, default "{[()]}(", max 12)
- `nge` Next greater element: a (ints, default [2,1,5,3,4,6], max 12)
- `queue` Queue in a circular array: ops (ints, default [4,7,9,0,0,5,8], max 12); cap (int, default 4, 2 to 8)
- `llrev` Reverse a linked list: a (ints, default [1,2,3,4], max 7)
- `cycle` Slow and fast pointers: n (int, default 7, 3 to 9); back (int, default 2, 0 to 8)
- `hash` Hash table with chaining: a (ints, default [12,7,22,5,17,9], max 10); m (int, default 5, 2 to 9)
- `callstack` What the call stack does: n (int, default 4, 1 to 7)
- `fibtree` Fibonacci's recursion tree: n (int, default 5, 2 to 5); memo (off|on, default "off")
- `subsets` Backtracking: take it or leave it: a (ints, default [1,2,3], max 3)
- `queens` N-Queens with pruning: n (int, default 4, 4 to 5)
- `bst` Search in a binary search tree: a (ints, default [8,3,10,1,6,14,4], max 12); x (int, default 4, -999 to 999)
- `traverse` Tree traversals: a (ints, default [4,2,6,1,3,5,7], max 10); kind (preorder|inorder|postorder|level, default "inorder")
- `depth` Tree height: trust the children: a (ints, default [5,3,8,2,4,9,1], max 10)
- `heap` Heap: push and pop: a (ints, default [5,3,8,1,4], max 9)
- `trie` Trie: words that share a path: s (str, default "car cat do dog", max 26)
- `bfs` BFS and DFS on a graph: e (ints, default [0,1,0,2,1,3,2,4,3,5,4,5], max 24); kind (BFS|DFS, default "BFS")
- `flood` BFS on a grid: r (int, default 0, 0 to 3); c (int, default 0, 0 to 4)
- `dijkstra` Dijkstra's shortest paths: e (ints, default [0,1,4,0,2,1,2,1,2,1,3,5,2,3,8,3,4,3], max 30)
- `topo` Topological sort (Kahn): e (ints, default [0,2,1,2,2,3,1,4,4,3], max 24)
- `dsu` Disjoint sets: union and find: n (int, default 7, 2 to 9); e (ints, default [0,1,2,3,1,3,4,5,0,2], max 18)
- `kruskal` Kruskal's minimum spanning tree: e (ints, default [0,1,4,0,2,1,1,2,2,1,3,5,2,3,8,3,4,3], max 30)
- `climb` Climbing stairs: n (int, default 6, 2 to 12)
- `coin` Fewest coins: c (ints, default [1,3,4], max 5); t (int, default 6, 1 to 14)
- `knap` 0/1 knapsack: w (ints, default [1,3,4], max 4); v (ints, default [15,20,30], max 4); W (int, default 6, 1 to 8)
- `lcs` Longest common subsequence: s (str, default "abcde", max 7); t (str, default "ace", max 7)
- `edit` Edit distance: s (str, default "cat", max 7); t (str, default "cut", max 7)
- `lis` Longest increasing subsequence: a (ints, default [3,1,4,2,5], max 9)
- `paths` Counting grid paths: n (int, default 3, 2 to 5); m (int, default 4, 2 to 6)
- `segtree` Segment tree query: a (ints, default [2,1,5,3,4,6,1,2], max 8); l (int, default 1, 0 to 7); r (int, default 5, 0 to 7)
- `fenwick` Fenwick tree: jump by the lowest bit: a (ints, default [3,2,5,1,4,2,6,1], max 8); i (int, default 7, 1 to 8)
- `sparse` Sparse table: two overlapping blocks: a (ints, default [5,2,4,7,1,3,6,8], max 10); l (int, default 1, 0 to 9); r (int, default 5, 0 to 9)
- `kmp` KMP failure function: s (str, default "ababaca", max 11)
- `nim` Nim: xor decides: a (ints, default [3,4,5], max 5)
