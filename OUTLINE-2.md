# The Path: expansion outline (contest depth, ICPC topics, C++ language track)

The learner's goals are now: **rank well at ICPC regionals** (Codeforces ~1800–2000), pass internship interviews, and gain strong command of C++, both contest-grade and as a language. The original OUTLINE.md lists lessons c01–c05, d01–d13, i01–i17 and t01–t04, which already exist in lessons/. These new lessons build on them.

## Contest-depth lessons (x): each follows its interview lesson(s) on the same topic
Problems: Codeforces rated 1200–1900 plus CSES, ordered by difficulty. Assume the learner just did the paired i-lesson(s) (read that lesson file to see exactly what it covered). Don't re-teach the basics; go deeper.
- **x01 · Hashing and sorting, contest depth** (after i01): coordinate compression, sorting with custom keys and stability, the counting sort idea, anti-hash tests on Codeforces and a custom hash for unordered_map (splitmix64), map vs unordered_map under hacks, frequency tricks.
- **x02 · Two pointers and windows, contest depth** (after i02, i03): two pointers on two arrays, counting subarrays with a property (at most K → exactly K), windows with a multiset, prefix sums plus two pointers, the "number of subarrays with sum ≤ S" family.
- **x03 · Binary search, contest depth** (after i04, i05): binary search on doubles (fixed iterations, not epsilon), answer search with greedy checks, minimize the maximum / maximize the minimum, ternary search on unimodal functions, `partition_point`.
- **x04 · Monotonic structures, contest depth** (after i06): monotonic deque (sliding window maximum), next greater/smaller element for counting contributions (sum of subarray minimums), histogram variants, maximal rectangle in a binary matrix.
- **x05 · Search and brute force, contest depth** (after i08): pruning, bitmask brute force over subsets, meet in the middle, `next_permutation`, recognizing when n ≤ 20 means exponential is fine.
- **x06 · Trees, contest depth** (after i09, i10): rooted trees from edge lists, subtree sizes, depths, Euler tour / DFS order (a subtree is a contiguous range), LCA by binary lifting, distances via LCA, iterative DFS to avoid stack overflow.
- **x07 · Greedy and heaps, contest depth** (after i11, i14): exchange-argument proofs (one written out in full), scheduling with deadlines, the priority-queue "regret" greedy, sorting by a comparator derived from swapping neighbours, greedy with a multiset.
- **x08 · Graph traversal, contest depth** (after i12): BFS on implicit/state graphs, 0-1 BFS with a deque, bipartite check, finding and printing a cycle (directed and undirected), connected components, DFS tree intuition.
- **x09 · Shortest paths and MST** (after i13): Dijkstra done right (lazy deletion, long long, path reconstruction), Bellman-Ford and negative cycles, Floyd-Warshall, Kruskal with DSU, Prim, when each applies.
- **x10 · DSU, contest depth** (after i13): union by size plus path compression, component sizes, DSU over offline queries processed in reverse, DSU with parity / weighted DSU, counting components dynamically.
- **x11 · DP, contest depth** (after i15, i16): Codeforces-style state design, knapsack variants (bounded, counting ways mod p), LIS in O(n log n) with reconstruction, grid DP with obstacles, prefix-sum speed-ups for DP transitions.
- **x12 · Bits, contest depth** (after i17): XOR properties (prefix XOR, counting pairs by XOR), bitwise AND/OR over ranges, iterating submasks, a first bitmask DP (TSP-style), `__builtin` functions, 64-bit pitfalls (`1LL << k`).

## ICPC topic lessons (p): topics interviews rarely ask but regionals do
Problems: CSES first, then Codeforces 1400–2100. Each lesson teaches the standard technique, gives a clean reusable implementation suitable for a team notebook, and shows it on a contest problem.
- **p01 · Number theory I**: sieve of Eratosthenes, smallest-prime-factor sieve, factorization, number and sum of divisors, gcd/lcm properties, modular inverse via Fermat, binary exponentiation recap.
- **p02 · Combinatorics**: factorials and inverse factorials mod p, nCr in O(1), stars and bars, inclusion-exclusion, counting by complement, Catalan numbers (brief).
- **p03 · 2D prefix sums and sweep line**: 2D prefix sums, 2D difference arrays, event sorting and sweep line (max overlap, union length of segments), sweep with coordinate compression.
- **p04 · Fenwick tree**: what it stores and why `i & -i` works, point update/prefix query, range update/point query, counting inversions, k-th element with a Fenwick tree.
- **p05 · Segment tree**: build, point update, range query (sum/min/max), then lazy propagation for range add/assign, a generic template, when to use it vs Fenwick.
- **p06 · Sparse table and RMQ**: idempotent queries, O(1) range minimum, building in O(n log n), LCA via Euler tour + RMQ (mention).
- **p07 · Bitmask DP**: subsets as states, TSP/Hamiltonian path, assignment problems, SOS DP introduced simply.
- **p08 · Tree DP and rerooting**: DP on subtrees (independent set, matching, diameter), sums over all pairs, the rerooting technique with one worked example.
- **p09 · Digit DP and interval DP**: counting numbers ≤ N with a property (the tight flag), interval DP (merging stones, palindrome partitioning).
- **p10 · String hashing**: polynomial rolling hash, mod 2^61−1 or double hashing, substring comparison, distinct substrings, longest common substring with binary search plus hashing.
- **p11 · KMP, Z-function and tries**: prefix function and KMP, Z-function, period and border problems, trie for prefix counting and the max-XOR-pair problem.
- **p12 · Advanced graphs**: SCC (Kosaraju or Tarjan), the condensation DAG and DP on it, bridges and articulation points, topological DP (longest path in a DAG, counting paths).
- **p13 · Number theory II and matrices**: Euler's totient, the CRT idea, linear recurrences with matrix exponentiation, counting walks of length k.
- **p14 · Geometry basics**: points and vectors in long long, cross product orientation, segment intersection, polygon area (shoelace), point in polygon, convex hull (monotone chain), precision rules.
- **p15 · Game theory**: winning/losing positions, Nim and XOR, Sprague-Grundy values with mex, games on graphs.
- **p16 · Probability and expected value**: linearity of expectation, expected-value DP, probabilities mod p via inverses.
- **p17 · Sqrt decomposition and offline tricks**: block decomposition, Mo's algorithm, sorting queries offline, small-to-large merging.
- **p18 · Constructive and interactive problems**: approaching "construct any valid answer", building from small cases, parity and invariants, interactive I/O (flushing, query budgets), interactive binary search.
- **p19 · ICPC training system**: how rating actually grows (solve at rating +100 to +300, upsolve everything, virtual contests), a weekly schedule for an 8-hour day, team practice (3 people, 1 computer, 5 hours), problem-set triage in a team, building and testing a 25-page notebook, a stress-testing workflow, a milestone ladder to 1800–2000. Practice tasks in the P-shape: 4–6 concrete tasks (for example, a specific virtual contest routine or a CSES section to clear).

## C++ language track (L): about one lesson for every 3 core lessons
For someone comfortable with contest C++ basics who wants to master the language. Teach with small programs that show exactly what happens (print addresses, constructor/destructor traces). Problems are coding exercises with `judge: "none"` (each a precise task plus expected output) and "predict the output" questions, with LeetCode/CF where it fits. C++17, with C++20 notes.
- **L01 · Memory, pointers and references**: stack vs heap, addresses, pointers vs references, `nullptr`, pointer arithmetic on arrays, `new`/`delete` and why contests avoid them, dangling pointers.
- **L02 · const, scope and lifetime**: const correctness (`const T&`, const member functions), object lifetime, static locals, globals in contests, initialization rules (zero vs default).
- **L03 · Classes and RAII**: constructors/destructors traced, member initializer lists, RAII (`vector`, `unique_ptr`, `lock_guard` as examples), the rule of 0/3/5 in plain terms.
- **L04 · OOP in C++**: inheritance, virtual functions and vtables (intuition), abstract classes, `override`/`final`, polymorphism through pointers/references, object slicing, composition vs inheritance.
- **L05 · Operator overloading and comparators**: `operator<` for structs (sorting, set/map keys), `operator==`, `operator<<`, comparator objects vs lambdas, strict weak ordering bugs.
- **L06 · Templates**: function and class templates, type deduction, generic `chmin/chmax`, a template segment tree, `auto`/`decltype`, a light look at C++20 concepts.
- **L07 · STL internals**: how vector, deque, list, map/set (red-black tree), unordered_map (buckets) and priority_queue (heap) work inside; complexity and iterator invalidation consequences; choosing containers.
- **L08 · Iterators, algorithms and lambdas**: iterator categories, the core algorithms (`sort`, `stable_sort`, `nth_element`, `lower_bound`, `accumulate`, `iota`, `next_permutation`, `unique`+`erase`), lambdas with captures, `std::function` vs templates.
- **L09 · Move semantics and modern C++**: lvalues/rvalues in plain terms, `std::move`, emplace vs push, structured bindings, range-for with references, `optional`, `array`, `tuple`, C++20 ranges (brief).
- **L10 · Undefined behavior, debugging and C++ interview questions**: common UB in contests (overflow, out of bounds, uninitialized variables, iterator invalidation), `-fsanitize=address,undefined`, `-D_GLIBCXX_DEBUG`, gdb basics, assert, stress testing with a brute force plus generator script, then 20 common C++ interview questions with crisp model answers.
