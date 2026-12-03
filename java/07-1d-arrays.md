# 07 · 1D Arrays

**You'll be able to:** create, read, traverse, copy and pass arrays without aliasing bugs, use `java.util.Arrays`, and solve the classic lab problems in O(n).

## 1. Declaring and creating

```java
public class Main {
    public static void main(String[] args) {
        int[] a = new int[5];              // 5 ints, all 0
        double[] d = new double[3];        // all 0.0
        boolean[] f = new boolean[2];      // all false
        String[] s = new String[2];        // all null
        char[] c = new char[2];            // all '\u0000' (code 0)
        int[] b = {4, 8, 15, 16, 23};      // initializer list

        System.out.println(a[0] + " " + d[0] + " " + f[0] + " " + s[0]); // 0 0.0 false null
        System.out.println(b.length);           // 5   (a field, NO parentheses)
        System.out.println(b[b.length - 1]);    // 23  (last element)
    }
}
```

- Size is fixed once created. Need to grow? Make a new array (or use `ArrayList`, later).
- Valid indices: `0` to `length - 1`.
- `a.length` (array) vs `s.length()` (String). Exams love this.

## 2. Out of bounds

```java
public class Main {
    public static void main(String[] args) {
        int[] a = {1, 2, 3};
        for (int i = 0; i <= a.length; i++) System.out.println(a[i]);  // BUG: <= should be <
    }
}
```
Prints `1 2 3` (one per line) then crashes:
```
Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3
```
Java always checks indices (C++ doesn't), so you get a clear crash instead of garbage.

## 3. Reading N elements

Input format in most labs: first `n`, then `n` numbers.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        long sum = 0;
        int max = a[0], min = a[0];
        for (int i = 0; i < n; i++) {
            sum += a[i];
            if (a[i] > max) max = a[i];
            if (a[i] < min) min = a[i];
        }
        System.out.println(sum + " " + max + " " + min);
    }
}
```
Input `5` / `3 9 -2 7 1` prints `18 9 -2`.

Start `max` at `a[0]`, not `0`: with all-negative input, `0` would be wrong. (Or use `Integer.MIN_VALUE`.)

## 4. for vs for-each

```java
int[] a = {1, 2, 3};
for (int x : a) System.out.print(x + " ");   // read-only walk: nice and short
```

You **can't** use for-each when you need:
- the **index** (e.g. "print positions of the max"),
- to **modify** the array (`x = 0` changes only the copy `x`),
- to walk **backwards** or skip / compare neighbours (`a[i]` vs `a[i+1]`).

```java
public class Main {
    public static void main(String[] args) {
        int[] a = {1, 2, 3};
        for (int x : a) x = x * 10;                     // does nothing to a
        System.out.println(a[0]);                       // 1
        for (int i = 0; i < a.length; i++) a[i] *= 10;  // this works
        System.out.println(a[0]);                       // 10
    }
}
```

## 5. Arrays are references (aliasing)

The variable holds an arrow to the array on the heap. `int[] b = a;` copies the arrow, **not** the array.

```java
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[] a = {1, 2, 3};
        int[] b = a;                  // alias: same array
        b[0] = 99;
        System.out.println(a[0]);                 // 99 !

        int[] c = a.clone();                      // real copy
        int[] d = Arrays.copyOf(a, 5);            // copy, padded with 0s to length 5
        c[1] = -1;
        System.out.println(Arrays.toString(a));   // [99, 2, 3]
        System.out.println(Arrays.toString(c));   // [99, -1, 3]
        System.out.println(Arrays.toString(d));   // [99, 2, 3, 0, 0]
        System.out.println(a == c);               // false (different objects)
        System.out.println(Arrays.equals(a, d));  // false (lengths differ)
    }
}
```

```
 after int[] b = a;            after int[] c = a.clone();
 a ---+                        a ---> [ 99 | 2 | 3 ]
      +--> [ 99 | 2 | 3 ]      b ---^
 b ---+                        c ---> [ 99 | -1 | 3 ]   (separate)
```

## 6. Passing and returning arrays

A method gets a copy of the arrow (see Lesson 05), so it **can** change the caller's elements. It can also build and return a new array.

```java
import java.util.Arrays;

public class Main {
    static void doubleAll(int[] arr) {          // modifies caller's array
        for (int i = 0; i < arr.length; i++) arr[i] *= 2;
    }

    static int[] squares(int n) {               // returns a new array
        int[] res = new int[n];
        for (int i = 0; i < n; i++) res[i] = (i + 1) * (i + 1);
        return res;
    }

    public static void main(String[] args) {
        int[] a = {1, 2, 3};
        doubleAll(a);
        System.out.println(Arrays.toString(a));           // [2, 4, 6]
        System.out.println(Arrays.toString(squares(4)));  // [1, 4, 9, 16]
    }
}
```

## 7. `java.util.Arrays` essentials

```java
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[] a = {5, 2, 9, 1, 7};
        System.out.println(a);                    // [I@1b6d3586 (type@hash, varies; useless)
        System.out.println(Arrays.toString(a));   // [5, 2, 9, 1, 7]
        Arrays.sort(a);                           // ascending, in place
        System.out.println(Arrays.toString(a));   // [1, 2, 5, 7, 9]
        int[] mid = Arrays.copyOfRange(a, 1, 4);  // indices 1..3 (end exclusive)
        System.out.println(Arrays.toString(mid)); // [2, 5, 7]
        int[] f = new int[4];
        Arrays.fill(f, -1);                       // [-1, -1, -1, -1]
        System.out.println(Arrays.equals(new int[]{1, 2}, new int[]{1, 2})); // true
    }
}
```

## 8. Core problems

All snippets below are methods; drop them into `class Main` and call from `main`.

### Second largest (distinct), one pass
```java
static int secondLargest(int[] a) {
    int first = Integer.MIN_VALUE, second = Integer.MIN_VALUE;
    for (int x : a) {
        if (x > first) { second = first; first = x; }
        else if (x > second && x != first) second = x;
    }
    return second;   // stays MIN_VALUE if no second distinct value
}
// {12, 35, 1, 10, 35} -> 12
```

### Reverse in place (two pointers)
```java
static void reverse(int[] a) {
    int i = 0, j = a.length - 1;
    while (i < j) { int t = a[i]; a[i] = a[j]; a[j] = t; i++; j--; }
}
// {1,2,3,4,5} -> {5,4,3,2,1}
```

### Linear search
```java
static int indexOf(int[] a, int key) {
    for (int i = 0; i < a.length; i++) if (a[i] == key) return i;
    return -1;                                   // not found
}
```

### Count frequency (values in 0..1000)
```java
static void printFreq(int[] a) {
    int[] cnt = new int[1001];
    for (int x : a) cnt[x]++;
    for (int v = 0; v <= 1000; v++) if (cnt[v] > 0) System.out.println(v + " x" + cnt[v]);
}
```

### Rotate right by k (O(n), O(1) extra): reverse trick
Rotate `{1,2,3,4,5,6,7}` right by 3 gives `{5,6,7,1,2,3,4}`. Reverse all, then reverse first k, then the rest.
```
 start          1 2 3 4 5 6 7
 reverse all    7 6 5 4 3 2 1
 reverse [0,k)  5 6 7 | 4 3 2 1
 reverse [k,n)  5 6 7 | 1 2 3 4
```
```java
static void rev(int[] a, int i, int j) {        // reverse a[i..j]
    while (i < j) { int t = a[i]; a[i] = a[j]; a[j] = t; i++; j--; }
}
static void rotateRight(int[] a, int k) {
    int n = a.length;
    if (n == 0) return;                          // k % 0 would throw ArithmeticException
    k %= n;                                      // k may be > n
    rev(a, 0, n - 1);
    rev(a, 0, k - 1);
    rev(a, k, n - 1);
}
```

### Check sorted
```java
static boolean isSorted(int[] a) {
    for (int i = 0; i + 1 < a.length; i++) if (a[i] > a[i + 1]) return false;
    return true;
}
```

### Remove duplicates from a sorted array (in place, return new length)
```java
static int removeDups(int[] a) {
    if (a.length == 0) return 0;
    int w = 1;                                   // next write position
    for (int r = 1; r < a.length; r++) {
        if (a[r] != a[w - 1]) a[w++] = a[r];
    }
    return w;
}
// {1,1,2,2,2,3} -> length 3, first 3 elements {1,2,3}
```

### Move zeros to the end (keep order of non-zeros)
```java
static void moveZeros(int[] a) {
    int w = 0;
    for (int x : a) if (x != 0) a[w++] = x;
    while (w < a.length) a[w++] = 0;
}
// {0,1,0,3,12} -> {1,3,12,0,0}
```

### Merge two sorted arrays
```java
static int[] merge(int[] a, int[] b) {
    int[] res = new int[a.length + b.length];
    int i = 0, j = 0, k = 0;
    while (i < a.length && j < b.length) {
        if (a[i] <= b[j]) res[k++] = a[i++];
        else res[k++] = b[j++];
    }
    while (i < a.length) res[k++] = a[i++];      // leftovers
    while (j < b.length) res[k++] = b[j++];
    return res;
}
// {1,4,7} + {2,3,9,10} -> {1,2,3,4,7,9,10}
```

### Putting a few together
Paste `rev`, `rotateRight` and `removeDups` from above into this class:
```java
import java.util.Arrays;

public class Main {
    // ... rev, rotateRight, removeDups here ...

    public static void main(String[] args) {
        int[] a = {1, 2, 3, 4, 5, 6, 7};
        rotateRight(a, 10);                        // 10 % 7 = 3
        System.out.println(Arrays.toString(a));    // [5, 6, 7, 1, 2, 3, 4]
        int[] b = {1, 1, 2, 2, 2, 3};
        int len = removeDups(b);
        System.out.println(Arrays.toString(Arrays.copyOf(b, len)));  // [1, 2, 3]
    }
}
```

## ⚠️ Exam & interview traps

- **`length` vs `length()`:** arrays use `a.length`, strings use `s.length()`.
- **Off by one:** `for (int i = 0; i <= a.length; i++)` crashes. Use `<`.
- **Aliasing:** `int[] b = a;` is not a copy. Use `a.clone()` or `Arrays.copyOf(a, a.length)`.
- **Printing:** `System.out.println(a)` prints `[I@...`. Use `Arrays.toString(a)`.
- **Comparing:** `a == b` and `a.equals(b)` both compare references. Use `Arrays.equals(a, b)`.
- **Max init:** `int max = 0;` fails for all-negative arrays. Use `a[0]`.

## 🔁 Same thing in C++

| Task | Java | C++ |
|---|---|---|
| Create | `int[] a = new int[n];` (zeroed, `n` can be a variable) | `vector<int> a(n);` (zeroed); a local `int a[100];` is garbage, and `int a[n];` with variable `n` is only a GCC extension |
| Size | `a.length` | `a.size()` |
| Bad index | `ArrayIndexOutOfBoundsException` | undefined behaviour (silent) |
| `b = a` | alias (same array) | `vector` **copies** |
| Pass to function | reference copy, changes visible | `vector<int>` copies; use `vector<int>&` |
| Sort | `Arrays.sort(a)` | `sort(a.begin(), a.end())` |
| Fill | `Arrays.fill(a, -1)` | `fill(a.begin(), a.end(), -1)` |
| Print | `Arrays.toString(a)` | loop yourself |

## 🏋️ Practice

**1. Even/odd count.** Read n and n numbers; print how many are even and how many odd.
<details><summary>Solution</summary>

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int even = 0, odd = 0;
        for (int i = 0; i < n; i++) {
            if (sc.nextInt() % 2 == 0) even++; else odd++;
        }
        System.out.println(even + " " + odd);
    }
}
```
(`x % 2 == 0` works for negatives too; `x % 2 == 1` would miss `-3`.)
</details>

**2. Index of the maximum** (first occurrence).
<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        int[] a = {4, 9, 2, 9, 1};
        int best = 0;                       // > (not >=) keeps the FIRST max
        for (int i = 1; i < a.length; i++) if (a[i] > a[best]) best = i;
        System.out.println(best); // 1
    }
}
```
</details>

**3. Prefix sums.** Build `p` where `p[i] = a[0] + ... + a[i-1]`, then answer "sum of a[l..r]" as `p[r+1] - p[l]`.
<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        int[] a = {3, 1, 4, 1, 5, 9};
        long[] p = new long[a.length + 1];
        for (int i = 0; i < a.length; i++) p[i + 1] = p[i] + a[i];
        int l = 1, r = 4;
        System.out.println(p[r + 1] - p[l]); // 1+4+1+5 = 11
    }
}
```
</details>

**4. Missing number.** Array holds n-1 distinct numbers from 1..n. Find the missing one in O(n).
<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        int[] a = {1, 2, 4, 5, 6};
        int n = a.length + 1;
        long expected = (long) n * (n + 1) / 2;
        long sum = 0;
        for (int x : a) sum += x;
        System.out.println(expected - sum); // 3
    }
}
```
</details>

**5. Pair with target sum in a sorted array** (two pointers, O(n)). Print the pair or "none".
<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        int[] a = {1, 3, 4, 6, 8, 11};
        int target = 10;
        int i = 0, j = a.length - 1;
        boolean found = false;
        while (i < j) {
            int s = a[i] + a[j];
            if (s == target) { System.out.println(a[i] + " " + a[j]); found = true; break; }
            else if (s < target) i++;   // need bigger: move left pointer up
            else j--;                   // need smaller: move right pointer down
        }
        if (!found) System.out.println("none"); // prints "4 6"
    }
}
```
</details>

**6. Maximum subarray sum (Kadane).** `{-2,1,-3,4,-1,2,1,-5,4}` gives `6`.
<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        int[] a = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
        long best = a[0], cur = a[0];
        for (int i = 1; i < a.length; i++) {
            cur = Math.max(a[i], cur + a[i]);   // extend or start fresh
            best = Math.max(best, cur);
        }
        System.out.println(best); // 6
    }
}
```
</details>

## ✅ Checklist

- I can create arrays, state their default values, and read n elements with Scanner.
- I can choose between for and for-each and explain when for-each won't work.
- I can explain aliasing with a diagram and copy an array properly.
- I can pass arrays to methods, modify them, and return new ones.
- I can use `Arrays.toString`, `sort`, `fill`, `copyOf`, `copyOfRange`, `equals`.
- I can write reverse, rotate, remove-duplicates, move-zeros and merge from memory.

Next: [08 · 2D Arrays](08-2d-arrays.md)
