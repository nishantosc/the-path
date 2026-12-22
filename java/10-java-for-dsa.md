# 10 · Java for DSA

**You'll be able to:** write term-2 DSA solutions in Java without being tripped by overflow, `%` on negatives, slow strings, slow input, or `HashMap` and sorting syntax.

This lesson is about the **Java side** of DSA. You already know the algorithms: prefix sums from d04, sliding window from d06, modular arithmetic from d07, Kadane from d08, all in C++. The trouble is that a correct idea can still lose marks when it's written in a language you're less fluent in. A prefix sum stored in `int` overflows on the big test. A string built with `+=` turns an O(n) loop into O(n²). A `HashMap` lookup crashes on a missing key that C++ would have quietly treated as 0.

So think of this page as a translation guide for the handful of places where "the same code in Java" isn't quite the same. Every section takes something you'd write without thinking in C++ and shows the Java version, plus the trap that comes with it.

## 1. What things cost in Java

When you estimate the complexity of a solution, you count the work done by every line, including the work hidden inside library calls. Most Java operations cost what you'd guess from C++. A few don't, and those are the ones that turn a correct O(n) plan into a time-limit failure.

| Operation | Cost |
|---|---|
| `arr[i]`, `list.get(i)`, `s.charAt(i)`, `s.length()` | O(1) |
| `list.add(x)` at the end | O(1) amortized |
| `list.add(0, x)`, `list.remove(0)` | O(n): shifts every element |
| `list.contains(x)`, `list.indexOf(x)` | O(n): linear scan |
| `s.substring(a, b)`, `s1 + s2`, `s.equals(t)` | O(length): copies or compares characters |
| `s += c` inside a loop of n | **O(n²) total** |
| `HashMap` / `HashSet` put, get, contains | O(1) average |
| `Arrays.sort`, `Collections.sort` | O(n log n) |

The row to stare at is `s += c`. Why would appending one character be expensive? Because a Java `String` is **immutable**: once created, it can never change. So `s += c` can't add a character to `s`. It builds a brand-new string, copies all of the old characters into it, adds `c`, and points `s` at the new one. That's fine once. In a loop, the copies cost 1 + 2 + 3 + … + n, which is about n²/2 character copies. For n = 10⁵ that's around 5 × 10⁹ steps.

The fix is `StringBuilder`, which you met in lesson 06. It keeps a growable buffer (like C++'s `std::string`, which *is* mutable), so `append` adds to the end without copying everything:

```java
String s = "";
for (int i = 0; i < n; i++) s += i;                  // O(n^2): slow for n = 10^5

StringBuilder sb = new StringBuilder();
for (int i = 0; i < n; i++) sb.append(i);            // O(n)
String result = sb.toString();
```

**Coming from C++.** In C++, `s += c` on a `std::string` is amortized O(1), so this trap doesn't exist there. It's one of the few places where translating C++ line by line gives you a slower Java program.

## 2. Overflow: when `int` is not enough

You saw this in lesson 02, but in DSA problems it moves from "exam trick" to "the bug that fails your hidden tests", so it's worth a second, more practical look.

An `int` holds about ±2.1 × 10⁹ (`Integer.MAX_VALUE = 2147483647`). Going past the top **wraps around silently** to the bottom, like an odometer rolling over:

```
 ... 2147483646, 2147483647, -2147483648, -2147483647 ...
                    MAX   +1 wraps to MIN
```

In DSA code, two situations cause nearly all overflow bugs. The first is **sums of many elements**: prefix sums, subarray sums, totals. If a problem allows 10⁵ elements of up to 10⁹ each, a sum can reach 10¹⁴, far beyond `int`. Use `long`, which holds about ±9.2 × 10¹⁸. The second is **the product of two ints**: even two values of 10⁵ multiply to 10¹⁰.

```java
public class Main {
    public static void main(String[] args) {
        int a = 100000, b = 100000;
        long wrong = a * b;        // int * int overflows FIRST, then widens
        long right = 1L * a * b;   // long * int -> long
        System.out.println(wrong);
        System.out.println(right);
        System.out.println(Integer.MAX_VALUE + 1);
    }
}
```

Output:

```
1410065408
10000000000
-2147483648
```

Remember why the first line is wrong: Java computes `a * b` in the type of its operands (`int`), overflows, and only then stores the damaged value in the `long`. Starting the expression with `1L` makes the first multiplication `long * int`, so everything after it happens in `long`. It's the same trick as `1LL * a * b` in C++.

> **Remember:** read the constraints before choosing types. If n × (max value) can pass 2 × 10⁹, sums go in `long`; any product of two ints starts with `1L *`.

There's one more overflow trap, and it hides in a place that feels safe. To find a maximum, you start with the smallest possible value, `Integer.MIN_VALUE`, so that any real element beats it; for a minimum you start at `Integer.MAX_VALUE` (or the `Long` versions for `long` answers). These starting values are called **sentinels**. They're fine to compare against, but never do arithmetic on them: `Integer.MAX_VALUE + 1` wraps to a huge negative number, and your "minimum" is suddenly the smallest thing in the program.

## 3. Prefix sums in Java

The idea is the one from d04: precompute running totals once, then answer "sum of `arr[l..r]`" in O(1) by subtracting two totals. What's new here is only the Java shape, and one decision you have to make up front: how to lay out the prefix array. There are two common layouts.

```
arr      =    [ 3,  1,  4,  1,  5 ]
index           0   1   2   3   4

pf (n+1) = [0,  3,  4,  8,  9, 14]     pf[i] = sum of arr[0..i-1]
sum(l..r) = pf[r+1] - pf[l]            no special case for l = 0

pf (n)   =    [ 3,  4,  8,  9, 14]     pf[i] = sum of arr[0..i]
sum(l..r) = pf[r] - (l > 0 ? pf[l-1] : 0)
```

Which should you pick? The size `n + 1` version has an extra 0 at the front, meaning "the sum of nothing". That one extra slot removes the `l == 0` special case, and special cases are where off-by-one bugs live. Check it on the picture: `sum(1..3)` should be 1 + 4 + 1 = 6, and `pf[4] - pf[1] = 9 - 3 = 6`. For `l = 0`, `pf[r+1] - pf[0]` subtracts zero and still works.

```java
public class Main {
    public static void main(String[] args) {
        int[] arr = {3, 1, 4, 1, 5};
        int n = arr.length;
        long[] pf = new long[n + 1];             // long: sums can overflow int
        for (int i = 0; i < n; i++) pf[i + 1] = pf[i] + arr[i];

        int[][] queries = {{0, 2}, {1, 3}, {0, 4}};
        for (int[] q : queries) {
            int l = q[0], r = q[1];
            System.out.println("sum(" + l + "," + r + ") = " + (pf[r + 1] - pf[l]));
        }
    }
}
```

Output:

```
sum(0,2) = 8
sum(1,3) = 6
sum(0,4) = 14
```

Two Java details make this short. `new long[n + 1]` gives you an array already filled with zeros (Java always zero-initialises arrays, unlike a local C++ array), so `pf[0] = 0` comes for free. And the parentheses around `(pf[r + 1] - pf[l])` matter: without them, the subtraction would happen after the string concatenation, which doesn't compile.

If you're allowed to modify the input and the sums fit in `int`, there's also an in-place version: `for (int i = 1; i < n; i++) arr[i] += arr[i - 1];`. It saves memory but brings back the `l == 0` special case.

## 4. Modular arithmetic in Java

When an answer can be astronomically large (the number of paths in a grid, say), problems ask for it "modulo 10⁹ + 7". The maths is d07's; the Java concerns are two: what `%` does with negative numbers, and where overflow sneaks in.

**`%` on negatives.** In Java the result of `%` takes the **sign of the left operand**: `7 % 3 == 1`, but `-7 % 3 == -1`, not 2. That's the same as C++, so your C++ habits carry over. Whenever a value can be negative (a difference like `x - y` is the usual culprit), normalise it with `(a % m + m) % m`, which always lands in `[0, m-1]`. Check: `(-7 % 3 + 3) % 3 = (-1 + 3) % 3 = 2`.

**The modulus and overflow.** The usual modulus is `MOD = 1_000_000_007` (Java allows underscores in number literals). A value that has been reduced mod MOD is below 10⁹ + 7, so it fits in an `int`. But the **product** of two such values can be nearly 10¹⁸, and the **sum** of two can pass 2.1 × 10⁹. Both need `long` arithmetic before you take `%`:

```java
public class Main {
    static final int MOD = 1_000_000_007;

    public static void main(String[] args) {
        int a = 999_999_999, b = 999_999_999;
        int wrong = (a * b) % MOD;          // overflowed before %
        long right = (1L * a * b) % MOD;    // correct
        long sum = ((long) a + b) % MOD;    // addition can overflow too
        System.out.println(wrong);
        System.out.println(right);
        System.out.println(sum);
    }
}
```

Output:

```
808348673
64
999999991
```

Look at the first line of output. `808348673` is a perfectly reasonable-looking number. Nothing crashed, nothing was negative, nothing hinted at a problem. That's what makes overflow bugs so nasty: the wrong answer looks just like a right one. (Why is the right answer 64? Because 999,999,999 ≡ −8 mod 10⁹ + 7, and (−8)² = 64.)

> **Watch out:** in modular code, the reduction `% MOD` only protects you *after* it runs. The multiplication before it must already be in `long`: `(1L * a * b) % MOD`, not `(a * b) % MOD`.

### Fast power

To compute aᵇ mod m for a huge `b`, multiplying `a` by itself `b` times is far too slow. The trick, from d13, is repeated squaring. Write `b` in binary: for `b = 10 = 1010₂`, a¹⁰ = a⁸ · a². So walk through the bits of `b` from the lowest, keep squaring `a` (a, a², a⁴, a⁸, …), and multiply the current power into the result whenever the bit is 1. There are only about log₂ b bits, so this takes O(log b) steps.

```java
public class Main {
    static long power(long a, long b, long m) {
        long result = 1;
        a %= m;
        while (b > 0) {
            if ((b & 1) == 1) result = result * a % m;   // this bit is 1: take this power
            a = a * a % m;                               // square for the next bit
            b >>= 1;                                     // move to the next bit
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(power(2, 10, 1_000_000_007));
        System.out.println(power(2, 30, 1_000_000_007));
    }
}
```

Output:

```
1024
73741817
```

(2³⁰ is 1,073,741,824; subtract 1,000,000,007 once and you get 73,741,817.) Why is this overflow-safe? Both `a` and `result` are `long` and are always reduced below `m`, so any product of two of them stays below about 10¹⁸, inside `long`'s range. The `a %= m` at the top makes sure that's true from the first step, even if the caller passes a large `a`.

## 5. HashMap and HashSet (just what problems need)

A huge number of brute-force O(n²) solutions have the shape "for each element, scan everything else to find X". A hash table lets you replace that scan with an O(1) average lookup, and the whole solution becomes O(n). In C++ you used `unordered_map` and `unordered_set` for this (c05). Java's versions are `HashMap<K, V>`, which stores key → value pairs, and `HashSet<T>`, which stores distinct values.

The calls you'll need are few. `map.put(k, v)` sets the value for a key, overwriting any old one. `map.get(k)` returns the value, or `null` if the key is missing. `map.getOrDefault(k, d)` returns the value or your default `d`. `map.containsKey(k)` asks whether the key is there. On a set, `set.add(x)` adds a value and returns `false` if it was already present, and `contains`, `remove` and `size` do what they say.

Here's the classic use, counting how often each value appears, followed by a duplicate finder:

```java
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        int[] arr = {4, 2, 4, 5, 2, 4};
        HashMap<Integer, Integer> freq = new HashMap<>();
        for (int x : arr) {
            freq.put(x, freq.getOrDefault(x, 0) + 1);   // or: freq.merge(x, 1, Integer::sum);
        }
        System.out.println(freq.get(4) + " " + freq.get(5) + " " + freq.getOrDefault(9, 0));
        for (Map.Entry<Integer, Integer> e : freq.entrySet()) {
            System.out.println(e.getKey() + " -> " + e.getValue());
        }

        HashSet<Integer> seen = new HashSet<>();
        for (int x : arr) {
            if (!seen.add(x)) System.out.print(x + " ");   // already seen: a duplicate
        }
        System.out.println("| distinct = " + seen.size());
    }
}
```

Output (a HashMap's entry order is **not guaranteed**, so the three `->` lines may come in another order):

```
3 1 0
2 -> 2
4 -> 3
5 -> 1
4 2 4 | distinct = 3
```

Notice the types: `HashMap<Integer, Integer>`, not `<int, int>`. Java collections can only hold objects, so `int` values are "boxed" into `Integer` objects (lesson 09 told that story). Most of the time Java converts back and forth for you, but boxing explains the one crash you need to know about.

**Coming from C++.** In C++, `freq[x]++` works even when `x` isn't in the map yet, because reading a missing key with `[]` inserts it with value 0:

```cpp
#include <iostream>
#include <unordered_map>
using namespace std;

int main() {
    int arr[] = {4, 2, 4, 5, 2, 4};
    unordered_map<int, int> freq;
    for (int x : arr) freq[x]++;                 // a missing key starts at 0
    cout << freq[4] << ' ' << freq[5] << ' ' << freq[9] << '\n';
    cout << freq.size() << '\n';                 // reading freq[9] inserted it!
}
```

This prints `3 1 0` and then `4`: merely *looking* at `freq[9]` added a fourth key. Java does the opposite. `freq.get(9)` inserts nothing and returns `null`, meaning "no such key". And if you write `int c = freq.get(9);`, Java tries to unbox that `null` into an `int`, which throws a `NullPointerException`. That's why Java code reaches for `getOrDefault(k, 0)`: it gives you C++'s "missing means 0" behaviour, without the surprise insertion.

### A worked example: pairs whose sum is divisible by M

Here's a problem that shows the counting idea doing real work. Count pairs `i < j` with `(a[i] + a[j]) % M == 0`.

The brute force checks all pairs, O(n²). Can we do better? Think about remainders. Whether `a[i] + a[j]` is divisible by M depends only on `a[i] % M` and `a[j] % M`: the two remainders must add up to 0 or M. So an element with remainder `r` pairs with any element whose remainder is `(M - r) % M` (the outer `% M` handles `r = 0`, which needs another 0).

That turns the problem into counting. Walk left to right, and for each element, add how many **earlier** elements had the remainder it needs; then record its own remainder. Here's the trace for `arr = [2, 4, 1, 5, 3]`, `M = 3`:

```
arr = [2, 4, 1, 5, 3], M = 3      rem = [2, 1, 1, 2, 0]
x=2 r=2 need 1: 0 seen        cnt[2]=1
x=4 r=1 need 2: 1 seen  +1    cnt[1]=1
x=1 r=1 need 2: 1 seen  +1    cnt[1]=2
x=5 r=2 need 1: 2 seen  +2    cnt[2]=2
x=3 r=0 need 0: 0 seen        total = 4
```

Why is it correct? Every pair `(i, j)` with `i < j` is counted exactly once: at the moment we reach `j`, element `i` has already been recorded, and it's counted if and only if its remainder is the one `j` needs. And because we count *before* recording the current element, an element can never pair with itself. The remainders are always in `0..M-1`, so when `M` is small a plain `long[M]` array can replace the `HashMap`. The full code is Practice 5.

## 6. Sorting

Sorting an array of numbers is one line, `Arrays.sort(a)`, the Java version of `sort(a, a + n)`. Things get more interesting when you sort *rows*: intervals stored as `int[][]`, where each row is `{start, end}`. In C++ you'd store those as `vector<pair<int,int>>`, and `sort` would order them by first, then second, automatically. Java arrays have no built-in order, so you pass a **comparator**: a small function that takes two rows `x` and `y` and says which goes first.

```java
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[] a = {5, 2, 9, 1};
        Arrays.sort(a);                                          // ascending, O(n log n)
        System.out.println(Arrays.toString(a));

        int[][] iv = {{5, 7}, {1, 3}, {2, 4}};
        Arrays.sort(iv, (x, y) -> x[0] - y[0]);                  // by start
        System.out.println(Arrays.deepToString(iv));
        Arrays.sort(iv, (x, y) -> Integer.compare(y[1], x[1]));  // by end, descending
        System.out.println(Arrays.deepToString(iv));
    }
}
```

Output:

```
[1, 2, 5, 9]
[[1, 3], [2, 4], [5, 7]]
[[5, 7], [2, 4], [1, 3]]
```

The `(x, y) -> ...` syntax is a **lambda**: a function written inline, with parameters on the left of the arrow and the result on the right. The contract is: return a **negative** number if `x` should come first, **zero** for a tie, and a **positive** number if `y` should come first. `Integer.compare(a, b)` returns exactly that for `a` versus `b`, so `Integer.compare(y[1], x[1])` (arguments swapped) sorts in descending order of end.

You'll see `x[0] - y[0]` used as a comparator all over the internet, and for small values it works. But think about what happens with `x[0] = 2,000,000,000` and `y[0] = -2,000,000,000`. The true difference is 4 × 10⁹, which overflows `int` and wraps to a negative number, so the comparator claims `x` should come first when it should come last, and the sort is wrong. `Integer.compare` never subtracts, so it can't overflow. Make it your default.

Two more facts about sorting complete the picture. Comparators work only on arrays of **objects** (`int[][]`, whose rows are objects, or `Integer[]`), never on a primitive `int[]`. So to get an `int[]` in descending order, sort it ascending and read it backwards. And, for later (Codeforces, not your exam): `Arrays.sort` on a primitive array uses a quicksort variant. It's O(n log n) on normal data, but on older versions (Java 8 and 11) specially built tests can push it to O(n²). Newer versions, from Java 14 on, protect against that. Sorting objects (`Integer[]`, `Collections.sort`) uses merge sort and is always O(n log n).

## 7. Fast input and output

`Scanner` from lesson 02 is friendly but slow, because it does a lot of checking and pattern matching for every token. For exam programs and small inputs that never matters. For about 10⁵ numbers or more (online judges, timed labs) it can cost you the time limit on its own. The standard fast replacement is `BufferedReader`, which reads whole lines in big chunks, plus `StringTokenizer`, which splits a line into tokens.

```java
import java.io.*;
import java.util.StringTokenizer;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());              // line 1: n
        StringTokenizer st = new StringTokenizer(br.readLine());     // line 2: n numbers
        long sum = 0;
        for (int i = 0; i < n; i++) sum += Long.parseLong(st.nextToken());

        PrintWriter out = new PrintWriter(System.out);   // fast output
        StringBuilder sb = new StringBuilder();
        sb.append("sum = ").append(sum).append('\n');
        out.print(sb);
        out.flush();                                     // forget this and NOTHING prints
    }
}
```

With input `4` on the first line and `10 20 30 40` on the second, this prints `sum = 100`.

There's more ceremony here than with `Scanner`, so let's go through it. `readLine()` returns a whole line as a `String`, and you convert text to numbers yourself with `Integer.parseInt` or `Long.parseLong`. `readLine()` can throw an `IOException`, a "checked" exception that Java forces you to acknowledge; writing `throws IOException` after `main` is the shortest way to do that. The one catch with `StringTokenizer` is that it only sees the line you gave it, so if the numbers are spread over several lines, you need a new tokenizer for each line.

Output has the same problem in reverse. `System.out.println` inside a loop of 10⁵ iterations is slow, because each call pushes its text out immediately. Instead, collect everything in a `StringBuilder` and print once, or use a `PrintWriter`, which buffers output and writes it in big chunks. The price of buffering is that you **must** call `out.flush()` at the end. A `PrintWriter` that's never flushed can end the program with its buffer still full, and you'll see no output at all.

**Coming from C++.** This whole section is Java's version of `ios::sync_with_stdio(false); cin.tie(nullptr);` plus using `'\n'` instead of `endl`. Same goal (stop paying for every tiny read and write), more typing.

> **Contest angle:** keep a fast-input template (BufferedReader + StringTokenizer + PrintWriter) ready to paste. Lesson 14 has a slightly more complete version for contests.

## ⚠️ Exam & interview traps

- **`long` on the left, overflow on the right.** You write `long x = a * b;` with `int a, b` and get a strange negative number. The multiply was done in `int` before the result reached the `long`. Start with `1L * a * b`.
- **The prefix array that fails on the big test.** `int[] pf` passes every sample and then dies on a test with 10⁵ values of 10⁹, because the totals passed 2.1 × 10⁹ and wrapped. Declare `long[] pf = new long[n + 1];` from the start.
- **The negative remainder.** A difference like `(x - y) % m` comes out as `-1` instead of `m - 1`, and an array index or hash bucket goes wrong. Normalise with `(v % m + m) % m` whenever the value can be negative.
- **The string loop that times out.** `s += ch` inside a loop looks O(n), but every `+=` copies the whole string, so it's O(n²). Build with a `StringBuilder` and call `toString()` once at the end.
- **The map lookup that crashes.** `int c = map.get(key);` works for keys that exist and throws a `NullPointerException` for one that doesn't, because `null` can't unbox to `int`. Use `map.getOrDefault(key, 0)`.
- **The comparator that overflows, and the output that never appears.** `(a, b) -> a[0] - b[0]` sorts wrongly for values near ±2 × 10⁹; `Integer.compare(a[0], b[0])` can't overflow. And a `PrintWriter` without `out.flush()` at the end can print nothing at all.

> **Interview angle:** interviewers who let you code in Java notice when you write `getOrDefault`, `Integer.compare` and `long` sums without being prompted. It signals you've been bitten before and know the language, not just the algorithm.

## 🔁 Same thing in C++

| Java | C++ |
|---|---|
| `long` (64-bit), `1L * a * b` | `long long` (`long` may be 32-bit), `1LL * a * b` |
| `Integer.MAX_VALUE` | `INT_MAX` |
| `HashMap<Integer,Integer>` / `HashSet<Integer>` | `unordered_map<int,int>` / `unordered_set<int>` |
| `map.put(k, map.getOrDefault(k, 0) + 1)` | `m[k]++` (a missing key becomes 0) |
| `Arrays.sort(a)` | `sort(a, a + n)` / `sort(v.begin(), v.end())` |
| sort `int[][]` with a comparator | `sort` a `vector<pair<int,int>>` (sorts by first, then second) |
| `BufferedReader` + `StringTokenizer` | `ios::sync_with_stdio(false); cin.tie(nullptr);` |
| `StringBuilder` / `PrintWriter` | `'\n'` instead of `endl` |

`%` on negatives behaves the same in both languages.

## 🏋️ Practice

Each solution is a method. Paste it into `class Main` (with `import java.util.*;` at the top) and call it from `main`.

**1. Range sum queries.** Given `arr` and queries `[l, r]` (0-indexed, inclusive), answer each in O(1). `arr = {2, 5, -1, 7, 3}`, queries `{0,1}, {1,3}, {0,4}` → `7 11 16`.

<details><summary>Hint</summary>

Section 3. Which layout avoids a special case for `l = 0`? And which type should the prefix array have?
</details>
<details><summary>Solution</summary>

Many queries on a fixed array is the signal for prefix sums: pay O(n) once, then every query is one subtraction. Use the size `n + 1` layout so `l = 0` needs no special case, and `long` so big inputs can't overflow.

```java
static void rangeSums(int[] arr, int[][] qs) {
    long[] pf = new long[arr.length + 1];
    for (int i = 0; i < arr.length; i++) pf[i + 1] = pf[i] + arr[i];
    for (int[] q : qs) System.out.println(pf[q[1] + 1] - pf[q[0]]);
}
```

Check `{1,3}`: `pf = [0, 2, 7, 6, 13, 16]`, so `pf[4] - pf[1] = 13 - 2 = 11`. O(n + q) time: one pass to build, O(1) per query.
</details>

**2. Count evens in a range.** Same queries, but answer "how many even numbers are in `arr[l..r]`". `arr = {1, 2, 4, 7, 8, 10}`, queries `{0,2}, {2,5}, {3,3}` → `2 3 0`.

<details><summary>Hint</summary>

Imagine replacing each element with 1 if it's even and 0 if it's odd. What would a range sum over *that* array tell you?
</details>
<details><summary>Solution</summary>

Counting is summing ones. Turn each element into 1 (even) or 0 (odd) in your head, and "how many evens in `[l, r]`" becomes "sum of `[l, r]`" over that 0/1 array, which is Practice 1 again. Counts can't exceed `n`, so `int` is enough here.

```java
static void evenCounts(int[] arr, int[][] qs) {
    int[] cnt = new int[arr.length + 1];            // cnt[i] = evens in arr[0..i-1]
    for (int i = 0; i < arr.length; i++)
        cnt[i + 1] = cnt[i] + (arr[i] % 2 == 0 ? 1 : 0);
    for (int[] q : qs) System.out.println(cnt[q[1] + 1] - cnt[q[0]]);
}
```

O(n + q). The same trick answers "how many vowels", "how many primes", and so on: any yes/no property can be counted with a prefix sum.
</details>

**3. Max subarray sum of length K.** `arr = {1, 4, 2, 10, 2, 3, 1, 0, 20}`, `K = 4` → `24` (`3 + 1 + 0 + 20`).

<details><summary>Hint</summary>

When the window moves one step to the right, which element enters and which one leaves? Do you need to re-add the other K − 1?
</details>
<details><summary>Solution</summary>

Re-summing every window would be O(n·K). But two neighbouring windows share K − 1 elements, so moving one step means adding the element that enters and subtracting the one that leaves: a sliding window (d06).

```java
static long maxWindow(int[] arr, int k) {
    long window = 0;
    for (int i = 0; i < k; i++) window += arr[i];
    long best = window;
    for (int i = k; i < arr.length; i++) {
        window += arr[i] - arr[i - k];     // slide: add the new one, drop the old one
        best = Math.max(best, window);
    }
    return best;
}
```

The windows sum to 17, 18, 17, 16, 6, 24, so the answer is 24. O(n): each element enters once and leaves once.
</details>

**4. Kadane.** Max sum of a non-empty contiguous subarray. `{-2, 1, -3, 4, -1, 2, 1, -5, 4}` → `6`. It must also work when all numbers are negative: `{-3, -1, -2}` → `-1`.

<details><summary>Hint</summary>

If the running sum so far is negative, would starting the next subarray *with* it ever beat starting fresh? And in which order should you update `best` and reset, so an all-negative array still gets a real answer?
</details>
<details><summary>Solution</summary>

The idea from d08: carry a running sum `cur` of the best subarray ending here. A negative running sum only drags down whatever comes next, so drop it (reset to 0). The Java-side detail is the order: record `best` *before* resetting, and start `best` at the sentinel `Long.MIN_VALUE`, so that an all-negative array returns its largest element instead of 0.

```java
static long kadane(int[] a) {
    long cur = 0, best = Long.MIN_VALUE;
    for (int x : a) {
        cur += x;
        best = Math.max(best, cur);
        if (cur < 0) cur = 0;          // a negative running sum never helps
    }
    return best;
}
```

For `{-3, -1, -2}`: `best` becomes -3, then -1 (after resetting, `cur` is just -1), then stays -1. O(n) time, O(1) extra space.
</details>

**5. Pair sum divisible by M.** Count pairs `i < j` with `(a[i] + a[j]) % M == 0`, elements non-negative, in O(n + M). `{2, 4, 1, 5, 3}`, `M = 3` → `4`.

<details><summary>Hint</summary>

Section 5's worked example. Which remainder does `r` need? What goes wrong if you record an element's remainder *before* counting its partners?
</details>
<details><summary>Solution</summary>

This is the counting argument from section 5 in code. Remainders are in `0..M-1`, so an array of size `M` works as the map. For each element, add how many earlier elements had the remainder it needs, then record its own.

```java
static long pairsDivisible(int[] a, int m) {
    long[] cnt = new long[m];
    long pairs = 0;                       // up to ~n^2/2 pairs: use long
    for (int x : a) {
        int r = x % m;
        int need = (m - r) % m;           // r = 0 needs 0
        pairs += cnt[need];
        cnt[r]++;
    }
    return pairs;
}
```

Counting before inserting guarantees `i < j` and never pairs an element with itself. The answer is a `long` because with n = 10⁵ there can be about 5 × 10⁹ pairs. O(n + M) time: one pass, plus creating the count array.
</details>

**6. Merge intervals.** `{{1,3}, {8,10}, {2,6}, {15,18}}` → `[[1, 6], [8, 10], [15, 18]]`.

<details><summary>Hint</summary>

If the intervals were sorted by start, could an interval ever overlap one that isn't the last one you kept?
</details>
<details><summary>Solution</summary>

Sort by start first. After that, an interval can only overlap the most recently kept one, because everything kept earlier ends no later than it. So walk through once: if the current interval starts after the last kept one ends, start a new interval; otherwise stretch the last one's end. The Java parts are the comparator (with `Integer.compare`, safe from overflow) and an `ArrayList<int[]>` for the result, since you don't know its size in advance.

```java
static ArrayList<int[]> merge(int[][] iv) {
    Arrays.sort(iv, (x, y) -> Integer.compare(x[0], y[0]));
    ArrayList<int[]> res = new ArrayList<>();
    for (int[] cur : iv) {
        if (res.isEmpty() || res.get(res.size() - 1)[1] < cur[0]) {
            res.add(new int[]{cur[0], cur[1]});        // no overlap: start a new interval
        } else {
            int[] last = res.get(res.size() - 1);
            last[1] = Math.max(last[1], cur[1]);       // overlap: extend the last one
        }
    }
    return res;
}
```

Print with `for (int[] p : merge(iv)) System.out.print(Arrays.toString(p) + " ");`. O(n log n) because of the sort; the merging pass itself is O(n).
</details>

## ✅ Checklist

- I can state the cost of common Java operations and spot a hidden O(n²) string loop.
- I can prevent overflow with `long`, `1L * a * b`, and the right sentinels.
- I can build a size `n + 1` prefix array and answer range queries.
- I can do mod arithmetic safely, including negatives and fast power.
- I can count with `HashMap`/`HashSet` and sort `int[][]` with a comparator.
- I can read big input with `BufferedReader` and print fast with `StringBuilder`/`PrintWriter`.

## Where this leads

So far every Java program has been one class full of `static` methods. Lesson 11 opens up the rest of the language: classes, objects, constructors and fields, which is what lets you write your own `Node` for a linked list or a `Pair` to sort. Your uni labs will lean on it heavily.

Next: [11 · OOP essentials](11-oop-essentials.md)
