# Outline 4: the gap round (December 2026)

Found by comparing every heading on the path with the ICPC University curriculum (Courses I to III), USACO Guide (Gold, Platinum, Advanced),
cp-algorithms, the usual interview lists, and 2026 internship interview formats. Existing lessons are NOT edited by writers and must not be repeated:
link to them (`[x09](x09.md)`) and build on top.

## Core DSA (interview first, judge mostly LeetCode)
- **i20 · Balanced search trees: rotations and AVL** (needs i10). Why a BST degrades (i10 showed it), balance factor, the four cases, insert traced, delete in outline, height proof in plain words, red-black at intuition level and why `set` uses it, B-tree one-paragraph link to databases. Place: after i25.
- **i21 · Expression parsing and calculators** (needs i06, d12). Tokenising, infix to postfix, two-stack evaluation with precedence, unary minus, parentheses, recursive descent, nested decode-style strings. Place: after x04.
- **i22 · Heaps from the inside, heapsort and linear-time sorts** (needs i11, i18). Sift up/down in an array, build-heap in O(n) and why, heapsort in place, counting to radix sort, bucket sort, the n log n comparison limit in plain words, choosing a sort. Place: after i11.
- **i23 · Dynamic programming III: the interview patterns** (needs i16, x11). Circular/line choices, decoding strings, state-machine DP (stocks with cooldown/fee), segmentation, palindrome DP, partition/matching DP. A way to recognise each. Place: after x11.
- **i24 · Randomness and constant-time design** (needs i01, i19). Vector + map with swap-pop, Fisher-Yates and why the naive shuffle is biased, reservoir sampling, weighted pick with prefix sums, random pivot, mt19937. Place: after i19.
- **i25 · Trees III: building, serialising and comparing trees** (needs i09, i10). Traversals that determine a tree, build from two orders in O(n), serialise/deserialise, same/subtree/symmetric, iterative traversal, Morris in brief. Place: after x06.
- **x13 · Contest staples: permutations, medians and distances** (needs x07, i18). Permutation cycles and minimum swaps, inversions by merge sort and adjacent swaps, median minimises sum of absolute differences, Manhattan to Chebyshev, MEX, sum over pairs after sorting. Judge Codeforces/CSES. Place: after x07.

## C++ language
- **L14 · Threads, mutexes and safe sharing in C++** (needs L03, t04). thread, join, data race shown, mutex, lock_guard, deadlock and lock order, condition_variable, producer-consumer, atomic. Interview level; ICPC never needs it. Place: after L09.

## Internship track (few or no judge problems; 2 to 4 exercises with full model answers is fine)
- **t10 · AI-assisted interviews and modern online assessments** (needs t01, t06). When AI is banned (the default) and allowed, multi-stage repo tasks, what's scored, reading before prompting, small prompts, verifying output with a worked example of catching a wrong AI answer, honest use, multi-part OAs. Facts about companies are candidate reports and change: say so, date them. Place: after t09.
- **t11 · Aptitude, pseudocode and CS multiple-choice rounds** (needs t04, d16). Common in Indian campus and off-campus tests: percentages, ratio, time-work, speed, probability, permutations, series, logical puzzles, output prediction, complexity MCQs, negative marking strategy. Worked, with a practice set and answers. Place: after t08.
- **t12 · Working in a real codebase: files, tests, debugging and review** (needs L10, L11). Headers and sources, linking errors, CMake minimum, unit tests with plain assert then a framework, finding your way in unknown code, bug-squash method, small commits, pull requests and review comments. One small project traced. Place: after t07.
- **t13 · System design, a first look** (needs t04, t08). What happens on a request, latency numbers roughly, database index, cache, load balancer, replication vs sharding, queues, rate limiter, URL shortener worked step by step, estimation. First-year depth, says honestly that most intern loops skip it. Place: after t10.

## ICPC topics
- **p31 · Gaussian elimination and the XOR basis** (needs p13, i17). Solving systems (doubles, mod p), rank, free variables, determinant, parity systems with bitset, XOR basis insert/max/count/k-th. Place: after p13.
- **p32 · Min-cost flow and matching theory** (needs p20). MCMF with SPFA/potentials, assignment as flow, flow with lower bounds, König and minimum vertex cover, Hall's condition, minimum path cover in a DAG, project selection. Place: after p20.
- **p33 · Geometry II: circles, angles and closest pairs** (needs p14). Angular sort, closest pair, line-circle and circle-circle intersection, point in convex polygon O(log n), rotating calipers, half-plane intersection idea. p14 already has cross product, segment intersection, area, hull. Place: after p14.
- **p34 · Offline divide and conquer** (needs p22, x10). Parallel binary search, DSU rollback with a segment tree over time (offline connectivity), CDQ divide and conquer for 3D order. Place: after p22.
- **p35 · Treaps (optional)** (needs p22, i20). Split and merge, implicit treap, reversing and moving ranges, when a treap beats a segment tree. Place: after p34.
- **p36 · Counting II (optional)** (needs p02, p29). Lucas, Stirling numbers, partitions, inclusion-exclusion revisited, Burnside necklaces, counting spanning trees (Kirchhoff) and Cayley/Prüfer briefly. Place: after p31 and p29.
- **p37 · Graph techniques III: constraints, trees of components and rebuilding MSTs** (needs p12, x09, x10, p06). Difference constraints, 2-edge-connected components and bridge tree, block-cut tree, second-best MST, Kruskal reconstruction tree, virtual trees. Place: after p21.
- **p38 · DP techniques: broken profile, slope trick and the Aliens trick (optional)** (needs p07, p23). p07's P6 is Counting Tilings by column; here do cell-by-cell profile. Place: after p23.
- **p39 · Randomisation and bitset tricks** (needs p10, p17). Random XOR hashing for sets, random sampling proofs, avoiding hacks, `bitset` for reachability/knapsack/intersections with /64 arithmetic, simulated annealing briefly. Place: after p17.

Left out on purpose: link-cut trees, suffix automata, matroids, Minkowski sums (World Finals level, far beyond 1800 to 2000).
