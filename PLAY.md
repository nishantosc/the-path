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

# Round two: labs, pictures, traces, sorting

The first round mostly lets the learner watch and answer. This round lets them **do**. Evidence behind it: exercises where students act out
the algorithm themselves with instant feedback (TRAKLA2, OpenDSA); trying before being told (Sinha & Kapur 2021, g about 0.36); explaining why
(Bisra 2018, g about 0.55); mixing similar problem types (Brunmair & Richter 2019, g about 0.42). `play/d08.json` is the model to follow.

7. **lab**: `{ "at", "type": "lab", "lab": "bsearch", "input"?, "say"? }`. The learner makes every decision. Place it right after the matching viz, or
   after the explanation if there's no viz. Leave `input` out unless the lesson has its own example numbers that fit (all fields optional). Title and lead text are built in.
8. **explore**: `{ "at", "type": "explore", "scene": "road", "pos": "start", "first": true }`. A slider picture from everyday life. Best BEFORE the explanation
   (`pos: start`, `first: true` labels it "Try it first"), so the learner meets the idea before its name. Leave `first` out if it comes after.
9. **trace**: `{ "at", "type": "trace", "title", "say", "code", "pre", "post", "watch": {"3": ["i", "sum"]}, "ask": ["sum"], "why", "max"?, "skip"? }`.
   The learner predicts variable values in real code. `code` is what they see: 4 to 14 lines, at most 62 characters each, straight from the lesson when possible,
   starting inside a function (or a whole small function called from `post`). `pre` + `code` + `post` must be a complete C++ program. `watch` maps a line number of `code`
   to the variables shown just before that line runs (expressions like `a[i] > best` work and are asked as true/false; vectors, strings, maps, stacks are shown too).
   A probe is inserted before each watched line, so it must be the start of a statement inside braces, never a line such as `}`, `else`, or the body of a brace-less `if`/`for`.
   Never write `turns` yourself: `node tools/bake_traces.mjs the-path <id>` runs the program and fills them in. Read the printed list: aim for 5 to 12 questions, each needing a thought
   (not a loop counter going up by one), and at most 18 turns. Use small inputs. Show the input array among the watched variables if the learner needs it. Don't watch uninitialised variables.
   Java: add `"lang": "java"` and `"cpp"`: the same code in C++ with the same number of lines; it is what really runs.
10. **sort**: `{ "at", "type": "sort", "title", "say", "bins": [2-4 short names], "items": [[card, bin index, why]...], "why" }`. 6 to 9 cards, one at a time.
    Best use: telling similar things apart. "Which technique fits this problem?", "O(1), O(log n) or O(n)?", "stack or heap?", "does this compile?". Include at least two cards that
    look like one pile and belong to another. Each `why` gives the deciding clue. Cards must be unambiguous for someone who read the lesson.

Dose for this round: usually one lab (two if two fit really well), at most one picture, one trace, one sort. Two to four new items per lesson, never two new items in a row under one
heading if it can be avoided, and never delete or change existing items (unless you find a real mistake: fix it and report it). Skip a kind that doesn't fit.

## Labs
- `prefix` Build a prefix array, then use it: input {"a":[3,1,4,1,5,9],"l":2,"r":4}
- `diff` Update a whole range by touching two cells: input {"n":7,"ups":[[1,4,3],[3,6,2]]}
- `kadane` Kadane: carry on or start again?: input {"a":[-2,1,-3,4,-1,2,1,-5,4]}
- `carry` Best day to buy: input {"a":[7,1,5,3,6,4]}
- `contribution` How many subarrays contain me?: input {"a":[2,1,3]}
- `winfix` Slide the window: input {"a":[2,1,5,1,3,2],"k":3}
- `winvar` Grow or shrink?: input {"a":[2,1,3,2,1,1,4],"lim":6}
- `pairsum` Close in from both ends: input {"a":[1,3,4,6,8,11],"t":10}
- `water` Pour the rain: input {"a":[3,0,2,0,4,1,2]}
- `palin` Grow a palindrome: input {"s":"abacabd"}
- `missing` Send each number home: input {"a":[3,4,-1,1]}
- `bsearch` Binary search by hand: input {"a":[2,5,8,12,16,23,38,56],"x":23}
- `lower` First value that's big enough: input {"a":[1,3,3,5,7,9],"x":3}
- `bsanswer` Search for the answer itself: input {"a":[3,6,7,11],"h":8}
- `staircase` Walk the staircase: input {"g":[[1,4,7,11],[2,5,8,12],[3,6,9,16],[10,13,14,17]],"x":9}
- `guess` Find the number in as few questions as you can: input {"n":32,"x":21}
- `bubble` Bubble sort: input {"a":[5,2,4,1]}
- `selection` Selection sort: input {"a":[5,2,9,1,6]}
- `insertion` Insertion sort: input {"a":[5,2,9,1,6]}
- `merge` Merge two sorted halves: input {"a":[2,5,9],"b":[1,6,8]}
- `partition` Partition around the pivot: input {"a":[5,2,9,1,6]}
- `dutch` Three zones, one pass: input {"a":[2,0,1,2,1,0]}
- `intervals` Merge the meetings: input {"a":[[1,3],[2,6],[8,10],[9,12]]}
- `spiral` Walk the spiral: input {"n":3,"m":4}
- `rotate` Where does each cell land?: input {"n":3,"pts":[[0,0],[0,2],[2,1]]}
- `prefix2d` Four corners: input {"g":[[1,2,1,3],[2,1,2,1],[1,1,3,2]],"r1":1,"c1":1,"r2":2,"c2":2}
- `matmul` Multiply two matrices: input {"a":[[1,2],[3,1]],"b":[[2,0],[1,4]]}
- `bitset` Flip switches to make a number: input {"x":13,"w":5}
- `bitop` Be the bit operator: input {"a":12,"b":10,"op":"&"}
- `lowbit` Peel off the lowest bit: input {"x":44}
- `sieve` Cross out the multiples: input {"n":30}
- `gcd` Euclid's algorithm: input {"a":48,"b":18}
- `fastpow` Power by squaring: input {"b":3,"e":13,"m":100}
- `modring` Walk around the clock: input {"m":5,"q":[[3,4],[1,7],[2,-4]]}
- `pascal` Build Pascal's triangle: input {"n":5}
- `nim` Play Nim against me: input {"a":[1,3,5]}
- `rollhash` Roll the hash: input {"s":"314159","k":3}
- `polymul` Multiply two polynomials: input {"a":[1,2,3],"b":[2,1,1]}
- `brackets` Match the brackets: input {"s":"{[()]}("}
- `nge` Who is my next greater?: input {"a":[2,1,5,3,4,6]}
- `ringq` A queue that wraps around: input {"cap":4,"ops":[4,7,9,0,0,5,8]}
- `llrev` Reverse the list, one arrow at a time: input {"a":[1,2,3,4]}
- `llins` Insert without losing the rest: input {"a":[2,5,9],"x":7,"i":1}
- `cycle` Tortoise and hare: input {"n":6,"b":2}
- `hash` Put keys into buckets: input {"a":[12,7,22,5,17],"m":5}
- `twosum` Have I seen its partner?: input {"a":[2,11,7,15],"t":9}
- `callstack` Ride the call stack: input {"n":4}
- `subsets` Take it or leave it: input {"a":[1,2,3]}
- `queens` Place the queens yourself: input {"n":4}
- `bst` Find your way down a search tree: input {"a":[8,3,10,1,6,14,4],"x":4}
- `traverse` Visit the tree in order: input {"a":[4,2,6,1,3,5,7],"kind":"inorder"}
- `height` Trust the children: input {"a":[5,3,8,2,4,9,1]}
- `heappush` Push into a min-heap: input {"a":[2,5,4,9,7],"x":[1,6]}
- `heappop` Pop from a min-heap: input {"a":[1,3,2,7,5,4]}
- `trie` Grow a trie: input {"w":["car","cat","do","care"]}
- `treedp` Party planning on a tree: input {"v":[4,3,5,2,6,1,3]}
- `centroid` Find the balance point: input {"p":[0,0,1,1,2,2,5]}
- `lca` Climb to the meeting point: input {"p":[0,0,1,1,2,2,5],"u":6,"v":3}
- `bfs` Run BFS yourself: input {"n":6,"e":[[0,1],[0,2],[1,2],[1,3],[2,4],[3,4],[3,5],[4,5]],"s":0}
- `dfs` Run DFS yourself: input {"n":6,"e":[[0,1],[0,2],[1,2],[1,3],[2,4],[3,4],[3,5],[4,5]],"s":0}
- `flood` Spread through the grid: input {"g":["S..#",".#..","...."],"ask":5}
- `dijkstra` Run Dijkstra yourself: input {"n":5,"e":[[0,1,4],[0,2,1],[1,2,2],[1,3,5],[2,3,8],[3,4,3]]}
- `topo` Pick a course order: input {"n":6,"e":[[0,1],[0,2],[1,3],[2,4],[3,5],[4,5]]}
- `dsu` Union by the boss: input {"n":6,"e":[[0,1],[2,3],[1,3],[4,5],[0,2]]}
- `kruskal` Build the cheapest network: input {"n":5,"e":[[0,1,4],[0,2,1],[1,2,2],[1,3,5],[2,3,8],[3,4,3]]}
- `bridges` Find the weak links: input {"n":7,"e":[[0,1],[0,2],[1,3],[2,3],[3,4],[4,6],[3,5]]}
- `bipartite` Two teams, no friends together: input {"n":6,"e":[[0,1],[0,2],[1,3],[2,4],[3,5],[4,5]]}
- `euler` Draw it without lifting the pen: input {"n":5,"e":[[0,1],[0,2],[1,3],[2,3],[3,4]]}
- `maxflow` Push water through the pipes: input {"c":[[0,1,5],[1,3,3],[0,2,4],[2,3,6],[1,2,2]]}
- `jump` Jump tables: input {"f":[2,0,3,4,2,1]}
- `climb` Climb the stairs: input {"n":6}
- `coin` Fewest coins: input {"c":[1,3,4],"t":6}
- `knap` Pack the bag: input {"w":[1,3,4],"v":[15,20,30],"W":6}
- `paths` Count the ways through: input {"g":["....",".#..","...."]}
- `lcs` Longest common subsequence: input {"s":"abcd","t":"acd"}
- `edit` Edit distance: input {"s":"cat","t":"cut"}
- `lis` Longest increasing subsequence: input {"a":[3,1,4,2,5]}
- `intervaldp` Cut the stick: input {"L":10,"c":[2,4,7]}
- `mask` Read the mask: input {"n":4,"q":[5,10,7]}
- `cht` Which line is lowest?: input {"l":[[3,1],[1,5],[0,9]],"x":[1,3,6]}
- `fenwick` Hop through a Fenwick tree: input {"a":[3,2,5,1,4,2,6,1],"i":7,"u":3}
- `segtree` Ask a segment tree: input {"a":[2,1,5,3,4,6,1,2],"l":1,"r":5}
- `sparse` Two blocks that overlap: input {"a":[5,2,4,7,1,3,6,8],"l":1,"r":5}
- `sqrtd` Whole blocks and loose ends: input {"a":[2,1,5,3,4,6,1,2,7],"l":1,"r":7}
- `kmp` Build the failure table: input {"s":"ababaca"}
- `zfunc` How far does it match the start?: input {"s":"aabaaab"}
- `suffix` Sort the suffixes: input {"s":"banana"}
- `hull` Stretch a rubber band: input {"p":[[10,40],[30,42],[35,25],[62,34],[88,40],[80,12],[45,6],[15,14]]}
- `pointers` Who changes?: input {"q":[0,1,2,3],"a":5,"b":9}
- `vecgrow` Watch a vector move house: input {"n":6}

## Pictures
- `road` Milestones on a road: Eight stretches of road, and a sign at each town showing the distance from the start. Move the two towns.
- `halving` Cut it in half again: A shelf of books, and one book you want. Each look halves what's left.
- `growth` The race of the algorithms: Every curve starts small. Drag n to the right and see who explodes.
- `train` Look through the train window: Ten seats with bags. The window shows a few at a time and slides along.
- `stairs` Why 1 + 2 + … + n is n(n+1)/2: The staircase is the sum. Its twin is upside down on top.
- `chains` Coats on hooks: Every coat goes on hook (number mod hooks). Too few hooks and they pile up.
- `birthday` The birthday surprise: How many people until two share a birthday? Fewer than you think.
- `tank` The biggest tank: Pick two walls. The water between them is limited by the lower one.
- `branching` How big is the tree of choices?: Every call makes b more calls, d levels deep.
- `address` Why a[i] is instant: Array boxes sit side by side in memory, 4 bytes each.
- `flat` A grid is one long row: Memory has no rows and columns. A 4 × 6 grid is stored line after line.
- `signed` Where big numbers turn negative: Eight bits, read as a signed number. Watch what happens after 127.
- `balance` Same keys, two shapes: Insert sorted keys into a plain search tree and you get a chain.
- `dice` The average settles down: Throw a die again and again and watch the running average.
- `turn` Left or right?: Walk from A to B, then on to C. One small formula tells you which way you turned.
- `koko` Too slow, too slow, fast enough: Four piles of bananas: 3, 6, 7 and 11. You have 8 hours. How fast must you eat?
- `envelope` The lowest line wins: Four price plans: a start fee plus a price per unit. Which is cheapest?
- `amort` Rare big bills: Each push costs 1, but a full vector has to move everything first.
- `roots` Points that go round and round: FFT evaluates a polynomial at evenly spaced points on a circle. Raising to a power just means turning.
- `sweep` Slide a line through the day: Each bar is a meeting. How many rooms do you need right now?
- `ripple` A ripple through a maze: BFS spreads like water, one step per tick.
- `memo` Ask once, remember forever: The same Fibonacci function, with and without a notebook.
- `blocks` How big should a block be?: 100 numbers cut into blocks. A query costs one step per block plus the loose ends.
- `divisors` Divisors come in pairs: 36 tiles in a rectangle. Each side length that works brings a partner.
