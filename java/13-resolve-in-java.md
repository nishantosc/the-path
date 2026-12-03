# Re-solve the syllabus in Java

> **Time:** ~3 days (days 15–17) · **Needs:** j01–j12 · **You'll be able to:** solve every uni-syllabus problem in Java, from memory, under exam conditions.

## Why this matters
You learned every algorithm in C++. Your exam is in Java. This list is the bridge: the key core problems from the uni-syllabus lessons, to redo **in Java, without looking at your C++ code**. You already know the ideas, so this trains the syntax and the Java traps (`long` for sums, `==` vs `.equals`, `ArrayList<Integer>` boxing, `StringBuilder`, `%` with negatives).

## How to do it
1. Open the original lesson only if you've forgotten the problem statement. Don't open your old solution.
2. Write a full Java program with `class Main` and `Scanner`, the way the exam wants it.
3. Test it on the sample, then on one edge case you invent (n = 1, negatives, large values).
4. Mark it here. Anything marked "with hints" or "read solution" goes into your re-solve queue.
5. Keep [Java ↔ C++ cheat sheet](12-java-vs-cpp-cheatsheet.md) open for the first day, then try without it.

Aim for about 13 problems a day. On day 18, do a timed exam simulation: 5 problems from this list that you marked shakiest, 90 minutes, no notes.

## Where Java bites in this list
The algorithm is the same as in C++. These are the spots where a direct translation goes wrong in Java:

| Problem | Java trap |
|---|---|
| P1 | N ≤ 10¹²: read with `nextLong()`, and the loop variable must be `long` too (`for (long i = 1; i * i <= n; i++)`); with `int i`, `i * i` overflows. |
| P5, P16 | Counting in a `HashMap<Integer, Integer>`: use `getOrDefault`, and compare values with `.equals` (or unbox), never `==`. |
| P10, P32 | 2·10⁵ or 10⁵ queries: use `BufferedReader` + `StringTokenizer` and one `StringBuilder` for output (lesson 10). Prefix arrays are `long[]`. |
| P11, P13, P15 | Sums and counts go past 2·10⁹: `long`. |
| P16 | n·(n−1)/2 and f·(f−1)/2 overflow `int` for n = 10⁵: write `(long) n * (n - 1) / 2`. |
| P17 | `(i + 1) * (n - i)` can reach 2.5·10⁹, past `int`: `(long) (i + 1) * (n - i) * a[i]`. |
| P18 | Return a `double`: divide `(double) best / k`, not `best / k`. |
| P21 | Negative inputs: `((x % m) + m) % m`, because Java's `%` keeps the sign. |
| P28, P29 | `line.trim().split("\\s+")`; join with a `StringBuilder`, not `+=`. |
| P30, P31 | `int[26]` counts with `c - 'a'`; `Character.isLetterOrDigit` and `Character.toLowerCase` replace `isalnum` / `tolower`. |
| P33 | `s.substring(l, r + 1)`: the end index is exclusive (C++ `substr` takes a length). |
| P36 | The sequence passes 2³¹ for some starting n ≤ 10⁶: use `long n`. Build the output in a `StringBuilder`. |
| P39 | n can be −2³¹ and `-n` overflows `int`: copy to `long N = n;` before negating. |

## Problems

### P1 · Count of factors · core
**From:** [d01 · Counting work: Big O](../lessons/d01.md) · **Judge:** none (statement in the original lesson)

### P2 · Is it prime? · core
**From:** [d01 · Counting work: Big O](../lessons/d01.md) · **Judge:** none (statement in the original lesson)

### P3 · Loop detective · core
**From:** [d01 · Counting work: Big O](../lessons/d01.md) · **Judge:** none (statement in the original lesson)

### P4 · Read the constraints · core
**From:** [d02 · Constraints, TLE and memory](../lessons/d02.md) · **Judge:** none (statement in the original lesson)

### P5 · Majority Element · core
**From:** [d02 · Constraints, TLE and memory](../lessons/d02.md) · **Judge:** [LeetCode](https://leetcode.com/problems/majority-element/)

### P6 · Majority or not · core
**From:** [d02 · Constraints, TLE and memory](../lessons/d02.md) · **Judge:** none (statement in the original lesson)

### P7 · Boundary traversal · core
**From:** [d03 · Dynamic arrays and 2D traversals](../lessons/d03.md) · **Judge:** none (statement in the original lesson)

### P8 · Spiral Matrix · core
**From:** [d03 · Dynamic arrays and 2D traversals](../lessons/d03.md) · **Judge:** [LeetCode](https://leetcode.com/problems/spiral-matrix/)

### P9 · All diagonals of a rectangular matrix · core
**From:** [d03 · Dynamic arrays and 2D traversals](../lessons/d03.md) · **Judge:** none (statement in the original lesson)

### P10 · Static Range Sum Queries · core
**From:** [d04 · Prefix sums](../lessons/d04.md) · **Judge:** [CSES](https://cses.fi/problemset/task/1646)

### P11 · Sum of even-indexed elements in a range · core
**From:** [d04 · Prefix sums](../lessons/d04.md) · **Judge:** none (statement in the original lesson)

### P12 · Find Pivot Index · core
**From:** [d04 · Prefix sums](../lessons/d04.md) · **Judge:** [LeetCode](https://leetcode.com/problems/find-pivot-index/)

### P13 · Count AG pairs · core
**From:** [d05 · Subarrays and carry forward](../lessons/d05.md) · **Judge:** none (statement in the original lesson)

### P14 · Print all subarrays · core
**From:** [d05 · Subarrays and carry forward](../lessons/d05.md) · **Judge:** none (statement in the original lesson)

### P15 · Count subarrays with sum K · core
**From:** [d05 · Subarrays and carry forward](../lessons/d05.md) · **Judge:** none (statement in the original lesson)

### P16 · Count equal pairs · core
**From:** [d06 · Contribution technique and sliding window](../lessons/d06.md) · **Judge:** none (statement in the original lesson)

### P17 · Sum of all subarray sums · core
**From:** [d06 · Contribution technique and sliding window](../lessons/d06.md) · **Judge:** none (statement in the original lesson)

### P18 · Maximum Average Subarray I · core
**From:** [d06 · Contribution technique and sliding window](../lessons/d06.md) · **Judge:** [LeetCode](https://leetcode.com/problems/maximum-average-subarray-i/)

### P19 · Powers by hand · core
**From:** [d07 · Modular arithmetic](../lessons/d07.md) · **Judge:** none (statement in the original lesson)

### P20 · A, B and modulo · core
**From:** [d07 · Modular arithmetic](../lessons/d07.md) · **Judge:** none (statement in the original lesson)

### P21 · Pair sum divisible by M · core
**From:** [d07 · Modular arithmetic](../lessons/d07.md) · **Judge:** none (statement in the original lesson)

### P22 · First missing positive (positives only) · core
**From:** [d08 · Classic array problems I: first missing positive and Kadane](../lessons/d08.md) · **Judge:** none (statement in the original lesson)

### P23 · First Missing Positive · core
**From:** [d08 · Classic array problems I: first missing positive and Kadane](../lessons/d08.md) · **Judge:** [LeetCode](https://leetcode.com/problems/first-missing-positive/)

### P24 · Maximum Subarray · core
**From:** [d08 · Classic array problems I: first missing positive and Kadane](../lessons/d08.md) · **Judge:** [LeetCode](https://leetcode.com/problems/maximum-subarray/)

### P25 · Best Time to Buy and Sell Stock · core
**From:** [d09 · Classic array problems II: stocks, rain water, matrices, intervals](../lessons/d09.md) · **Judge:** [LeetCode](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/)

### P26 · Best Time to Buy and Sell Stock II · core
**From:** [d09 · Classic array problems II: stocks, rain water, matrices, intervals](../lessons/d09.md) · **Judge:** [LeetCode](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/)

### P27 · Trapping Rain Water · core
**From:** [d09 · Classic array problems II: stocks, rain water, matrices, intervals](../lessons/d09.md) · **Judge:** [LeetCode](https://leetcode.com/problems/trapping-rain-water/)

### P28 · Longest word · core
**From:** [d10 · Strings in C++](../lessons/d10.md) · **Judge:** none (statement in the original lesson)

### P29 · Reverse Words in a String · core
**From:** [d10 · Strings in C++](../lessons/d10.md) · **Judge:** [LeetCode](https://leetcode.com/problems/reverse-words-in-a-string/)

### P30 · Permutation in String · core
**From:** [d10 · Strings in C++](../lessons/d10.md) · **Judge:** [LeetCode](https://leetcode.com/problems/permutation-in-string/)

### P31 · Valid Palindrome · core
**From:** [d11 · Palindromes and runs](../lessons/d11.md) · **Judge:** [LeetCode](https://leetcode.com/problems/valid-palindrome/)

### P32 · Palindrome queries · core
**From:** [d11 · Palindromes and runs](../lessons/d11.md) · **Judge:** none (statement in the original lesson)

### P33 · Longest Palindromic Substring · core
**From:** [d11 · Palindromes and runs](../lessons/d11.md) · **Judge:** [LeetCode](https://leetcode.com/problems/longest-palindromic-substring/)

### P34 · Print 1 to N and N to 1 · core
**From:** [d12 · Recursion I: thinking recursively](../lessons/d12.md) · **Judge:** none (statement in the original lesson)

### P35 · Sum of digits · core
**From:** [d12 · Recursion I: thinking recursively](../lessons/d12.md) · **Judge:** none (statement in the original lesson)

### P36 · Weird Algorithm · core
**From:** [d12 · Recursion I: thinking recursively](../lessons/d12.md) · **Judge:** [CSES](https://cses.fi/problemset/task/1068)

### P37 · Count and indices of K · core
**From:** [d13 · Recursion II: power and patterns](../lessons/d13.md) · **Judge:** none (statement in the original lesson)

### P38 · Palindrome using recursion · core
**From:** [d13 · Recursion II: power and patterns](../lessons/d13.md) · **Judge:** none (statement in the original lesson)

### P39 · Pow(x, n) · core
**From:** [d13 · Recursion II: power and patterns](../lessons/d13.md) · **Judge:** [LeetCode](https://leetcode.com/problems/powx-n/)

## Check yourself
1. Your Java prefix-sum solution prints a negative number for big inputs. What's the first thing to check?
<details><summary>Answer</summary>

The prefix array (and running sums) must be `long`, not `int`. Also check `1L *` on any product.
</details>

2. `if (s == "yes")` never fires even when the input is yes. Why?
<details><summary>Answer</summary>

`==` compares references for strings. Use `s.equals("yes")`.
</details>
