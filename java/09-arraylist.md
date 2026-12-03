# 09 · ArrayList and 2D ArrayList

**You'll be able to:** use `ArrayList` and `ArrayList<ArrayList<Integer>>` fluently, avoid the classic `remove` and `==` traps, and explain how a list grows internally.

## 1. Why ArrayList? And why `Integer`, not `int`?

An array has a **fixed size**: `new int[5]` is 5 forever. Often you don't know the size in advance ("collect all the even numbers"). `ArrayList` is a **resizable array** that grows as you add.

Generics (`<...>`) accept only **objects**, never primitives, so every primitive has a **wrapper class**: `int`→`Integer`, `long`→`Long`, `double`→`Double`, `char`→`Character`, `boolean`→`Boolean`. `ArrayList<int>` does not compile.

Java converts between them for you:
- **autoboxing**: `int` → `Integer` (when you call `add(5)`)
- **unboxing**: `Integer` → `int` (when you write `int x = list.get(0);`)

```java
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> list = new ArrayList<>();
        list.add(10);             // autoboxing: 10 -> Integer
        list.add(20);
        list.add(30);
        int x = list.get(0);      // unboxing: Integer -> int
        System.out.println(list);            // lists print nicely
        System.out.println(list.size() + " " + x * 2);
    }
}
```

Output:
```
[10, 20, 30]
3 20
```

`import java.util.ArrayList;` (or `import java.util.*;`) is required.

## 2. The core methods

| Method | What it does | Cost |
|---|---|---|
| `add(x)` | append at the end | O(1) amortized |
| `add(i, x)` | insert at index `i`, shift the rest right | O(n) |
| `get(i)` / `set(i, x)` | read / replace element at `i` | O(1) |
| `remove(i)` | remove at index `i`, shift the rest left | O(n) |
| `size()` / `isEmpty()` | number of elements / `size() == 0` | O(1) |
| `contains(x)` / `indexOf(x)` | is `x` there? / first index of `x` or `-1` | O(n) |
| `clear()` | remove everything | O(n) |

```java
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> a = new ArrayList<>();
        a.add(4); a.add(8); a.add(15);   // [4, 8, 15]
        a.add(1, 99);                    // [4, 99, 8, 15]
        a.set(0, 1);                     // [1, 99, 8, 15]
        System.out.println(a + " " + a.get(2));
        System.out.println(a.contains(99) + " " + a.indexOf(15) + " " + a.indexOf(42));
        a.remove(1);                     // removes index 1 -> [1, 8, 15]
        System.out.println(a + " size=" + a.size());
        a.clear();
        System.out.println(a.isEmpty());
    }
}
```

Output:
```
[1, 99, 8, 15] 8
true 3 -1
[1, 8, 15] size=3
true
```

A bad index (`a.get(10)` on a size-3 list) throws `IndexOutOfBoundsException`.

## 3. Two traps: `remove` and `==`

**`remove` is overloaded.** `remove(2)` gets an `int`, so it removes **index 2**. `remove(Integer.valueOf(2))` gets an object, so it removes the first **value 2**.

**`==` on `Integer` compares references** (same object?), not values. Autoboxing reuses cached `Integer` objects from **-128 to 127** (by default), so `==` "works" for small numbers and silently breaks for bigger ones.

```java
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> a = new ArrayList<>();
        a.add(10); a.add(2); a.add(30); a.add(2);
        a.remove(2);                         // index 2 -> removes 30
        System.out.println(a);
        a.remove(Integer.valueOf(2));        // value 2 -> removes the first 2
        System.out.println(a);

        ArrayList<Integer> b = new ArrayList<>();
        b.add(100); b.add(100); b.add(1000); b.add(1000);
        System.out.println(b.get(0) == b.get(1));        // cached objects
        System.out.println(b.get(2) == b.get(3));        // two different objects!
        System.out.println(b.get(2).equals(b.get(3)));   // compares values
        int x = b.get(2), y = b.get(3);                  // unbox first
        System.out.println(x == y);
    }
}
```

Output:
```
[10, 2, 2]
[10, 2]
true
false
true
true
```

Rule: compare `Integer`s from a list with `.equals(...)`, or unbox into `int` first. (Mixing is fine: `list.get(2) == 1000` compares values, because one side is an `int`, so Java unboxes the other.)

## 4. Iterating, and removing while iterating

```java
for (int i = 0; i < a.size(); i++) System.out.print(a.get(i) + " ");  // when you need i
for (int x : a) System.out.print(x + " ");                            // read-only walk
```

Removing inside a for-each is a bug. Usually it throws **`ConcurrentModificationException`**: the for-each uses a hidden iterator, which notices the list changed under it.

```java
for (int x : a) {
    if (x % 2 == 0) a.remove(Integer.valueOf(x));   // usually throws at runtime
}
```

Sometimes it doesn't throw, which is worse. With `a = [1, 2, 3]`, removing the `2` (the second-to-last element) makes the loop stop early: `3` is never visited, and there's no error. Never remove inside a for-each.

Two correct ways:

```java
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> a = new ArrayList<>();
        for (int i = 1; i <= 8; i++) a.add(i);    // [1..8]

        // 1. Index loop going BACKWARDS
        for (int i = a.size() - 1; i >= 0; i--) {
            if (a.get(i) % 2 == 0) a.remove(i);
        }
        System.out.println(a);

        // 2. removeIf
        a.removeIf(x -> x > 4);
        System.out.println(a);
    }
}
```

Output:
```
[1, 3, 5, 7]
[1, 3]
```

A third option: build a new list holding only the elements you keep.

Why backwards? Going forwards, after `remove(i)` the next element slides into index `i`, and `i++` skips it.

## 5. How it works inside

An `ArrayList` is a normal array (its **capacity**) plus a `size` counter.

```
size = 3, capacity = 4
[ 7 | 2 | 9 | _ ]        add(5): fits, O(1)
[ 7 | 2 | 9 | 5 ]        add(1): full!
  1. allocate a bigger array (Java grows by 1.5x)
  2. copy every element over (O(n))
  3. put the new element in
[ 7 | 2 | 9 | 5 | 1 | _ ]
```

- Because capacity grows by a **factor**, copies get rarer as the list grows. n adds cost O(n) in total, so one `add` at the end is **amortized O(1)**. (Textbooks say "doubling"; 1.5x is the same idea and the same complexity.)
- `add(i, x)` and `remove(i)` must **shift** everything after `i`, so they are **O(n)**.

```
add(1, 99) on [7, 2, 9, 5]:
[7 | 2 | 9 | 5 | _ ]   shift 2, 9, 5 one step right
[7 | 99 | 2 | 9 | 5]
```

Appending is cheap. Inserting or removing near the front is expensive.

## 6. Sorting, reversing, converting, returning

```java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;

public class Main {
    static ArrayList<Integer> fromArray(int[] arr) {   // methods can return lists
        ArrayList<Integer> res = new ArrayList<>();
        for (int x : arr) res.add(x);
        return res;
    }

    public static void main(String[] args) {
        ArrayList<Integer> list = fromArray(new int[]{5, 1, 4, 2});
        Collections.sort(list);                              // ascending
        System.out.println(list);
        Collections.reverse(list);                           // reverse in place
        System.out.println(list);
        Collections.sort(list, Collections.reverseOrder());  // descending
        System.out.println(list);

        int[] back = new int[list.size()];                   // list -> array
        for (int i = 0; i < list.size(); i++) back[i] = list.get(i);
        System.out.println(Arrays.toString(back));
    }
}
```

Output:
```
[1, 2, 4, 5]
[5, 4, 2, 1]
[5, 4, 2, 1]
[5, 4, 2, 1]
```

- Quick list from fixed values: `new ArrayList<>(Arrays.asList(3, 1, 2))`. But `Arrays.asList` does **not** convert an `int[]`: `Arrays.asList(intArray)` is a `List<int[]>` holding one element (the array), so `List<Integer> l = Arrays.asList(intArray);` doesn't compile. Use a loop. (It does work for an `Integer[]`.)
- Passing a list to a method passes a copy of the **reference**, so the method can modify the caller's list.

## 7. 2D ArrayList

`ArrayList<ArrayList<Integer>>` is a list of rows, and each row is its own list. Rows may have different lengths (**ragged**).

```
grid
 +-- row 0 -> [1, 2, 3]
 +-- row 1 -> [4, 5]
 +-- row 2 -> [6]
```

```java
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<ArrayList<Integer>> grid = new ArrayList<>();
        int val = 1;
        for (int i = 0; i < 3; i++) {
            ArrayList<Integer> row = new ArrayList<>();   // a NEW row every time
            for (int j = 0; j <= 2 - i; j++) row.add(val++);
            grid.add(row);
        }
        System.out.println(grid);
        System.out.println(grid.get(1).get(0));    // row 1, column 0
        grid.get(0).set(2, 99);                    // change one cell
        grid.get(2).add(100);                      // grow one row

        for (int i = 0; i < grid.size(); i++) {
            for (int j = 0; j < grid.get(i).size(); j++) {
                System.out.print(grid.get(i).get(j) + " ");
            }
            System.out.println();
        }
    }
}
```

Output:
```
[[1, 2, 3], [4, 5], [6]]
4
1 2 99
4 5
6 100
```

### The shared-row aliasing bug

Create the row **once** and add it many times, and every "row" is the **same object**:

```java
ArrayList<ArrayList<Integer>> g = new ArrayList<>();
ArrayList<Integer> row = new ArrayList<>();
for (int i = 0; i < 3; i++) {
    row.add(i);
    g.add(row);              // the SAME reference, 3 times
}
System.out.println(g);       // [[0, 1, 2], [0, 1, 2], [0, 1, 2]]
```

```
g -> [ref, ref, ref]
        \   |   /
         [0, 1, 2]     one list, three arrows
```

Fix: create `new ArrayList<>()` **inside** the loop, or add a copy: `g.add(new ArrayList<>(row));`.

## ⚠️ Exam & interview traps

- `ArrayList<int>` doesn't compile. Use `ArrayList<Integer>`.
- `list.remove(3)` removes **index 3**. To remove the value 3: `list.remove(Integer.valueOf(3))`.
- `list.get(i) == list.get(j)` compares references: true for 100, false for 1000. Use `.equals` or unbox to `int`.
- Removing in a for-each usually throws `ConcurrentModificationException` (and otherwise silently skips elements). Loop backwards by index or use `removeIf`.
- It's `list.size()`, not `list.length` (arrays: `arr.length`, Strings: `s.length()`).
- Reusing one row object makes every row of a 2D list identical. Write `new ArrayList<>()` per row.

## 🔁 Same thing in C++

| Java | C++ |
|---|---|
| `ArrayList<Integer> a = new ArrayList<>();` | `vector<int> a;` |
| `a.add(x)` / `a.add(i, x)` | `a.push_back(x)` / `a.insert(a.begin() + i, x)` |
| `a.get(i)`, `a.set(i, x)` | `a[i]`, `a[i] = x` |
| `a.remove(i)` | `a.erase(a.begin() + i)` |
| `Collections.sort(a)` | `sort(a.begin(), a.end())` |
| `ArrayList<ArrayList<Integer>>` | `vector<vector<int>>` |
| bad index throws an exception | `a[i]` with a bad index is undefined behaviour |

C++ `vector<int>` stores real `int`s (no boxing, no `==` trap), and `vector<vector<int>> g(n, vector<int>(m))` creates **independent** rows.

## 🏋️ Practice

Each solution is a method. Paste it into `class Main` (with `import java.util.*;`) and call it from `main`.

**1. Even numbers.** Given `int[] arr`, return an `ArrayList<Integer>` of its even numbers, in order. `{3, 8, 1, 6, 10, 7}` → `[8, 6, 10]`.

<details><summary>Solution</summary>

```java
static ArrayList<Integer> evens(int[] arr) {
    ArrayList<Integer> res = new ArrayList<>();
    for (int x : arr) if (x % 2 == 0) res.add(x);
    return res;
}
```
</details>

**2. Frequency 1.** Given an `ArrayList<Integer>`, return the elements that appear exactly once, in order. `[4, 2, 4, 5, 2, 9]` → `[5, 9]`. Brute force O(n²) is fine.

<details><summary>Solution</summary>

```java
static ArrayList<Integer> onlyOnce(ArrayList<Integer> a) {
    ArrayList<Integer> res = new ArrayList<>();
    for (int i = 0; i < a.size(); i++) {
        int count = 0;
        for (int j = 0; j < a.size(); j++) {
            if (a.get(i).equals(a.get(j))) count++;   // .equals, not ==
        }
        if (count == 1) res.add(a.get(i));
    }
    return res;
}
```
With a `HashMap` (lesson 10) this becomes O(n).
</details>

**3. Even elements from every row.** Given a 2D ArrayList, return a 2D ArrayList where each row keeps only its even elements. `[[1, 2, 3, 4], [5, 7], [6]]` → `[[2, 4], [], [6]]`.

<details><summary>Solution</summary>

```java
static ArrayList<ArrayList<Integer>> evenRows(ArrayList<ArrayList<Integer>> g) {
    ArrayList<ArrayList<Integer>> res = new ArrayList<>();
    for (ArrayList<Integer> row : g) {
        ArrayList<Integer> r = new ArrayList<>();     // new row each time
        for (int x : row) if (x % 2 == 0) r.add(x);
        res.add(r);
    }
    return res;
}
```
</details>

**4. Unique elements across all rows.** Return one list of every distinct value in a 2D ArrayList, in first-seen order. `[[1, 2], [2, 3], [3, 4, 1]]` → `[1, 2, 3, 4]`.

<details><summary>Solution</summary>

```java
static ArrayList<Integer> distinct(ArrayList<ArrayList<Integer>> g) {
    ArrayList<Integer> res = new ArrayList<>();
    for (ArrayList<Integer> row : g)
        for (int x : row)
            if (!res.contains(x)) res.add(x);   // contains is O(n); a HashSet is O(1)
    return res;
}
```
</details>

**5. Factors as a 2D list.** Given `int[] arr`, return a 2D list where row `i` holds all factors of `arr[i]` in increasing order. `{6, 7, 12}` → `[[1, 2, 3, 6], [1, 7], [1, 2, 3, 4, 6, 12]]`. Aim for O(√x) per number.

<details><summary>Solution</summary>

```java
static ArrayList<ArrayList<Integer>> factors(int[] arr) {
    ArrayList<ArrayList<Integer>> res = new ArrayList<>();
    for (int x : arr) {
        ArrayList<Integer> row = new ArrayList<>();
        for (int d = 1; d * d <= x; d++) {
            if (x % d == 0) {
                row.add(d);
                if (d != x / d) row.add(x / d);   // the pair factor; skip duplicates for squares
            }
        }
        Collections.sort(row);
        res.add(row);
    }
    return res;
}
```
</details>

**6. Triplets with even sum.** Given `int[] arr`, return a 2D list of all triplets `[arr[i], arr[j], arr[k]]` with `i < j < k` and an even sum. `{1, 2, 3, 4}` → `[[1, 2, 3], [1, 3, 4]]`.

<details><summary>Solution</summary>

```java
static ArrayList<ArrayList<Integer>> evenTriplets(int[] a) {
    ArrayList<ArrayList<Integer>> res = new ArrayList<>();
    int n = a.length;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            for (int k = j + 1; k < n; k++)
                if ((a[i] + a[j] + a[k]) % 2 == 0) {
                    ArrayList<Integer> t = new ArrayList<>();   // new row per triplet
                    t.add(a[i]); t.add(a[j]); t.add(a[k]);
                    res.add(t);
                }
    return res;
}
```
O(n³) time. The output itself can have O(n³) triplets.
</details>

## ✅ Checklist

- I can create, fill, change and print an `ArrayList<Integer>` with the core methods.
- I can explain autoboxing and why `ArrayList<int>` fails.
- I can remove by index vs by value, and compare `Integer`s correctly.
- I can remove elements while looping without a `ConcurrentModificationException`.
- I can explain why `add` at the end is amortized O(1) but inserting in the middle is O(n).
- I can build a ragged 2D ArrayList without the shared-row bug.

Next: [10 · Java for DSA](10-java-for-dsa.md)
