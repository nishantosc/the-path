# 10 · Java for DSA

**You'll be able to:** write term-2 DSA solutions in Java without being tripped by overflow, `%` on negatives, slow strings, slow input, or `HashMap` and sorting syntax.

This lesson is about the **Java side** of DSA. The algorithms themselves (prefix sums, sliding window, Kadane...) come from your DSA course. Here you learn to write them correctly in Java.

## 1. What things cost in Java

| Operation | Cost |
|---|---|
| `arr[i]`, `list.get(i)`, `list.set(i, x)`, `s.charAt(i)`, `s.length()` | O(1) |
| `list.add(x)` at the end | O(1) amortized |
| `list.add(0, x)`, `list.remove(0)` | O(n): shifts elements |
| `list.contains(x)`, `list.indexOf(x)` | O(n): linear scan |
| `s.substring(a, b)` | O(b − a): makes a copy |
| `s1 + s2`, `s.equals(t)` | O(length) |
| `s += c` inside a loop of n | **O(n²) total**: a new String every time |
| `sb.append(c)` (StringBuilder) | O(1) amortized |
| `HashMap` / `HashSet` put, get, contains | O(1) average |
| `Arrays.sort`, `Collections.sort` | O(n log n) |

The hidden O(n²): Strings are **immutable**, so `s += c` copies the whole string each time.

```java
String s = "";
for (int i = 0; i < n; i++) s += i;                  // O(n^2): slow for n = 10^5

StringBuilder sb = new StringBuilder();
for (int i = 0; i < n; i++) sb.append(i);            // O(n)
String result = sb.toString();
```

## 2. Overflow: when `int` is not enough

`int` holds about ±2.1 × 10⁹ (`Integer.MAX_VALUE = 2147483647`). Going past it **wraps around silently**. There is no error.

```
 ... 2147483646, 2147483647, -2147483648, -2147483647 ...
                    MAX   +1 wraps to MIN
```

- Sums of many elements (prefix sums, subarray sums): use **`long`**. 10⁵ elements × 10⁹ each = 10¹⁴, far beyond `int`. `long` holds about ±9.2 × 10¹⁸.
- Product of two ints: write **`1L * a * b`** so the multiplication happens in `long`.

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

**Sentinels for min/max:** start a maximum at `Integer.MIN_VALUE` and a minimum at `Integer.MAX_VALUE` (or `Long.MIN_VALUE` / `Long.MAX_VALUE` for `long` answers). Never add to a sentinel: `Integer.MAX_VALUE + 1` overflows.

## 3. Prefix sums in Java

Two common layouts. Pick one and stay consistent.

```
arr      =    [ 3,  1,  4,  1,  5 ]
index           0   1   2   3   4

pf (n+1) = [0,  3,  4,  8,  9, 14]     pf[i] = sum of arr[0..i-1]
sum(l..r) = pf[r+1] - pf[l]            no special case for l = 0

pf (n)   =    [ 3,  4,  8,  9, 14]     pf[i] = sum of arr[0..i]
sum(l..r) = pf[r] - (l > 0 ? pf[l-1] : 0)
```

The size `n + 1` version has no `l == 0` special case, so it's harder to get wrong.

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

In-place version (if you may modify the input and sums fit in `int`): `for (int i = 1; i < n; i++) arr[i] += arr[i - 1];`

## 4. Modular arithmetic in Java

**`%` on negatives.** The result takes the **sign of the left operand**: `7 % 3 == 1` but `-7 % 3 == -1`, not 2. Whenever a value can be negative (differences like `x - y`), use `(a % m + m) % m`, which is always in `[0, m-1]`: `(-7 % 3 + 3) % 3 == 2`.

**MOD = 1_000_000_007.** Huge answers are asked "modulo 10⁹ + 7" (underscores in literals are allowed). A reduced value is `< 10⁹+7` and fits in `int`, but the **product** of two of them is up to ~10¹⁸ and needs `long`.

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

The wrong value looks like a perfectly normal number. That's why overflow bugs are hard to spot.

**Fast power** computes `a^b mod m` in O(log b) by squaring: for `b = 10 = 1010₂`, `a^10 = a^8 · a^2` (take the powers whose bit is 1).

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

`a` and `result` are `long` and always `< m`, so `a * a` stays below ~10¹⁸: safe.

## 5. HashMap and HashSet (just what problems need)

`HashMap<K, V>` stores key → value pairs. `HashSet<T>` stores distinct values. Both are **O(1) average** per operation, which turns many O(n²) brute forces into O(n). 

| Call | Meaning |
|---|---|
| `map.put(k, v)` | set the value for a key (overwrites) |
| `map.get(k)` | the value, or `null` if missing |
| `map.getOrDefault(k, d)` | the value, or `d` if missing |
| `map.containsKey(k)` | is the key present? |
| `map.merge(k, 1, Integer::sum)` | add 1 to k's count (starts at 1) |
| `set.add(x)` | add; returns `false` if it was already there |
| `set.contains(x)`, `set.remove(x)`, `.size()` | |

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

Output (a HashMap's entry order is **not guaranteed**, so those lines may come in another order):
```
3 1 0
2 -> 2
4 -> 3
5 -> 1
4 2 4 | distinct = 3
```

`int c = freq.get(9);` with a missing key throws `NullPointerException` (unboxing `null`). Use `getOrDefault`.

**Pair sum divisible by M.** Count pairs `i < j` with `(a[i] + a[j]) % M == 0`. Remainder `r` pairs with remainder `(M - r) % M`. Walk left to right, and for each element add how many **earlier** elements have the needed remainder:

```
arr = [2, 4, 1, 5, 3], M = 3      rem = [2, 1, 1, 2, 0]
x=2 r=2 need 1: 0 seen        cnt[2]=1
x=4 r=1 need 2: 1 seen  +1    cnt[1]=1
x=1 r=1 need 2: 1 seen  +1    cnt[1]=2
x=5 r=2 need 1: 2 seen  +2    cnt[2]=2
x=3 r=0 need 0: 0 seen        total = 4
```

When `M` is small, a plain `long[M]` array works as the "map". Full code: Practice 5.

## 6. Sorting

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

- A comparator returns negative (x first), zero (tie), or positive (y first).
- `x[0] - y[0]` **overflows** for values near ±2×10⁹ and then sorts wrongly. `Integer.compare(x[0], y[0])` is always safe.
- Lambdas work only on object arrays (`int[][]`, `Integer[]`), not on `int[]`. To get an `int[]` in descending order, sort ascending and read it backwards.
- For later (Codeforces, not your exam): `Arrays.sort` on a primitive array like `int[]` is a quicksort. It's O(n log n) on normal data, but specially built tests can push it to O(n²). Sorting objects (`Integer[]`, `Collections.sort`) uses merge sort and is always O(n log n).

## 7. Fast input and output

`Scanner` is simple but slow: fine for exams and small inputs, too slow for about 10⁵ numbers or more (online judges, timed labs). Use `BufferedReader` + `StringTokenizer`.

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

Input:
```
4
10 20 30 40
```
Output:
```
sum = 100
```

- `main` needs `throws IOException`. `readLine()` returns a whole line as a String, and `StringTokenizer` splits it on spaces.
- For lots of output, `System.out.println` inside a loop of 10⁵ is slow. Append to a `StringBuilder` and print once, or use `PrintWriter` and `flush()` at the end.

## ⚠️ Exam & interview traps

- `long x = a * b;` with `int a, b` still overflows. Write `1L * a * b`.
- `int` prefix sums overflow on big inputs: `long[] pf = new long[n + 1];`
- `-7 % 3 == -1` in Java. Normalize with `(x % m + m) % m`.
- `s += ch` in a loop is O(n²). Use `StringBuilder`.
- `int c = map.get(key);` for a missing key throws `NullPointerException`. Use `getOrDefault(key, 0)`.
- `(a, b) -> a[0] - b[0]` can overflow; `Integer.compare(a[0], b[0])` can't. And a `PrintWriter` without `flush()` prints nothing.

## 🔁 Same thing in C++

| Java | C++ |
|---|---|
| `long` (64-bit) | `long long` (`long` may be 32-bit) |
| `1L * a * b` | `1LL * a * b` |
| `Integer.MAX_VALUE` | `INT_MAX` |
| `HashMap<Integer,Integer>` / `HashSet<Integer>` | `unordered_map<int,int>` / `unordered_set<int>` |
| `map.put(k, map.getOrDefault(k, 0) + 1)` | `m[k]++` (a missing key becomes 0) |
| `Arrays.sort(a)` | `sort(a, a + n)` / `sort(v.begin(), v.end())` |
| sort `int[][]` with a comparator | `sort` a `vector<pair<int,int>>` (sorts by first, then second) |
| `BufferedReader` + `StringTokenizer` | `ios::sync_with_stdio(false); cin.tie(nullptr);` |
| `StringBuilder` / `PrintWriter` | `'\n'` instead of `endl` |

`%` on negatives behaves the same in both languages.

## 🏋️ Practice

Each solution is a method. Paste it into `class Main` (with `import java.util.*;`) and call it from `main`.

**1. Range sum queries.** Given `arr` and queries `[l, r]` (0-indexed, inclusive), answer each in O(1). `arr = {2, 5, -1, 7, 3}`, queries `{0,1}, {1,3}, {0,4}` → `7 11 16`.

<details><summary>Solution</summary>

```java
static void rangeSums(int[] arr, int[][] qs) {
    long[] pf = new long[arr.length + 1];
    for (int i = 0; i < arr.length; i++) pf[i + 1] = pf[i] + arr[i];
    for (int[] q : qs) System.out.println(pf[q[1] + 1] - pf[q[0]]);
}
```
O(n + q).
</details>

**2. Count evens in a range.** Same queries, but answer "how many even numbers are in `arr[l..r]`". `arr = {1, 2, 4, 7, 8, 10}`, queries `{0,2}, {2,5}, {3,3}` → `2 3 0`.

<details><summary>Solution</summary>

```java
static void evenCounts(int[] arr, int[][] qs) {
    int[] cnt = new int[arr.length + 1];            // cnt[i] = evens in arr[0..i-1]
    for (int i = 0; i < arr.length; i++)
        cnt[i + 1] = cnt[i] + (arr[i] % 2 == 0 ? 1 : 0);
    for (int[] q : qs) System.out.println(cnt[q[1] + 1] - cnt[q[0]]);
}
```
It's a prefix sum over a 0/1 array.
</details>

**3. Max subarray sum of length K.** `arr = {1, 4, 2, 10, 2, 3, 1, 0, 20}`, `K = 4` → `24` (`3 + 1 + 0 + 20`).

<details><summary>Solution</summary>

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
O(n) sliding window.
</details>

**4. Kadane.** Max sum of a non-empty contiguous subarray. `{-2, 1, -3, 4, -1, 2, 1, -5, 4}` → `6`. It must also work when all numbers are negative: `{-3, -1, -2}` → `-1`.

<details><summary>Solution</summary>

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
Update `best` **before** resetting, so all-negative arrays work.
</details>

**5. Pair sum divisible by M.** Count pairs `i < j` with `(a[i] + a[j]) % M == 0`, elements non-negative, in O(n + M). `{2, 4, 1, 5, 3}`, `M = 3` → `4`.

<details><summary>Solution</summary>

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
Counting before inserting guarantees `i < j` and never pairs an element with itself.
</details>

**6. Merge intervals.** `{{1,3}, {8,10}, {2,6}, {15,18}}` → `[[1, 6], [8, 10], [15, 18]]`.

<details><summary>Solution</summary>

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
Print with `for (int[] p : merge(iv)) System.out.print(Arrays.toString(p) + " ");`. O(n log n) because of the sort.
</details>

## ✅ Checklist

- I can state the cost of common Java operations and spot a hidden O(n²) string loop.
- I can prevent overflow with `long`, `1L * a * b`, and the right sentinels.
- I can build a size `n + 1` prefix array and answer range queries.
- I can do mod arithmetic safely, including negatives and fast power.
- I can count with `HashMap`/`HashSet` and sort `int[][]` with a comparator.
- I can read big input with `BufferedReader` and print fast with `StringBuilder`/`PrintWriter`.

Next: [11 · OOP essentials](11-oop-essentials.md)
