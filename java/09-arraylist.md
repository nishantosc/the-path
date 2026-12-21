# 09 · ArrayList and 2D ArrayList

**You'll be able to:** use `ArrayList` and `ArrayList<ArrayList<Integer>>` fluently, avoid the classic `remove` and `==` traps, and explain how a list grows internally.

An `ArrayList` is Java's `vector`. If you've been writing `vector<int>` in C++ since d03, you already know what it's *for*: an array that grows as you add to it. The methods have different names (`add` instead of `push_back`, `get(i)` instead of `[i]`), and that's the easy part. The interesting part is that an `ArrayList` can't hold an `int` directly. It holds `Integer` *objects*, and that single design decision is behind the two most famous `ArrayList` exam traps: `remove(2)` removing the wrong thing, and `==` working for 100 but not for 1000. By the end of this lesson both will feel obvious.

## 1. Why ArrayList? And why `Integer`, not `int`?

An array has a **fixed size**: `new int[5]` is 5 forever. But often you don't know the size in advance. "Collect all the even numbers from the input" could give zero numbers or a million. You could guess a size and hope, or allocate the worst case and waste memory. An `ArrayList` is a **resizable array** that grows as you add, so you never have to guess.

Here's the catch. `ArrayList` is a *generic* class: you tell it the element type in angle brackets, like `ArrayList<String>`. And Java generics accept only **object types**, never primitives. So `ArrayList<int>` doesn't compile. To fill the gap, every primitive has a **wrapper class**, an object that holds one value: `int`→`Integer`, `long`→`Long`, `double`→`Double`, `char`→`Character`, `boolean`→`Boolean`.

Converting by hand would be miserable, so Java does it for you:

- **autoboxing**: `int` → `Integer`, for example when you call `list.add(5)`
- **unboxing**: `Integer` → `int`, for example when you write `int x = list.get(0);`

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

```text
[10, 20, 30]
3 20
```

`import java.util.ArrayList;` (or `import java.util.*;`) is required. The empty `<>` on the right (the "diamond") tells Java to copy the type from the left side. And unlike an array, a list prints its contents nicely with plain `println`.

Here's the picture worth keeping in your head. A C++ `vector<int>` stores the ints themselves, side by side. A Java `ArrayList<Integer>` stores **arrows to `Integer` objects**:

```text
 C++  vector<int>         [ 10 | 20 | 30 ]

 Java ArrayList<Integer>  [ o  | o  | o  ]
                            |    |    |
                           10   20   30     (each one an Integer object on the heap)
```

Most of the time autoboxing hides this completely. The traps in section 3 are the moments when it doesn't.

> **In one sentence:** an `ArrayList<Integer>` is a growable array of arrows to `Integer` objects, and autoboxing converts between `int` and `Integer` for you, until it doesn't.

You'll also often see the declaration written as `List<Integer> list = new ArrayList<>();`, especially in LeetCode solutions and exam papers. `List` is the general "list" type and `ArrayList` is one particular kind of list; lesson 11 explains why people write it that way. For now, treat the two as interchangeable: every method in this lesson works on both.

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

Don't try to memorise the costs column. Every one of them follows from the picture in section 5 (an array with spare room at the end), and once you've seen that, you can work them out on the spot.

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

```text
[1, 99, 8, 15] 8
true 3 -1
[1, 8, 15] size=3
true
```

Notice the difference between `add(1, 99)` and `set(0, 1)`: `add` **inserts**, making the list longer and pushing later elements right, while `set` **replaces** in place and the size stays the same. A bad index (`a.get(10)` on a size-3 list) throws `IndexOutOfBoundsException`. Unlike C++'s `v[10]`, which reads garbage, Java always checks.

**Coming from C++.** The translations: `push_back(x)` → `add(x)`, `v[i]` → `get(i)`, `v[i] = x` → `set(i, x)`, `v.insert(v.begin() + i, x)` → `add(i, x)`, `v.erase(v.begin() + i)` → `remove(i)`, `v.size()` → `size()`. There's no `[]` on an `ArrayList`: `list[0]` is a compile error.

## 3. Two traps: `remove` and `==`

### `remove(2)`: index or value?

`ArrayList<Integer>` has two methods named `remove` (overloading, from lesson 05). One takes an `int` index, `remove(int index)`. The other takes an object and removes the first element equal to it, `remove(Object o)`. So which one does `list.remove(2)` call?

The compiler picks the overload that matches the argument most directly. `2` is an `int`, and `remove(int)` takes an `int` as is, without any boxing. So `remove(2)` **always removes index 2**. To remove the *value* 2, hand it an object: `remove(Integer.valueOf(2))`.

> **Watch out:** on an `ArrayList<Integer>`, `remove(2)` removes **index** 2. To remove the value 2, write `remove(Integer.valueOf(2))`.

Picture the bug: you have a list of student IDs `[105, 3, 42]` and want to remove student 42. You write `ids.remove(42)` and get `IndexOutOfBoundsException: Index 42 out of bounds for length 3`. Or worse, with a long enough list, it silently removes whatever happens to be at position 42.

### `==` on `Integer`

Since the list holds `Integer` objects, `list.get(i) == list.get(j)` compares two **objects**, and `==` on objects compares references (lesson 06's String trap, in a new costume). So it asks "same object?", not "same value?".

Now the twist that makes this bug so sneaky. To save memory, Java keeps a **cache** of `Integer` objects for the small values **−128 to 127**. Autoboxing a value in that range hands back the shared cached object every time. Autoboxing a value outside it creates a brand-new object. So `==` "works" for small numbers, passes all your tests with small inputs, and silently breaks once the values grow.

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

```text
[10, 2, 2]
[10, 2]
true
false
true
true
```

The rule: compare `Integer`s from a list with **`.equals(...)`**, or unbox them into `int` variables first. Mixing is fine: `list.get(2) == 1000` compares values, because one side is a plain `int`, so Java unboxes the other side. The trap is only when **both** sides are `Integer`.

> **Remember:** two `Integer`s are compared with `.equals`, never `==`. `==` only looks right for −128..127, because those values come from a shared cache.

One more unboxing gotcha: an `Integer` variable can be `null` (an arrow to nothing), and unboxing `null` into an `int` throws `NullPointerException`. You'll meet this with `HashMap.get` in lesson 10.

## 4. Iterating, and removing while iterating

There are two ways to walk a list, and they mirror arrays exactly:

```java
for (int i = 0; i < a.size(); i++) System.out.print(a.get(i) + " ");  // when you need i
for (int x : a) System.out.print(x + " ");                            // read-only walk
```

Now suppose you want to remove all the even numbers. The natural thing to write is:

```java
for (int x : a) {
    if (x % 2 == 0) a.remove(Integer.valueOf(x));   // usually throws at runtime
}
```

This usually crashes with **`ConcurrentModificationException`**. Behind the scenes, a for-each over a list uses a hidden *iterator*, a little cursor that walks the list. The iterator remembers how many changes the list had when the loop started, and on every step it checks. If the list changed under it, by any route other than the iterator itself, it throws rather than risk skipping or repeating elements.

Sometimes it *doesn't* throw, which is worse. With `a = [1, 2, 3]`, removing the `2` (the second-to-last element) shrinks the list to size 2 just as the cursor reaches position 2. The cursor concludes "I'm at the end" and the loop stops: `3` is never visited, and there's no error. Never remove inside a for-each.

The plain index loop has its own trap. Going forwards, `for (int i = 0; i < a.size(); i++) if (...) a.remove(i);`, after `remove(i)` the next element slides left into index `i`, and then `i++` jumps right past it. On `[2, 4, 5]` you remove the 2, the 4 slides into index 0, `i` becomes 1, and the 4 survives.

Here are the correct ways:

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

```text
[1, 3, 5, 7]
[1, 3]
```

Why does backwards work? Removing index `i` only shifts the elements *after* `i`, and going backwards you've already finished with all of those. The ones you haven't looked at yet (indices below `i`) don't move. `removeIf` takes a condition (the `x -> x > 4` is a small inline function, a *lambda*: "given x, is x > 4?") and removes every element for which it's true, safely, in O(n).

Two more options. You can use the iterator explicitly and remove *through it*, which keeps it informed (this is the version some textbooks and exams expect):

```java
Iterator<Integer> it = a.iterator();          // needs import java.util.Iterator;
while (it.hasNext()) {
    if (it.next() % 2 == 0) it.remove();      // removes the element next() just returned
}
```

Or build a new list holding only the elements you keep. That's often the clearest of all, and it's O(n).

## 5. How it works inside

An `ArrayList` is not magic. Inside, it's a plain array (its **capacity**) plus a `size` counter saying how many slots are actually in use. Everything else follows from that.

```text
size = 3, capacity = 4
[ 7 | 2 | 9 | _ ]        add(5): fits, O(1)
[ 7 | 2 | 9 | 5 ]        add(1): full!
  1. allocate a bigger array (Java grows by 1.5x)
  2. copy every element over (O(n))
  3. put the new element in
[ 7 | 2 | 9 | 5 | 1 | _ ]
```

So most `add`s are O(1), but occasionally one costs O(n) for the copy. Why is it fair to call `add` "O(1)"? Because the capacity grows by a **factor**, the expensive copies get rarer and rarer as the list grows. Count the total work for n adds: the copies happened at sizes about n, n/1.5, n/1.5², ..., and that geometric series adds up to about 3n. So n adds cost O(n) in total, which is O(1) **amortized** per add: averaged over many operations, each is constant. (Textbooks often say "doubling", which is what C++'s `vector` usually does. Java uses 1.5×; it's the same idea and the same complexity, as you saw in d03.)

The same picture explains the slow operations. `add(i, x)` and `remove(i)` must **shift** everything after position `i` by one slot, so they cost O(n), and the worst case is the front:

```text
add(1, 99) on [7, 2, 9, 5]:
[7 | 2 | 9 | 5 | _ ]   shift 2, 9, 5 one step right
[7 | 99 | 2 | 9 | 5]
```

And `contains(x)` / `indexOf(x)` have no shortcut: they check elements one by one, O(n). **Appending is cheap; inserting, removing or searching anywhere else costs O(n).** If you find yourself calling `contains` inside a loop, that's an O(n²) algorithm, and lesson 10's `HashSet` is the fix.

A related exam trick: `new ArrayList<>(100)` sets the starting **capacity** to 100, but the **size** is still 0. The list is empty; calling `get(0)` on it throws `IndexOutOfBoundsException`. Capacity is room reserved behind the scenes; size is what's actually there.

> **Interview angle:** "Why is `add` O(1) if it sometimes copies the whole array?" Because capacity grows by a factor, so the copies get rarer as the list grows and n adds cost O(n) in total: amortized O(1) each. Saying "geometric growth" and "amortized" is what they listen for.

## 6. Sorting, reversing, converting, returning

The `java.util.Collections` class is to lists what `java.util.Arrays` is to arrays: a toolbox of ready-made operations.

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

```text
[1, 2, 4, 5]
[5, 4, 2, 1]
[5, 4, 2, 1]
[5, 4, 2, 1]
```

`Collections.sort` is O(n log n), like `Arrays.sort`. `Collections.max(list)` and `Collections.min(list)` are also handy (O(n) each).

A few conversion details that trip people up:

- **Quick list from fixed values:** `new ArrayList<>(Arrays.asList(3, 1, 2))`. Why the wrapping? `Arrays.asList` on its own returns a *fixed-size* list: you can `set` its elements, but `add` or `remove` throws `UnsupportedOperationException`. Copying it into a real `ArrayList` gives you one that can grow.
- **`Arrays.asList` does not convert an `int[]`.** Since generics can't hold primitives, `Arrays.asList(intArray)` treats the whole `int[]` as *one* object and gives you a `List<int[]>` with one element. So `List<Integer> l = Arrays.asList(intArray);` doesn't compile. Use a loop, like `fromArray` above. (It does work for an `Integer[]`.)
- **Passing a list to a method passes a copy of the reference** (lesson 05), so the method can modify the caller's list with `add`, `remove` and `set`. Re-pointing the parameter (`list = new ArrayList<>();`) inside the method doesn't affect the caller.

## 7. 2D ArrayList

`ArrayList<ArrayList<Integer>>` is a list whose elements are lists: a list of rows. It's the resizable version of the jagged `int[][]` from lesson 08, and the same "array of arrays" picture applies. Each row is its own list, so rows may have different lengths (**ragged**), and any row can grow on its own.

```text
grid
 +-- row 0 -> [1, 2, 3]
 +-- row 1 -> [4, 5]
 +-- row 2 -> [6]
```

Building one always follows the same rhythm: create the outer list, then for each row create a **new** inner list, fill it, and add it to the outer list.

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

```text
[[1, 2, 3], [4, 5], [6]]
4
1 2 99
4 5
6 100
```

`grid.get(i).get(j)` is the list version of `m[i][j]`: the first `get` fetches row `i` (a whole list), the second fetches element `j` of that row. And as with jagged arrays, the inner loop's bound is **this row's** size, `grid.get(i).size()`.

### The shared-row aliasing bug

Here's the bug that every Java student writes once. Create the row object **once**, outside the loop, and add it many times, and every "row" is the **same object**:

```java
ArrayList<ArrayList<Integer>> g = new ArrayList<>();
ArrayList<Integer> row = new ArrayList<>();
for (int i = 0; i < 3; i++) {
    row.add(i);
    g.add(row);              // the SAME reference, 3 times
}
System.out.println(g);       // [[0, 1, 2], [0, 1, 2], [0, 1, 2]]
```

```text
g -> [ref, ref, ref]
        \   |   /
         [0, 1, 2]     one list, three arrows
```

`g.add(row)` doesn't copy the list. It stores another arrow to the same one. Every later `row.add(i)` changes that single list, and all three arrows see the change. You expected `[[0], [0, 1], [0, 1, 2]]` and got three identical rows.

The fix: create `new ArrayList<>()` **inside** the loop, so each row is a separate object. Or, if you really want to snapshot a list as it is right now, add a copy: `g.add(new ArrayList<>(row));`.

**Coming from C++.** This bug doesn't exist in C++ in the same form, because `g.push_back(row)` on a `vector<vector<int>>` copies the row. And `vector<vector<int>> g(n, vector<int>(m))` creates `n` **independent** rows. In Java, anything you "add" is an arrow, so independence is your job.

## ⚠️ Exam & interview traps

- **`ArrayList<int>` doesn't compile.** Generics take only object types. Write `ArrayList<Integer>`, and autoboxing will convert for you.
- **`list.remove(3)` removes index 3.** You meant "remove the value 3" and either deleted the wrong element or got `IndexOutOfBoundsException`. An `int` argument picks `remove(int index)`. For the value, write `list.remove(Integer.valueOf(3))`.
- **`==` on two `Integer`s.** Your duplicate check `list.get(i) == list.get(j)` passes every small test, then fails on 1000, because only −128..127 are cached objects. Use `.equals`, or unbox into `int` variables first.
- **Removing in a for-each.** It usually throws `ConcurrentModificationException`, and when it doesn't, it silently skips elements. Loop backwards by index, use `removeIf`, or remove through an explicit `Iterator`.
- **`list.length` / `list.length()`.** Neither exists. It's `list.size()`. (Arrays: `arr.length`. Strings: `s.length()`.)
- **One row object, many rows.** Reusing a single row in a 2D list makes every row identical. Write `new ArrayList<>()` per row.

**Coming from C++.** Almost every trap above comes from the arrows. A C++ `vector<int>` stores real `int`s, so it has no boxing and no `==` trap, and copying is the default everywhere: assigning or `push_back`-ing a vector copies it. In Java, assume "arrow" unless you made a copy yourself.

## 🧪 Exam drill: predict, then check

**D1. Predict the output.**
```java
ArrayList<Integer> a = new ArrayList<>(Arrays.asList(5, 1, 7, 1));
a.remove(1);
a.remove(Integer.valueOf(1));
System.out.println(a);
```
<details><summary>Answer</summary>

`[5, 7]`. `remove(1)` removes **index** 1 (the first `1`), giving `[5, 7, 1]`. Then `remove(Integer.valueOf(1))` removes the first element equal to 1, the last one. (Same result by coincidence; with `[5, 9, 7, 1]`, the first call would remove the 9.)
</details>

**D2. Predict the output.**
```java
Integer p = 127, q = 127, r = 128, s = 128;
System.out.println((p == q) + " " + (r == s) + " " + r.equals(s));
```
<details><summary>Answer</summary>

`true false true`. Autoboxed values from −128 to 127 come from a shared cache, so `p` and `q` are the same object. 128 is outside the cache, so `r` and `s` are two different objects with the same value: `==` is false, `equals` is true.
</details>

**D3. Spot the bug.**
```java
ArrayList<Integer> list = new ArrayList<>(10);
for (int i = 0; i < 10; i++) list.set(i, i * i);
```
<details><summary>Answer</summary>

It throws `IndexOutOfBoundsException` on the first `set`. `new ArrayList<>(10)` reserves capacity for 10 elements, but the **size** is 0: there's no index 0 to replace yet. `set` only replaces existing elements. Use `list.add(i * i)` to append.
</details>

**D4. Predict the output.**
```java
ArrayList<Integer> a = new ArrayList<>(Arrays.asList(2, 4, 5, 6));
for (int i = 0; i < a.size(); i++)
    if (a.get(i) % 2 == 0) a.remove(i);
System.out.println(a);
```
<details><summary>Answer</summary>

`[4, 5]`. At `i = 0`, the 2 is removed and the 4 slides into index 0, but `i` moves on to 1, which is now the 5 (odd, kept). At `i = 2`, the 6 is removed. The 4 was skipped. Loop backwards, or use `a.removeIf(x -> x % 2 == 0)`, to get `[5]`.
</details>

**D5. Predict the output.**
```java
static void addOne(ArrayList<Integer> list) { list.add(1); list = new ArrayList<>(); list.add(2); }
// main: ArrayList<Integer> a = new ArrayList<>(); addOne(a); addOne(a); System.out.println(a);
```
<details><summary>Answer</summary>

`[1, 1]`. Each call adds 1 through the shared reference, so `a` sees it. Then the method re-points its local `list` at a new list, and the 2 goes into that one, which is thrown away. "Changing through the arrow is visible; changing the arrow is not," from lesson 05.
</details>

## 🏋️ Practice

Each solution is a method. Paste it into `class Main` (with `import java.util.*;`) and call it from `main`.

**1. Even numbers.** Given `int[] arr`, return an `ArrayList<Integer>` of its even numbers, in order. `{3, 8, 1, 6, 10, 7}` → `[8, 6, 10]`.

<details><summary>Hint</summary>

You don't know how many evens there are until you've looked. Which container saves you from having to know?
</details>
<details><summary>Solution</summary>

This is exactly the situation `ArrayList` exists for: walk the array once, and `add` each even number. Autoboxing turns each `int` into an `Integer` for you.

```java
static ArrayList<Integer> evens(int[] arr) {
    ArrayList<Integer> res = new ArrayList<>();
    for (int x : arr) if (x % 2 == 0) res.add(x);
    return res;
}
```
O(n) time: each `add` is amortized O(1).
</details>

**2. Frequency 1.** Given an `ArrayList<Integer>`, return the elements that appear exactly once, in order. `[4, 2, 4, 5, 2, 9]` → `[5, 9]`. Brute force O(n²) is fine.

<details><summary>Hint</summary>

For each element, count how many times it appears in the whole list. How must you compare two elements of an `ArrayList<Integer>`?
</details>
<details><summary>Solution</summary>

For each position `i`, count the positions `j` holding an equal value (that count includes `i` itself), and keep the element if the count is exactly 1. The comparison must be `.equals`: with `==`, this would work on the sample but fail on values above 127.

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
O(n²). With a `HashMap` (lesson 10) this becomes O(n).
</details>

**3. Even elements from every row.** Given a 2D ArrayList, return a 2D ArrayList where each row keeps only its even elements. `[[1, 2, 3, 4], [5, 7], [6]]` → `[[2, 4], [], [6]]`.

<details><summary>Hint</summary>

It's Practice 1 applied to each row. Where must the `new ArrayList<>()` for each result row go?
</details>
<details><summary>Solution</summary>

Walk the rows; for each one, build a fresh result row with only the evens, and add it to the answer, even if it's empty (the expected output keeps an empty row in the middle). The `new` sits *inside* the outer loop, which avoids the shared-row bug.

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
O(total number of elements).
</details>

**4. Unique elements across all rows.** Return one list of every distinct value in a 2D ArrayList, in first-seen order. `[[1, 2], [2, 3], [3, 4, 1]]` → `[1, 2, 3, 4]`.

<details><summary>Hint</summary>

Walk every element in reading order. When should an element be added to the answer?
</details>
<details><summary>Solution</summary>

Visit the elements row by row, and add a value only if the answer doesn't already contain it. Reading order guarantees first-seen order. `res.contains(x)` with an `int` argument autoboxes `x` and compares with `equals`, so it's safe.

```java
static ArrayList<Integer> distinct(ArrayList<ArrayList<Integer>> g) {
    ArrayList<Integer> res = new ArrayList<>();
    for (ArrayList<Integer> row : g)
        for (int x : row)
            if (!res.contains(x)) res.add(x);   // contains is O(n); a HashSet is O(1)
    return res;
}
```
O(N · D), where N is the total number of elements and D the number of distinct values, because each `contains` scans the answer list.
</details>

**5. Factors as a 2D list.** Given `int[] arr`, return a 2D list where row `i` holds all factors of `arr[i]` in increasing order. `{6, 7, 12}` → `[[1, 2, 3, 6], [1, 7], [1, 2, 3, 4, 6, 12]]`. Aim for O(√x) per number.

<details><summary>Hint</summary>

Factors come in pairs: if `d` divides `x`, so does `x / d`, and one of the two is at most √x. How far does `d` need to go? What happens when `x` is a perfect square?
</details>
<details><summary>Solution</summary>

Loop `d` while `d * d <= x`. Every time `d` divides `x`, you've found two factors at once, `d` and `x / d`. For a perfect square like 36, `d = 6` gives the pair (6, 6), so skip the duplicate. The pairs come out in a jumbled order (1, 12, 2, 6, 3, 4 for 12), so sort each row at the end.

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
O(√x) per number for the loop, plus a sort of the (small) factor list.
</details>

**6. Triplets with even sum.** Given `int[] arr`, return a 2D list of all triplets `[arr[i], arr[j], arr[k]]` with `i < j < k` and an even sum. `{1, 2, 3, 4}` → `[[1, 2, 3], [1, 3, 4]]`.

<details><summary>Hint</summary>

Three nested loops, each starting one past the previous index. What must be created fresh for every triplet you keep?
</details>
<details><summary>Solution</summary>

Starting `j` at `i + 1` and `k` at `j + 1` enumerates every triplet exactly once, in index order. For each one with an even sum, build a **new** three-element list and add it. Reusing one list here would bring back the shared-row bug.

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
O(n³) time. The output itself can have O(n³) triplets, so you can't do fundamentally better when you have to list them all.
</details>

## ✅ Checklist

- I can create, fill, change and print an `ArrayList<Integer>` with the core methods, and translate them from C++ `vector`.
- I can explain autoboxing, why `ArrayList<int>` fails, and draw the "arrows to Integer objects" picture.
- I can remove by index vs by value, and compare `Integer`s correctly (and explain the −128..127 cache).
- I can remove elements while looping without a `ConcurrentModificationException`, and explain why backwards works.
- I can explain why `add` at the end is amortized O(1) but inserting in the middle is O(n), and the difference between size and capacity.
- I can build a ragged 2D ArrayList without the shared-row bug.

## Where this leads

You now have a growable list and the 2D version of it, and you know which operations are cheap (appending, `get`, `set`) and which cost O(n) (inserting, removing, `contains`). Lesson 10 fixes that last one: `HashMap` and `HashSet` answer "have I seen this?" in O(1) on average, and it gathers everything else you need to write DSA solutions in Java without surprises.

Next: [10 · Java for DSA](10-java-for-dsa.md)
