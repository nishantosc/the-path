# Re-solve the syllabus in Java

> **Time:** ~3 days (days 15–17) · **Needs:** j01–j12 · **You'll be able to:** solve every uni-syllabus problem in Java, from memory, under exam conditions.

## Why this matters
You learned every algorithm in Phases 2 and 3 in C++: prefix sums, carry forward, Kadane, sliding windows, recursion. Your exam is in Java. Here's the uncomfortable truth about that gap: knowing an algorithm in one language does **not** mean you can write it in another under time pressure. In the exam hall, the idea will come to you instantly, and then you'll lose ten minutes to `nums.length` vs `nums.size()`, a `HashMap` that returns `null`, or a sum that quietly turned negative.

This lesson is the bridge. It's a list of the core problems from d01–d13 to redo **in Java, without looking at your C++ code**. The algorithms aren't the point anymore; you already own them. The point is to make the *Java* automatic: the skeleton, the reader, the types, the containers, the traps. After three days of this, writing a Java solution should feel like writing a C++ one with a different accent.

## How to do it
1. **Open the original lesson only if you've forgotten the statement.** Don't open your old solution. Re-deriving the idea from the statement is part of the practice, and copying C++ line by line trains the wrong skill (more on that below).
2. **Write a complete Java program** with `public class Main`, the imports, and input reading, the way the exam wants it. For LeetCode problems, write the `class Solution` method that LeetCode asks for; you don't need `main` there.
3. **Test it on the sample, then on one edge case you invent:** n = 1, all negatives, the largest values in the constraints. The largest values are the important one in Java, because that's where `int` overflow lives.
4. **Mark it honestly** in the tracker. Anything you solved "with hints" or after reading a solution goes into your re-solve queue for the next day.
5. **Keep the [Java ↔ C++ cheat sheet](12-java-vs-cpp-cheatsheet.md) open on day 1**, then try without it. By day 3 you should need it only for rare things.

> **Uni angle:** many uni exams are on paper. Practise at least some of these without autocomplete, so `System.out.println` and `Integer.parseInt` come out of your hand correctly.

Aim for about 13 problems a day. They go fast, because the thinking is done. On day 18, run a **timed exam simulation**: the 5 problems from this list you marked shakiest, 90 minutes, no notes, on paper or in a plain editor without autocomplete. That last detail matters: many uni exams are on paper, and autocomplete hides how often you misspell `System.out.println`.

## Translating C++ to Java: the method

When you know a C++ solution, it's tempting to translate it line by line: `cin` becomes `nextInt`, `vector` becomes `ArrayList`, done. That works about 80% of the time, and the other 20% is where your marks go. The safer approach is to translate *in passes*, each pass with one question in mind. After a dozen problems, you'll do all the passes at once without thinking.

**Pass 1: the skeleton and the input.** Write `import java.util.*;`, `public class Main`, `public static void main(String[] args)`. Then look at the input size. Up to a few thousand numbers, `Scanner` is fine and simplest. Around 10⁵ numbers or more, switch to `BufferedReader` with `StringTokenizer` (lesson 10). Why? `Scanner` is convenient but slow, and an algorithm that's correct can still time out on reading alone.

**Pass 2: the types.** This is the pass that saves the most marks. Go through every variable and ask "how big can this get?". Every C++ `long long` becomes `long`, of course, but also check the ones the C++ code got away with: counts of pairs (n² / 2 for n = 10⁵ is 5·10⁹, past `int`), sums of many values, products. Write `(long) a * b` or `1L * a * b` for products of ints.

**Pass 3: the containers.** `vector<int>` of fixed size becomes `int[]` (simpler and faster than `ArrayList<Integer>`). A growing `vector` becomes `ArrayList<Integer>`. `map` → `TreeMap`, `unordered_map` → `HashMap`, `set` → `TreeSet`. Every `m[k]++` becomes `m.put(k, m.getOrDefault(k, 0) + 1)`. Every place that *compares* values pulled from a collection gets `.equals` or an explicit unbox, never `==`.

**Pass 4: strings and characters.** `s[i]` → `s.charAt(i)`. `s.size()` → `s.length()`. `substr(pos, len)` → `substring(pos, pos + len)`. Any string built in a loop goes into a `StringBuilder`. Comparing whole strings uses `.equals`; comparing single `char`s with `==` is fine, because `char` is a primitive.

**Pass 5: the output.** If you print many lines (more than a few thousand), collect them in one `StringBuilder` and print once at the end. One `println` per line is slow in Java in a way `'\n'` isn't in C++.

Let's run the method on two problems from the list.

### Worked translation 1: Static Range Sum Queries (P10)

You know the idea from d04: build a prefix array once, then each query `[a, b]` is `pf[b] - pf[a - 1]`. Here's the C++ you'd have written:

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> pf(n + 1, 0);           // pf[i] = sum of the first i values
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        pf[i] = pf[i - 1] + x;
    }
    while (q--) {
        int a, b;
        cin >> a >> b;                        // 1-indexed, inclusive
        cout << pf[b] - pf[a - 1] << '\n';
    }
}
```

Now the passes. **Input:** n and q go up to 2·10⁵, so that's up to 6·10⁵ numbers to read: `BufferedReader`. **Types:** values up to 10⁹, up to 2·10⁵ of them, so prefix sums reach 2·10¹⁴: `long[]`. The indices `a`, `b` stay `int`. **Containers:** a fixed-size `vector` becomes a plain array, and Java zero-fills it for us, so `pf[0] = 0` comes free. **Output:** up to 2·10⁵ lines, so one `StringBuilder`.

```java
import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int q = Integer.parseInt(st.nextToken());

        long[] pf = new long[n + 1];                     // zero-filled: pf[0] = 0
        st = new StringTokenizer(br.readLine());         // the whole array is on one line
        for (int i = 1; i <= n; i++) {
            pf[i] = pf[i - 1] + Long.parseLong(st.nextToken());
        }

        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {                                // Java: q-- alone isn't a boolean
            st = new StringTokenizer(br.readLine());
            int a = Integer.parseInt(st.nextToken());
            int b = Integer.parseInt(st.nextToken());
            sb.append(pf[b] - pf[a - 1]).append('\n');
        }
        System.out.print(sb);                            // one print at the end
    }
}
```

Read the two versions side by side and notice which lines changed for a *reason*, not just syntax. `while (q--)` became `while (q-- > 0)` because Java won't treat an `int` as a boolean. `throws IOException` appeared because `readLine()` can fail and Java insists you acknowledge it. `new StringTokenizer(br.readLine())` appears once per input line, because a tokenizer only covers the line you gave it: forget to refresh it and `nextToken()` throws. The algorithm itself, the `pf[i] = pf[i - 1] + x` line, didn't change at all. That's the pattern: the logic survives, the plumbing around it is where Java differs.

> **In one sentence:** translate in passes (input, types, containers, strings, output); the algorithm stays the same and the marks are lost in the plumbing.

### Worked translation 2: Count equal pairs (P16)

From d06: for each element, the number of new equal pairs it makes is the number of earlier copies of the same value. In C++ you'd write `equalPairs += freq[x]; freq[x]++;`, relying on `freq[x]` silently starting at 0.

In Java there's no `[]` on maps, and that's not a cosmetic difference. `freq.get(x)` for a value you haven't seen returns **`null`**, and the moment Java tries to unbox `null` into an `int` to add it, you get a `NullPointerException`. `getOrDefault` is the faithful translation of C++'s "missing means 0":

```java
HashMap<Integer, Integer> freq = new HashMap<>();
long equalPairs = 0;                       // up to ~5·10⁹ when all values are equal
for (int x : a) {
    int f = freq.getOrDefault(x, 0);       // earlier copies of x (0 if none)
    equalPairs += f;                       // x pairs with each of them
    freq.put(x, f + 1);
}
long allPairs = (long) n * (n - 1) / 2;    // cast BEFORE multiplying
System.out.println(allPairs + " " + equalPairs);
```

On `3 1 3 3 1` this prints `10 4`, the same as the C++ version. Two Java-specific details carry the marks here. `(long) n * (n - 1)` casts `n` *first*, so the multiplication happens in `long`; writing `(long) (n * (n - 1))` would overflow inside the parentheses and cast the wrong answer. And `f` is an `int` we pulled out once, so we never compare two `Integer` objects with `==`.

## The Java traps that matter in this list

Every problem below has a **Java focus** line pointing at the one thing most likely to go wrong. They all come from five root causes. If you understand these five, the focus lines will read as reminders rather than new rules.

1. **Overflow is silent.** Java `int` wraps around past 2,147,483,647 with no warning. Any sum over many elements, any count of pairs, any product of two inputs: `long`, and cast before multiplying. When a Java answer comes out negative or oddly small, check this first.
2. **Objects compare by reference.** `==` on `String`, `Integer`, or arrays asks "same object?", not "same contents?". Use `.equals` for strings and boxed numbers, `Arrays.equals` for arrays. Primitives (`int`, `char`, `long`) are safe with `==`.
3. **`%` keeps the sign.** `-7 % 3` is `-1` in Java, as in C++. If a remainder is used as an array index or compared to another remainder, normalize: `((x % m) + m) % m`.
4. **Strings are immutable.** Building output or a reversed string with `s += ...` in a loop copies the whole string each time: O(n²). Use `StringBuilder`. And remember `substring(l, r)` ends at `r` exclusive.
5. **Input and output have real costs.** `Scanner` and per-line `println` are fine for small inputs and too slow for 10⁵+ items. Use `BufferedReader` + `StringTokenizer` and one `StringBuilder`.

> **Watch out:** a negative or suspiciously small answer in Java almost always means `int` overflow. Check sums, pair counts and products before you check the algorithm.

## Problems

### P1 · Count of factors · core
**From:** [d01 · Counting work: Big O](../lessons/d01.md) · **Judge:** none (statement in the original lesson)

**Java focus:** N goes up to 10¹², so read it with `nextLong()`, and the loop variable must be `long` too: `for (long i = 1; i * i <= n; i++)`. With `int i`, the product `i * i` is computed in `int` and overflows long before reaching √10¹² = 10⁶.

### P2 · Is it prime? · core
**From:** [d01 · Counting work: Big O](../lessons/d01.md) · **Judge:** none (statement in the original lesson)

**Java focus:** Return a `boolean` from a `static boolean isPrime(int n)` helper and remember that 1 is not prime. For N ≤ 10⁹, `i * i` stays below 2³¹ here, but writing the loop as `(long) i * i <= n` costs nothing and is a good habit.

### P3 · Loop detective · core
**From:** [d01 · Counting work: Big O](../lessons/d01.md) · **Judge:** none (statement in the original lesson)

**Java focus:** Rewrite each snippet in Java syntax and check the answers stay the same; they will, loops cost the same in both languages. Then ask the Java-only question: what is the complexity of `s += c` inside a loop of n iterations? (O(n²), because each `+=` copies the whole string.)

### P4 · Read the constraints · core
**From:** [d02 · Constraints, TLE and memory](../lessons/d02.md) · **Judge:** none (statement in the original lesson)

**Java focus:** The same complexity estimates apply, but Java is usually somewhat slower than C++ for the same algorithm, so be a little more careful right at the edge of the limit. For inputs of 10⁵ numbers and more, add "use fast input" to your answer.

### P5 · Majority Element · core
**From:** [d02 · Constraints, TLE and memory](../lessons/d02.md) · **Judge:** [LeetCode](https://leetcode.com/problems/majority-element/)

**Java focus:** LeetCode wants `public int majorityElement(int[] nums)` inside `class Solution`, no `main`. For the counting version use `HashMap<Integer, Integer>` with `getOrDefault`; for the O(1)-space version (Boyer–Moore voting), two plain `int` variables.

### P6 · Majority or not · core
**From:** [d02 · Constraints, TLE and memory](../lessons/d02.md) · **Judge:** none (statement in the original lesson)

**Java focus:** n reaches 10⁶, so read with `BufferedReader` + `StringTokenizer`; `Scanner` on a million numbers is painfully slow. Boyer–Moore gives a candidate, and a second pass must *verify* it before printing, or print `-1`.

### P7 · Boundary traversal · core
**From:** [d03 · Dynamic arrays and 2D traversals](../lessons/d03.md) · **Judge:** none (statement in the original lesson)

**Java focus:** Read into `int[][] g = new int[n][m]`. Test n = 1 and m = 1 separately: a single row or column is where boundary code prints cells twice.

### P8 · Spiral Matrix · core
**From:** [d03 · Dynamic arrays and 2D traversals](../lessons/d03.md) · **Judge:** [LeetCode](https://leetcode.com/problems/spiral-matrix/)

**Java focus:** The method returns `List<Integer>`: create it with `new ArrayList<>()` and `add` as you walk. The number of rows is `matrix.length`, columns `matrix[0].length`.

### P9 · All diagonals of a rectangular matrix · core
**From:** [d03 · Dynamic arrays and 2D traversals](../lessons/d03.md) · **Judge:** none (statement in the original lesson)

**Java focus:** Build each diagonal's line in a `StringBuilder` and append `'\n'` at the end of it. Keep the index arithmetic identical to your C++ version; only the printing changes.

### P10 · Static Range Sum Queries · core
**From:** [d04 · Prefix sums](../lessons/d04.md) · **Judge:** [CSES](https://cses.fi/problemset/task/1646)

**Java focus:** This is worked translation 1 above. Close this page and write it again from scratch: `BufferedReader`, `long[]` prefix, one `StringBuilder`.

### P11 · Sum of even-indexed elements in a range · core
**From:** [d04 · Prefix sums](../lessons/d04.md) · **Judge:** none (statement in the original lesson)

**Java focus:** Two prefix arrays (even positions, odd positions), both `long[]`: 10⁵ values of size 10⁹ sum to 10¹⁴. With 10⁵ queries, use fast input and a `StringBuilder`.

### P12 · Find Pivot Index · core
**From:** [d04 · Prefix sums](../lessons/d04.md) · **Judge:** [LeetCode](https://leetcode.com/problems/find-pivot-index/)

**Java focus:** Compute the total once, then walk with a running left sum: right sum is `total - left - nums[i]`. A `for (int x : nums)` loop gives the total in one line.

### P13 · Count AG pairs · core
**From:** [d05 · Subarrays and carry forward](../lessons/d05.md) · **Judge:** none (statement in the original lesson)

**Java focus:** The answer can reach about 2.5·10⁹ (half A's then half G's in a string of 10⁵), past `int`: make the pair count `long`. Characters come from `s.charAt(i)`, compared with `==` (safe, `char` is a primitive).

### P14 · Print all subarrays · core
**From:** [d05 · Subarrays and carry forward](../lessons/d05.md) · **Judge:** none (statement in the original lesson)

**Java focus:** For n = 20 that's 210 lines and 1540 numbers: collect them in one `StringBuilder` rather than printing piece by piece. Watch for a trailing space at the end of each line if your judge is strict.

### P15 · Count subarrays with sum K · core
**From:** [d05 · Subarrays and carry forward](../lessons/d05.md) · **Judge:** none (statement in the original lesson)

**Java focus:** Values reach 10⁹ in magnitude and a subarray can hold 3000 of them, so the running sum and K must be `long`. Read K with `nextLong()`.

### P16 · Count equal pairs · core
**From:** [d06 · Contribution technique and sliding window](../lessons/d06.md) · **Judge:** none (statement in the original lesson)

**Java focus:** This is worked translation 2 above. `getOrDefault` for the counts, `(long) n * (n - 1) / 2` with the cast first, and no `==` between `Integer`s.

### P17 · Sum of all subarray sums · core
**From:** [d06 · Contribution technique and sliding window](../lessons/d06.md) · **Judge:** none (statement in the original lesson)

**Java focus:** The contribution `(i + 1) * (n - i)` alone can reach 2.5·10⁹, past `int`, before you even multiply by `a[i]`. Write `(long) (i + 1) * (n - i) * a[i]` so the very first multiplication is done in `long`.

### P18 · Maximum Average Subarray I · core
**From:** [d06 · Contribution technique and sliding window](../lessons/d06.md) · **Judge:** [LeetCode](https://leetcode.com/problems/maximum-average-subarray-i/)

**Java focus:** The method returns a `double`. Keep the window sum as an integer and divide only at the end with `(double) best / k`; `best / k` would do integer division and drop the fraction.

### P19 · Powers by hand · core
**From:** [d07 · Modular arithmetic](../lessons/d07.md) · **Judge:** none (statement in the original lesson)

**Java focus:** Write the checking `power(base, exp, mod)` function with `long` and reduce after every multiplication. Don't reach for `Math.pow`: it returns a `double`, and 7²²² is far beyond what a double can hold exactly.

### P20 · A, B and modulo · core
**From:** [d07 · Modular arithmetic](../lessons/d07.md) · **Judge:** none (statement in the original lesson)

**Java focus:** The answer is `Math.abs(a - b)` once you've seen why. With A, B ≤ 10⁹ the difference fits in `int`, but say so to yourself rather than assuming it.

### P21 · Pair sum divisible by M · core
**From:** [d07 · Modular arithmetic](../lessons/d07.md) · **Judge:** none (statement in the original lesson)

**Java focus:** The second sample has negative inputs. Java's `%` keeps the sign, so `-1 % 3` is `-1`, an invalid array index. Normalize with `((x % m) + m) % m` before counting remainders, and keep the pair count in a `long`.

### P22 · First missing positive (positives only) · core
**From:** [d08 · Classic array problems I: first missing positive and Kadane](../lessons/d08.md) · **Judge:** none (statement in the original lesson)

**Java focus:** If you mark "seen" by negating `a[v - 1]`, read values through `Math.abs(a[i])`, since an earlier step may already have made them negative. Java arrays are objects, so a helper method can modify the array you pass it.

### P23 · First Missing Positive · core
**From:** [d08 · Classic array problems I: first missing positive and Kadane](../lessons/d08.md) · **Judge:** [LeetCode](https://leetcode.com/problems/first-missing-positive/)

**Java focus:** Java has no `std::swap` and can't swap two `int` variables in a helper, but it *can* swap two array cells: `static void swap(int[] a, int i, int j)`. The method gets a copy of the reference, so it edits the real array.

### P24 · Maximum Subarray · core
**From:** [d08 · Classic array problems I: first missing positive and Kadane](../lessons/d08.md) · **Judge:** [LeetCode](https://leetcode.com/problems/maximum-subarray/)

**Java focus:** Start both `best` and `cur` at `nums[0]`, not `0`, or an all-negative array returns `0`. `Math.max(nums[i], cur + nums[i])` is the whole Kadane step.

### P25 · Best Time to Buy and Sell Stock · core
**From:** [d09 · Classic array problems II: stocks, rain water, matrices, intervals](../lessons/d09.md) · **Judge:** [LeetCode](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/)

**Java focus:** Track the minimum price so far starting from `Integer.MAX_VALUE` (or `prices[0]`), and update the best profit before or after the minimum consistently. Profit 0 is a valid answer.

### P26 · Best Time to Buy and Sell Stock II · core
**From:** [d09 · Classic array problems II: stocks, rain water, matrices, intervals](../lessons/d09.md) · **Judge:** [LeetCode](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/)

**Java focus:** A loop from `i = 1` adding `Math.max(0, prices[i] - prices[i - 1])`. The Java is the same three lines as the C++; use it as a speed drill.

### P27 · Trapping Rain Water · core
**From:** [d09 · Classic array problems II: stocks, rain water, matrices, intervals](../lessons/d09.md) · **Judge:** [LeetCode](https://leetcode.com/problems/trapping-rain-water/)

**Java focus:** If you use the prefix-max / suffix-max version, both are `int[]` of length n allocated with `new`. The two-pointer version needs only four `int`s; write both and compare.

### P28 · Longest word · core
**From:** [d10 · Strings in C++](../lessons/d10.md) · **Judge:** none (statement in the original lesson)

**Java focus:** Read the whole line with `nextLine()` (or `br.readLine()`), then `line.trim().split("\\s+")`. The `trim()` matters: without it, leading spaces produce an empty first "word". A blank line still gives one empty string, whose length 0 is the right answer anyway.

### P29 · Reverse Words in a String · core
**From:** [d10 · Strings in C++](../lessons/d10.md) · **Judge:** [LeetCode](https://leetcode.com/problems/reverse-words-in-a-string/)

**Java focus:** `s.trim().split("\\s+")`, then walk the array backwards appending to a `StringBuilder` with a space between words. Building the answer with `+=` works but is O(n²) in the worst case.

### P30 · Permutation in String · core
**From:** [d10 · Strings in C++](../lessons/d10.md) · **Judge:** [LeetCode](https://leetcode.com/problems/permutation-in-string/)

**Java focus:** Two `int[26]` count arrays indexed by `c - 'a'`. Compare them with `Arrays.equals(need, have)`, never `need == have`, which compares the array references and is always false for two different arrays.

### P31 · Valid Palindrome · core
**From:** [d11 · Palindromes and runs](../lessons/d11.md) · **Judge:** [LeetCode](https://leetcode.com/problems/valid-palindrome/)

**Java focus:** `Character.isLetterOrDigit(c)` and `Character.toLowerCase(c)` replace C++'s `isalnum` and `tolower`. Two pointers moving inward; skip non-alphanumerics on each side.

### P32 · Palindrome queries · core
**From:** [d11 · Palindromes and runs](../lessons/d11.md) · **Judge:** none (statement in the original lesson)

**Java focus:** Precompute `boolean[][] pal = new boolean[n][n]` (n ≤ 2000, about 4 MB, fine), then answer 10⁵ queries with fast input and one `StringBuilder` of `YES`/`NO` lines.

### P33 · Longest Palindromic Substring · core
**From:** [d11 · Palindromes and runs](../lessons/d11.md) · **Judge:** [LeetCode](https://leetcode.com/problems/longest-palindromic-substring/)

**Java focus:** Track the best `l` and `r`, and return `s.substring(l, r + 1)` once at the end. The end index is exclusive, so `+ 1`; C++ `substr` took a length instead.

### P34 · Print 1 to N and N to 1 · core
**From:** [d12 · Recursion I: thinking recursively](../lessons/d12.md) · **Judge:** none (statement in the original lesson)

**Java focus:** The recursive helpers are `static`, called from `main`, and append to a `static StringBuilder` instead of printing each number. Recursion depth 10⁴ is fine on Java's default stack.

### P35 · Sum of digits · core
**From:** [d12 · Recursion I: thinking recursively](../lessons/d12.md) · **Judge:** none (statement in the original lesson)

**Java focus:** N reaches 10¹⁸, so `long n = sc.nextLong()` and a `static int digitSum(long n)`. `n % 10` is a `long`, so cast it: `(int) (n % 10) + digitSum(n / 10)`.

### P36 · Weird Algorithm · core
**From:** [d12 · Recursion I: thinking recursively](../lessons/d12.md) · **Judge:** [CSES](https://cses.fi/problemset/task/1068)

**Java focus:** For some starting n ≤ 10⁶ the sequence climbs past 2³¹, so `n` must be `long` (`3 * n + 1` with an `int` overflows). Build the output in a `StringBuilder`.

### P37 · Count and indices of K · core
**From:** [d13 · Recursion II: power and patterns](../lessons/d13.md) · **Judge:** none (statement in the original lesson)

**Java focus:** Pass the index as a parameter, `static void find(int[] a, int i, int k, ArrayList<Integer> out)`, and stop when `i == a.length`. The list fills in increasing order for free. If it's empty, still print the empty second line.

### P38 · Palindrome using recursion · core
**From:** [d13 · Recursion II: power and patterns](../lessons/d13.md) · **Judge:** none (statement in the original lesson)

**Java focus:** Recurse on indices `l` and `r` rather than building `substring`s (each `substring` copies, which turns O(n) into O(n²)). Compare with `s.charAt(l) != s.charAt(r)`: `char`s are primitives, so `!=` is correct here.

### P39 · Pow(x, n) · core
**From:** [d13 · Recursion II: power and patterns](../lessons/d13.md) · **Judge:** [LeetCode](https://leetcode.com/problems/powx-n/)

**Java focus:** n can be −2³¹, and `-n` overflows `int` right back to −2³¹. Copy it first, `long N = n;`, negate `N`, and flip `x` to `1 / x`. Then fast power on `N` with a `double` result.

## Check yourself
1. Your Java prefix-sum solution prints a negative number for big inputs. What's the first thing to check?
<details><summary>Answer</summary>

Overflow. The prefix array (and every running sum) must be `long`, not `int`, because Java wraps around silently past about 2.1·10⁹. Also look for products of two `int`s: they need `1L *` or a `(long)` cast *before* the multiplication.
</details>

2. `if (s == "yes")` never fires even when the input is yes. Why?
<details><summary>Answer</summary>

`==` on strings compares references: "is this the same object?". The string read from input is a different object from the literal `"yes"`, even with the same letters. Use `s.equals("yes")`.
</details>

3. Your solution to Count equal pairs crashes with a `NullPointerException` on the line `equalPairs += freq.get(x);`. What happened, and what is the one-word fix?
<details><summary>Answer</summary>

The first time a value appears, `freq.get(x)` returns `null` (C++ would have returned 0). Adding `null` to a `long` forces Java to unbox it, and unboxing `null` throws. The fix is `getOrDefault(x, 0)`.
</details>

4. Your Permutation in String solution builds two correct `int[26]` count arrays, yet `if (need == have)` is never true. Why?
<details><summary>Answer</summary>

Arrays are objects, so `==` asks whether `need` and `have` are the *same array*, and two separately created arrays never are. Compare contents with `Arrays.equals(need, have)`, or loop over the 26 entries.
</details>

5. Your program reads 2·10⁵ queries with `Scanner` and prints each answer with `System.out.println`. It's correct but times out. Name both fixes and why each helps.
<details><summary>Answer</summary>

Read with `BufferedReader` + `StringTokenizer`, because `Scanner` does heavy parsing work on every token. Collect output in one `StringBuilder` and print once, because each `println` is a separate, relatively expensive write. The algorithm doesn't change.
</details>

## Where this leads
One Java lesson is left: [14 · Java Collections for DSA](14-collections-for-dsa.md) gathers the collections you'll reach for in DSA code. The interview and contest lessons are written in C++, but every one of them can be translated with the five passes above. Before your exam, come back to this list once more and redo only the problems you marked shakiest; that second pass is what makes the Java stick.
