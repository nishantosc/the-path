# 07 · 1D Arrays

**You'll be able to:** create, read, traverse, copy and pass arrays without aliasing bugs, use `java.util.Arrays`, and solve the classic lab problems in O(n).

Arrays are the workhorse of every DSA exam. Most questions are "here's an array, compute something about it", and most of the code you write will be loops over `a[i]`. The loops themselves are exactly what you know from C++. What's different in Java is what an array *is*: an object on the heap that you reach through a reference. That one fact explains why Java arrays know their own length, why a bad index crashes loudly instead of silently, why `b = a` doesn't copy anything, and why a method can change your array behind your back. Lesson 05 introduced the arrow picture; this lesson puts it to work.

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

Read `int[] a = new int[5];` in two halves. The right side, `new int[5]`, creates an array object with room for 5 ints **on the heap**. The left side, `int[] a`, declares a variable that holds a **reference** to it. So the picture is always:

```text
 stack            heap
 a  ---------->  [ 0 | 0 | 0 | 0 | 0 ]    length = 5
```

Notice the zeros. **Java never gives you garbage.** Every new array is filled with a default: `0` for numbers, `false` for booleans, the character with code 0 for `char`, and `null` (an arrow to nothing) for objects like `String`. In C++, a local `int a[5];` contains whatever bytes happened to be in memory, and forgetting to initialise it is a classic bug. In Java you can rely on the zeros: a counting array `new int[26]` is ready to use immediately.

A few more facts worth having straight:

- **The size can be any expression**, including a value you just read: `new int[n]`. (In C++, `int a[n]` with a variable `n` is only a compiler extension; that's why you used `vector`.) The size can even be 0. A negative size throws `NegativeArraySizeException`.
- **The size is fixed forever** once the array is created. If you need to grow, you make a new, bigger array and copy, or use `ArrayList` (lesson 09).
- **Valid indices are `0` to `length - 1`.**
- **`a.length` is a field, not a method**, so there are no parentheses. Strings are the opposite: `s.length()`. Exams love mixing these up, and so does your muscle memory.

> **Watch out:** arrays use `a.length` (a field, no parentheses), Strings use `s.length()` (a method), and lists (lesson 09) use `size()`. Mixing them up is a compile error.

The `{...}` shortcut only works in a declaration. `int[] b = {1, 2};` is fine, but later on `b = {3, 4};` doesn't compile. To point an existing variable at a new literal array, spell it out: `b = new int[]{3, 4};`. (Java also accepts the C-style `int a[] = new int[5];`, but `int[] a` is the normal style, and it reads better: "a is an int-array".)

> **In one sentence:** a Java array is an object on the heap that knows its own length, so every index is checked and a bad one crashes loudly instead of silently reading garbage.

## 2. Out of bounds

```java
public class Main {
    public static void main(String[] args) {
        int[] a = {1, 2, 3};
        for (int i = 0; i <= a.length; i++) System.out.println(a[i]);  // BUG: <= should be <
    }
}
```

This prints `1 2 3` (one per line) and then crashes:

```text
Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3
```

(The exact wording depends on your Java version; older versions print just the index, `3`.)

Because a Java array knows its own length, **every** access `a[i]` is checked against it. In C++ the same loop reads whatever lies past the end of the array, and the program might print garbage, crash later somewhere unrelated, or appear to work. Java turns that silent bug into an immediate, named crash, with the line number in the stack trace. When you see `ArrayIndexOutOfBoundsException`, look first at loop conditions (`<=` vs `<`) and at `i + 1` / `i - 1` accesses at the ends.

## 3. Reading N elements

Most labs give input as "first `n`, then `n` numbers". The pattern is always the same: read `n`, create the array with exactly that size, fill it in a loop.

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

Two small choices in that code deserve a sentence each. The sum is a `long` because n numbers up to 10⁹ can easily pass `int`'s 2.1 × 10⁹ limit. And `max` starts at `a[0]`, not at `0`. Why does that matter? Try the input `-5 -2 -9` with `max = 0`: no element is bigger than 0, so you'd print 0, which isn't even in the array. Starting from a real element (or from `Integer.MIN_VALUE`) means the first comparison is always fair.

## 4. for vs for-each

When you only need to *look at* every element, the for-each loop is shorter and impossible to get off-by-one:

```java
int[] a = {1, 2, 3};
for (int x : a) System.out.print(x + " ");   // read-only walk: nice and short
```

Read it as "for each `x` in `a`". On every step, Java copies the next element into the variable `x`. And that word *copies* is the key to when for-each **doesn't** work:

- You need the **index** (e.g. "print the positions of the max"). The loop never tells you where you are.
- You want to **modify** the array. Assigning to `x` changes only the copy.
- You need to walk **backwards**, skip elements, or compare **neighbours** (`a[i]` vs `a[i+1]`).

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

**Coming from C++.** This is the same as C++'s `for (int x : v)`, which also copies. The C++ fix is `for (int &x : v)`, but Java has no `&`, so there's no for-each that writes back. Use an index loop.

## 5. Arrays are references (aliasing)

Here's the scenario that catches people. You want a backup of your array before sorting it, so you write `int[] backup = a;`, sort `a`, and then discover that `backup` is sorted too.

The variable doesn't hold the array; it holds an arrow to it. So `int[] b = a;` copies the **arrow**, not the array. Now there's one array with two names, and a change through either name is visible through both. That's called **aliasing**.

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

```text
 after int[] b = a;            after int[] c = a.clone();
 a ---+                        a ---> [ 99 | 2 | 3 ]
      +--> [ 99 | 2 | 3 ]      b ---^
 b ---+                        c ---> [ 99 | -1 | 3 ]   (separate)
```

To get a real, independent copy, ask for one: `a.clone()` or `Arrays.copyOf(a, a.length)`. Both allocate a new array and copy the elements across, which costs O(n).

The same picture explains comparison. `a == c` asks "same arrow?", so two separate arrays with identical contents are *not* `==`. Surprisingly, `a.equals(c)` asks the same question for arrays (arrays don't override `equals`). To compare contents, use `Arrays.equals(a, c)`, which checks the lengths and then every element.

And it explains `final`. `final int[] a = {1, 2};` freezes the **arrow**, not the array: `a[0] = 5;` is allowed, but `a = new int[3];` is a compile error.

> **Remember:** `int[] b = a;` copies the arrow, not the array. For a real copy use `a.clone()` or `Arrays.copyOf(a, a.length)`, and compare contents with `Arrays.equals(a, b)`, never `==`.

**Coming from C++.** This is the opposite of `vector`. In C++, `vector<int> b = a;` copies all the elements, and `a == b` compares contents. In Java, `b = a` shares and `==` compares identity. If "Java array variable = pointer to the array" helps, use it: `int* b = a;` in C++ also shares.

## 6. Passing and returning arrays

Because a method receives a copy of the arrow (lesson 05), it can change the caller's elements. That's a feature when you want it, like a `doubleAll` method that updates in place. A method can also build a brand-new array and return the arrow to it, which is how you give back "a result array".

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

Passing an array costs O(1), however big it is, since only the arrow is copied. And because the array carries its own `length`, you never need the extra "size" parameter that C++ functions taking `int a[]` require.

## 7. `java.util.Arrays` essentials

`java.util.Arrays` is a toolbox of ready-made array operations. These six cover almost everything an exam needs:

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

Why does `println(a)` print `[I@1b6d3586`? `println` doesn't know how to show an array's contents, so it prints the default description of an object: its type (`[I` is Java's internal name for "array of int") and a hash code. It's useless for debugging; reach for `Arrays.toString(a)`.

`Arrays.sort` sorts **in place** in O(n log n), just like C++ `sort`. `copyOfRange(a, from, to)` follows the same end-exclusive rule as `substring` (lesson 06): you get indices `from` to `to - 1`, a total of `to - from` elements.

## 8. Core problems

These are the array problems that keep reappearing in labs and exams. Each one is written as a method; drop it into `class Main` and call it from `main`. More important than the code is the *idea* in the sentence before it, because that's what you'll need to rebuild it in an exam.

> **Uni angle:** markers usually want the O(n), O(1)-extra-space version of these (one pass, two pointers, read/write index). If you can state the idea in one sentence, you can rebuild the code under exam pressure.

### Second largest (distinct), one pass

The obvious approach is to sort and look at the second-to-last element, but that's O(n log n), and duplicates of the largest make it fiddly. Better: walk once and keep the top two seen so far. When a new value beats the champion, the old champion is demoted to runner-up. When it only beats the runner-up (and isn't a copy of the champion), it becomes the new runner-up.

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

Trace `{12, 35, 1, 10, 35}`: 12 becomes first; 35 beats it, so 12 drops to second; 1 and 10 beat neither; the second 35 equals `first`, and the `x != first` check stops it from becoming the runner-up. Answer: 12.

### Reverse in place (two pointers)

Put one pointer at each end, swap, and step both inward until they meet. Each swap fixes two positions at once, so it's n/2 swaps: O(n) time, O(1) extra space.

```java
static void reverse(int[] a) {
    int i = 0, j = a.length - 1;
    while (i < j) { int t = a[i]; a[i] = a[j]; a[j] = t; i++; j--; }
}
// {1,2,3,4,5} -> {5,4,3,2,1}
```

### Linear search

Look at each element in turn, and return the index the moment you find the key. If the loop finishes, the key isn't there, and the convention is to return −1 (an index that can't exist).

```java
static int indexOf(int[] a, int key) {
    for (int i = 0; i < a.length; i++) if (a[i] == key) return i;
    return -1;                                   // not found
}
```

### Count frequency (values in 0..1000)

When the values are small non-negative integers, the value itself can be an index into a counting array, the same trick as `freq[c - 'a']` in lesson 06.

```java
static void printFreq(int[] a) {
    int[] cnt = new int[1001];
    for (int x : a) cnt[x]++;
    for (int v = 0; v <= 1000; v++) if (cnt[v] > 0) System.out.println(v + " x" + cnt[v]);
}
```

### Rotate right by k (O(n), O(1) extra): reverse trick

Rotating `{1,2,3,4,5,6,7}` right by 3 gives `{5,6,7,1,2,3,4}`: the last 3 elements move to the front. The easy way uses a second array (`res[(i + k) % n] = a[i]`). Can we do it in place? Look at the answer: it's the last k elements, then the first n − k, each still in their original order. Reversing the whole array puts the right *blocks* in the right places, but each block comes out backwards. So reverse each block again to fix it.

```text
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

Two guard lines: rotating by n changes nothing, so rotating by k is the same as rotating by `k % n` (rotating 7 elements by 10 is the same as by 3). And for an empty array, `k % 0` would throw, so return first.

### Check sorted

An array is sorted if every element is at most its right-hand neighbour. Notice the loop condition `i + 1 < a.length`: we compare `a[i]` with `a[i + 1]`, so the last valid `i` is `length - 2`.

```java
static boolean isSorted(int[] a) {
    for (int i = 0; i + 1 < a.length; i++) if (a[i] > a[i + 1]) return false;
    return true;
}
```

### Remove duplicates from a sorted array (in place, return new length)

In a sorted array, duplicates sit next to each other. Use two indices: `r` **reads** every element, and `w` marks where the next *kept* element will be **written**. The invariant is that `a[0..w-1]` always holds the distinct values seen so far. A value is new exactly when it differs from the last one kept, `a[w - 1]`.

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

Why return a length instead of a new array? The array's size can't change, so the method packs the answers into the front and tells you how many there are. Whatever sits after position `w` is leftover junk.

### Move zeros to the end (keep order of non-zeros)

The same read/write idea. Copy every non-zero value to the write position, in order, then fill the rest with zeros.

```java
static void moveZeros(int[] a) {
    int w = 0;
    for (int x : a) if (x != 0) a[w++] = x;
    while (w < a.length) a[w++] = 0;
}
// {0,1,0,3,12} -> {1,3,12,0,0}
```

### Merge two sorted arrays

Think of two sorted piles of cards, face up. The smallest card overall is on top of one of the two piles, so compare the two tops, take the smaller, and repeat. When one pile runs out, the rest of the other pile is already in order: copy it over. Each step places one element, so it's O(n + m). This is the heart of merge sort.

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

- **`length` vs `length()`.** You type `a.length()` on an array out of String habit and get a compile error ("cannot find symbol"). Arrays have a *field*, `a.length`; Strings have a *method*, `s.length()`; and lists (lesson 09) have `size()`.
- **Off by one.** `for (int i = 0; i <= a.length; i++)` runs one step too far and crashes on `a[a.length]`. The last valid index is `length - 1`, so the condition is `<`.
- **Aliasing.** You "back up" an array with `int[] b = a;`, change `a`, and the backup changes too, because it's the same array under two names. Copy with `a.clone()` or `Arrays.copyOf(a, a.length)`.
- **Printing.** `System.out.println(a)` prints something like `[I@1b6d3586`, the array's type and hash, not its contents. Use `Arrays.toString(a)`.
- **Comparing.** Two arrays with identical contents: `a == b` and `a.equals(b)` are both `false`, because both compare arrows. Use `Arrays.equals(a, b)`.
- **Max init.** `int max = 0;` works on every test you try, until the input is all negative and the answer comes out as 0. Start from `a[0]` or `Integer.MIN_VALUE`.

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

## 🧪 Exam drill: predict, then check

**D1. Predict the output.**
```java
int[] a = {1, 2, 3};
int[] b = a;
a = new int[]{7, 8, 9};
b[0] = 100;
System.out.println(a[0] + " " + b[0]);
```
<details><summary>Answer</summary>

`7 100`. After `b = a`, both arrows point at `{1, 2, 3}`. Then `a` is re-pointed at a brand-new array `{7, 8, 9}`, but `b` still points at the old one. So `b[0] = 100` changes the old array, and `a[0]` is 7. Drawing the two arrows is the fastest way to get these right.
</details>

**D2. Predict the output.**
```java
static void zap(int[] arr) { arr[0] = 0; arr = new int[3]; arr[1] = 5; }
// main:
int[] x = {4, 4, 4};
zap(x);
System.out.println(Arrays.toString(x));
```
<details><summary>Answer</summary>

`[0, 4, 4]`. `arr[0] = 0` goes through the shared arrow and changes `x`. After `arr = new int[3]`, the method's arrow points at a new array, so `arr[1] = 5` doesn't touch `x` (the rule from lesson 05).
</details>

**D3. Spot the bugs.** This should print the largest element.
```java
int[] a = {-4, -9, -1};
int max = 0;
for (int i = 1; i <= a.length; i++)
    if (a[i] > max) max = a[i];
System.out.println(max);
```
<details><summary>Answer</summary>

Two bugs. First, `i <= a.length` reaches `a[3]` and throws `ArrayIndexOutOfBoundsException`. Second, even with `<`, starting `max` at 0 would print 0 for this all-negative array. Fix: `int max = a[0];` and `for (int i = 1; i < a.length; i++)`. Starting the loop at 1 is fine once `max` already holds `a[0]`. The correct output is `-1`.
</details>

**D4. Does it compile?**
```java
int[] a;
a = {1, 2, 3};
```
<details><summary>Answer</summary>

No. The `{...}` shortcut is only allowed in the declaration itself. Write `int[] a = {1, 2, 3};` or `a = new int[]{1, 2, 3};`.
</details>

**D5. Predict the output.**
```java
int[] a = {3, 1, 2};
int[] b = a.clone();
Arrays.sort(b);
System.out.println(a[0] + " " + b[0] + " " + (a == b) + " " + Arrays.equals(a, b));
```
<details><summary>Answer</summary>

`3 1 false false`. `clone()` made a separate array, so sorting `b` leaves `a` alone. They're different objects (`==` is false), and their contents now differ too (`[3, 1, 2]` vs `[1, 2, 3]`).
</details>

## 🏋️ Practice

**1. Even/odd count.** Read n and n numbers; print how many are even and how many odd.

<details><summary>Hint</summary>

Do you even need to store the numbers? And what is `-3 % 2` in Java?
</details>
<details><summary>Solution</summary>

We only need two counters, so each number can be checked the moment it's read: no array needed. The subtle part is the test. In Java, `%` keeps the sign of the left side, so `-3 % 2` is `-1`, not `1`. Testing `x % 2 == 0` for even is safe for negatives, and everything else is odd.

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
(`x % 2 == 1` as the odd test would miss `-3`.) O(n) time, O(1) space.
</details>

**2. Index of the maximum** (first occurrence).

<details><summary>Hint</summary>

Keep the *index* of the best so far rather than its value. Which comparison, `>` or `>=`, keeps the first max when there's a tie?
</details>
<details><summary>Solution</summary>

Store `best` as an index and compare `a[i]` with `a[best]`. A later equal value must not replace it, so use strict `>`. (With `>=` you'd get the *last* occurrence, which is the answer to a different question.)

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
O(n).
</details>

**3. Prefix sums.** Build `p` where `p[i] = a[0] + ... + a[i-1]`, then answer "sum of a[l..r]" as `p[r+1] - p[l]`.

<details><summary>Hint</summary>

This is d04 in Java. Why is `p` one longer than `a`? What type should it be?
</details>
<details><summary>Solution</summary>

`p[i]` is "the sum of the first i elements", so `p[0] = 0` and each next entry adds one more element. The sum of `a[l..r]` is everything up to `r` minus everything before `l`: `p[r+1] - p[l]`. The extra slot at the front means `l = 0` needs no special case. Use `long` because sums of many large values overflow `int`.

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
O(n) to build, O(1) per query.
</details>

**4. Missing number.** Array holds n-1 distinct numbers from 1..n. Find the missing one in O(n).

<details><summary>Hint</summary>

You know exactly what the sum of 1..n *should* be. What does the actual sum tell you?
</details>
<details><summary>Solution</summary>

The full set 1..n sums to `n(n+1)/2`. The array has everything except one number, so the difference between the expected sum and the actual sum is exactly the missing number. Compute `n * (n + 1)` in `long`: for n around 10⁵, the product is about 10¹⁰ and would overflow `int`.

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
O(n) time, O(1) space.
</details>

**5. Pair with target sum in a sorted array** (two pointers, O(n)). Print the pair or "none".

<details><summary>Hint</summary>

Start with the smallest and the largest element. If their sum is too small, which pointer should move so the sum can grow? Why can you safely throw that element away?
</details>
<details><summary>Solution</summary>

Put `i` at the start and `j` at the end. If `a[i] + a[j]` is too small, then `a[i]` paired with *anything* is too small (`a[j]` is the biggest available), so `a[i]` can be discarded: `i++`. If the sum is too big, `a[j]` paired with anything is too big: `j--`. Each step discards one element, so it's O(n) instead of the O(n²) of trying every pair.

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
Trace: 1+11 = 12 too big, so j--; 1+8 = 9 too small, so i++; 3+8 = 11 too big, so j--; 3+6 = 9 too small, so i++; 4+6 = 10, found.
</details>

**6. Maximum subarray sum (Kadane).** `{-2,1,-3,4,-1,2,1,-5,4}` gives `6`.

<details><summary>Hint</summary>

This is d08 in Java. At each position, the best subarray *ending here* either extends the best one ending at the previous position, or starts fresh. When is starting fresh better?
</details>
<details><summary>Solution</summary>

`cur` is the best sum of a subarray that ends exactly at `i`. Either we extend the previous one (`cur + a[i]`) or start a new one at `i` (`a[i]` alone), whichever is bigger. Starting fresh wins exactly when the previous `cur` was negative, since carrying a negative sum only hurts. `best` remembers the largest `cur` seen. Starting both at `a[0]` makes all-negative arrays work.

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
O(n) time, O(1) space. The winning subarray is `4, -1, 2, 1`.
</details>

## ✅ Checklist

- I can create arrays, state their default values, and read n elements with Scanner.
- I can draw the stack-and-heap picture for an array variable.
- I can choose between for and for-each and explain when for-each won't work.
- I can explain aliasing with a diagram, copy an array properly, and compare arrays with `Arrays.equals`.
- I can pass arrays to methods, modify them, and return new ones.
- I can use `Arrays.toString`, `sort`, `fill`, `copyOf`, `copyOfRange`, `equals`.
- I can write reverse, rotate, remove-duplicates, move-zeros and merge from memory, and say the idea behind each in one sentence.

## Where this leads

You can now create, copy, pass and process one-dimensional arrays without being surprised by the arrow underneath. Lesson 08 adds a second dimension, and the picture gets one level deeper: a 2D array in Java is an array of arrows to row arrays, which is what makes jagged arrays possible and a whole new aliasing bug, too.

Next: [08 · 2D Arrays](08-2d-arrays.md)
