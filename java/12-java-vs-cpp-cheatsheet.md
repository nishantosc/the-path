# 12 · Java vs C++ Cheatsheet

**You'll be able to:** switch between Java (uni exams) and C++ (competitive programming) without mixing up syntax or falling into the classic traps, because you'll know *why* each difference exists.

You're going to live in two languages for a while: C++ for contests and practice, Java for the uni exam. The danger isn't that you don't know Java. It's that your fingers know C++, and under exam pressure they'll type `s == "yes"` or `long` meaning 32 bits, and the code will compile and be wrong.

A list of differences is hard to remember. A list of differences *with reasons* is much easier, because most of them come from a handful of design decisions:

- **Java is safe by default.** It checks array bounds, forbids dangling pointers, and throws an exception instead of doing something undefined. C++ trusts you and never pays for a check you didn't ask for.
- **In Java, every object lives on the heap and variables hold references.** In C++, a variable *is* the object unless you ask for a pointer or reference.
- **Java has fixed type sizes on every machine.** C++ lets each platform pick some sizes.
- **Java puts everything inside classes,** so even `min` and `sqrt` live in a class (`Math.min`).

Keep these four in mind and most rows below will feel obvious.

> **In one sentence:** Java checks everything, stores every object behind a reference, fixes every type size, and puts everything in a class; almost every difference below follows from one of those.

Each table has a short "why" column; read it once properly, and on later visits you can skim just the Java column.

---

## 1. Program skeleton

```java
// Java: file MUST be Main.java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        System.out.println(n * 2);
    }
}
```

```cpp
// C++: any file name
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    cout << n * 2 << '\n';
    return 0;
}
```

Why the extra ceremony in Java? Because Java has no free-standing functions: everything, even `main`, must live inside a class. The JVM finds your program by looking for a `public static void main(String[] args)` in the class you name, and since a `public` class must sit in a file with the same name, the file must be `Main.java`. `static` is there because the JVM calls `main` before any object exists (lesson 11: a static method needs no `this`).

On the C++ side, the two lines after `main` are speed switches: they detach `cin`/`cout` from C's `stdio` and stop `cin` from flushing `cout` before every read. Java has no equivalent switch on `Scanner`; when input is large, you swap the reader itself (see the I/O table).

---

## 2. Side-by-side syntax

### Input / output

| Task | Java | C++ | Why it differs |
|---|---|---|---|
| read int | `sc.nextInt()` | `cin >> n;` | Java reads through a method that returns the value; C++ overloads `>>` to fill a variable. |
| read long | `sc.nextLong()` | `long long x; cin >> x;` | Java needs one method per type; C++ picks the right `>>` from the variable's type. |
| read word | `sc.next()` | `string s; cin >> s;` | Both stop at whitespace. |
| read line | `sc.nextLine()` | `getline(cin, s);` | Both read up to the newline; both have the "leftover newline" trap (section 3, bonus). |
| print + newline | `System.out.println(x);` | `cout << x << '\n';` | `System.out` is an object; `println` adds the newline for you. |
| print, no newline | `System.out.print(x + " ");` | `cout << x << ' ';` | In Java, `+` with a string builds text first, then prints once. |
| formatted | `System.out.printf("%.2f%n", d);` | `cout << fixed << setprecision(2) << d;` | Java borrowed C's `printf`; `%n` is the platform newline. |
| fast input | `BufferedReader` + `StringTokenizer` | `ios::sync_with_stdio(false); cin.tie(nullptr);` | `Scanner` parses with regular expressions, which is slow for 10⁵+ numbers. |
| fast output | `StringBuilder` / `PrintWriter` + `flush()` | `'\n'` instead of `endl` | Many small `println` calls are slow; build once, print once. `endl` forces a flush every line. |

### Types and sizes

| | Java | C++ (typical judge) | Why it differs |
|---|---|---|---|
| 32-bit int | `int` | `int` | Same in practice. |
| **64-bit int** | **`long`** | **`long long`** (`long` may be 32-bit!) | Java fixed every size by spec. C++ lets the platform choose: on Windows `long` is 32 bits. |
| 64-bit literal | `5L` | `5LL` | A plain `5` is an `int` in both; the suffix makes it 64-bit. |
| decimal | `double` | `double` | Same IEEE 64-bit floating point. |
| char | `char` (16-bit, unsigned) | `char` (8-bit) | Java was designed for Unicode text; C++ `char` is one byte. |
| boolean | `boolean` (`true`/`false` only) | `bool` (ints convert to bool) | Java refuses to treat numbers as truth values, to catch `if (x = 5)` bugs. |
| int limits | `Integer.MAX_VALUE`, `Integer.MIN_VALUE` | `INT_MAX`, `INT_MIN` | Java keeps constants inside the wrapper class `Integer`. |
| long limits | `Long.MAX_VALUE` | `LLONG_MAX` | Same idea, wrapper class `Long`. |
| cast | `(int) d`, `(long) a` | `(int) d`, `(long long) a` | Same syntax; both truncate a double toward zero. |
| unsigned | none | `unsigned int`, `unsigned long long` | Java's designers left unsigned types out to avoid signed/unsigned mixing bugs. |

### Strings

| Task | Java | C++ | Why it differs |
|---|---|---|---|
| type | `String` (immutable) | `string` (mutable) | Java strings are shared objects; making them unchangeable makes sharing safe. |
| length | `s.length()` | `s.size()` / `s.length()` | Method on the object in both; arrays in Java use `.length` with no brackets. |
| char at i | `s.charAt(i)` | `s[i]` | Java has no operator overloading, so `[]` only works on arrays. |
| change char | build new / `StringBuilder.setCharAt` | `s[i] = 'x';` | Immutability: a Java `String` can't be edited in place. |
| compare | `s.equals(t)`, `s.compareTo(t)` | `s == t`, `s < t` | Java `==` on objects compares references; C++ overloads `==` to compare contents. |
| substring | `s.substring(l, r)` (r **exclusive**) | `s.substr(pos, len)` (**length**!) | Two designs: Java takes a range `[l, r)`, C++ a start and a length. |
| append | `sb.append(x)` | `s += x;` / `s.push_back(c);` (O(1) amortized) | `s += x` on a Java `String` copies the whole string every time. |
| to int | `Integer.parseInt(s)` | `stoi(s)`, `stoll(s)` | Conversion lives in the wrapper class; use `Long.parseLong` for 64-bit. |
| int to string | `String.valueOf(n)` / `"" + n` | `to_string(n)` | `"" + n` works because `+` with a string converts the other side to text. |
| char digit to int | `c - '0'` | `c - '0'` | Same: chars are numbers underneath in both. |

### Arrays and dynamic arrays

| Task | Java | C++ | Why it differs |
|---|---|---|---|
| fixed array | `int[] a = new int[n];` (zeros) | `vector<int> a(n);` (zeros) / `int a[N];` (constant `N`) | Java arrays are heap objects, so the size can be any runtime value. |
| length | `a.length` | `a.size()` (vector) | `length` is a field of the array object, not a method: no `()`. |
| 2D | `int[][] g = new int[n][m];` | `vector<vector<int>> g(n, vector<int>(m));` | A Java 2D array is an array of references to row arrays, built in one line. |
| fill | `Arrays.fill(a, -1);` | `fill(a.begin(), a.end(), -1);` | Java's helpers live in the `Arrays` class; C++ works on iterator ranges. |
| print | `Arrays.toString(a)` | loop | Printing an array directly in Java gives something like `[I@1b6d3586` (the default `toString`). |
| dynamic | `ArrayList<Integer> v = new ArrayList<>();` | `vector<int> v;` | Java generics only hold objects, so `int` must be boxed as `Integer`. |
| append | `v.add(x)` | `v.push_back(x)` | Both O(1) amortized. |
| access | `v.get(i)`, `v.set(i, x)` | `v[i]`, `v[i] = x` | No operator overloading in Java, so no `[]` on lists. |
| size | `v.size()` | `v.size()` | Same name, at last. |
| last | `v.get(v.size() - 1)` | `v.back()` | `ArrayList` has no `back()` (Java 21 added `getLast()`, but don't rely on it in an exam). |
| remove last | `v.remove(v.size() - 1)` | `v.pop_back()` | Careful: `remove(int)` removes by index, `remove(Integer)` by value. |

### Maps and sets

| | Java | C++ | Why it differs |
|---|---|---|---|
| hash map (O(1) avg) | `HashMap<K, V>` | `unordered_map<K, V>` | Java names the implementation first; C++ names the property ("unordered"). |
| sorted map (O(log n)) | `TreeMap<K, V>` | `map<K, V>` | Both are balanced binary search trees. C++ made the sorted one the default `map`. |
| hash set | `HashSet<T>` | `unordered_set<T>` | Same split as the maps. |
| sorted set | `TreeSet<T>` | `set<T>` | Same split as the maps. |
| insert / update | `m.put(k, v)` | `m[k] = v;` | No `[]` in Java, so every operation is a named method. |
| count++ | `m.merge(k, 1, Integer::sum)` | `m[k]++;` | C++ `m[k]` creates a missing key with value 0; Java `get` returns `null` instead. |
| lookup | `m.getOrDefault(k, 0)` | `m.count(k) ? m[k] : 0` | Java's `get` on a missing key gives `null`, which crashes when unboxed to `int`. |
| has key | `m.containsKey(k)` | `m.count(k)` | `count` returns 0 or 1 for a map, which C++ treats as false/true. |
| iterate | `for (var e : m.entrySet()) e.getKey(), e.getValue()` | `for (auto& [k, v] : m)` | `var` needs Java 10+; the older spelling is `Map.Entry<K, V> e`. |

### Sorting, min/max, math

| Task | Java | C++ | Why it differs |
|---|---|---|---|
| sort array | `Arrays.sort(a);` | `sort(a, a + n);` | Java sorts a whole array object; C++ sorts any range you describe. |
| sort list/vector | `Collections.sort(v);` | `sort(v.begin(), v.end());` | Lists and arrays have separate helper classes in Java. |
| descending | `Collections.sort(v, Collections.reverseOrder());` | `sort(v.rbegin(), v.rend());` | `reverseOrder()` needs objects, so it doesn't work on an `int[]`; sort ascending and read backwards. |
| custom | `Arrays.sort(iv, (x, y) -> Integer.compare(x[0], y[0]));` | `sort(v.begin(), v.end(), [](auto& x, auto& y){ return x[0] < y[0]; });` | Java's comparator returns an int (negative, zero, positive); C++'s returns a bool. |
| reverse | `Collections.reverse(v);` | `reverse(v.begin(), v.end());` | Same idea, different home. |
| min / max | `Math.min(a, b)`, `Math.max(a, b)` | `min(a, b)`, `max(a, b)` (same types!) | C++ `min` is a template that needs both arguments of one type: `min(x, 0LL)` for a `long long x`. |
| abs | `Math.abs(x)` | `abs(x)` | `abs` of the most negative int overflows in both (Java hands back the same negative number). |
| power | `Math.pow(a, b)` (returns double) | `pow(a, b)` (double) | Both work in floating point, so big integer powers lose precision: multiply in a loop instead. |
| sqrt | `Math.sqrt(x)` | `sqrt(x)` | Returns a double in both. |

The comparator row deserves a sentence more, because it's the one you'll get wrong under pressure. A Java comparator answers "how do x and y compare?" with a number: negative means x first, positive means y first, zero means tie. A C++ comparator answers "must x come before y?" with true or false. Use `Integer.compare(x, y)` rather than `x - y` in Java: the subtraction overflows when the values are far apart and quietly sorts wrongly.

### Division and `%`

| | Java | C++ | Why it differs |
|---|---|---|---|
| `7 / 2` | `3` | `3` | Integer division drops the fraction in both. |
| `-7 / 2` | `-3` (truncates toward 0) | `-3` | Both truncate toward zero, not down to −4. |
| `-7 % 3` | `-1` | `-1` | `%` follows the dividend's sign in both, so it can be negative. |
| safe mod | `(a % m + m) % m` | `(a % m + m) % m` | Adding `m` lifts a negative remainder into `[0, m)`. |
| `7 / 2.0` | `3.5` | `3.5` | One double operand makes the whole division floating point. |
| divide by int 0 | `ArithmeticException` | undefined behaviour (often crash) | Java's safety-first rule: a clear error instead of anything-can-happen. |

### Passing to functions

| | Java | C++ | Why it differs |
|---|---|---|---|
| primitives | copy (always) | copy by default | Java has no `&` parameters at all. |
| objects / arrays | copy of the **reference**: method can modify the object | `vector<int> v` is a **full copy** | Java variables hold arrows, so only the arrow is copied (lesson 11). C++ variables hold the object itself. |
| modify caller's int | not possible (return it, or use a 1-element array) | `void f(int& x)` | No references to primitives in Java. |
| avoid copying a big vector | automatic (references) | `const vector<int>& v` | In C++ forgetting `&` silently copies 10⁵ elements per call. |
| swap two ints in a function | can't | `swap(a, b)` / `int&` params | Same reason: the method only gets copies of the numbers. |

### Memory and objects

| | Java | C++ | Why it differs |
|---|---|---|---|
| create object | `Point p = new Point(1, 2);` | `Point p(1, 2);` (stack) | Every Java object is created with `new` on the heap. |
| heap | everything made with `new` | `new` (then `delete`), or smart pointers | C++ lets you choose where each object lives. |
| cleanup | garbage collector | automatic at end of scope / `delete` | Java frees unreachable objects for you; C++ frees by scope. |
| null | `null` -> `NullPointerException` | `nullptr` -> crash / UB | Again: Java checks and throws, C++ trusts you. |
| polymorphic call | instance methods are virtual by default (not `static`, `private` or `final` ones) | needs `virtual` + pointer/reference | C++ makes you opt in so non-virtual calls stay as cheap as possible. |

---

## 3. Ten bugs you'll make switching between them

These are the mistakes that come from *habit*: code that's correct in one language and wrong in the other. For each one, picture yourself making it, because you will, once.

**1. `==` on strings (Java).** You read a word and check `if (a == "hi")`. Your C++ brain says that compares text, and in C++ it does. In Java, `String` is an object, so `==` asks "are these the same object in memory?". The string you read from input and the literal `"hi"` are two different objects, so the test is usually false even when the user typed hi.
```java
String a = sc.next();            // user types "hi"
if (a == "hi")      { }          // compares references: usually false
if (a.equals("hi")) { }          // correct
```
The same trap hides in `ArrayList<Integer>` and `HashMap` values: comparing two `Integer` objects with `==` happens to work for small values (Java caches −128 to 127) and then fails for big ones. Use `.equals`, or unbox to `int` first.

**2. `int` overflow on sums/products (both).** You compute `long bad = a * b;` and think the `long` on the left protects you. It doesn't: Java (and C++) evaluates `a * b` in the type of its operands, `int`, overflows *there*, and only then widens the already-wrong result.
```java
int a = 100000, b = 100000;
long bad = a * b;                // 1410065408: overflow happens before widening
long ok  = 1L * a * b;           // 10000000000. C++: 1LL * a * b
```
Starting with `1L` makes the first multiplication `long × int`, which is done in `long`, and everything after stays `long`.

**3. `long` is not 64-bit in C++.** You switch back to C++ and declare `long total;`. On a Linux judge it's 64 bits and you pass; on Windows (and some judges) it's 32 bits and you overflow. Java `long` is 64 bits everywhere by specification. In C++, always write `long long`.

**4. `%` with negatives (both).** You compute a hash or a "day of week" with `x % m` and use it as an array index. When `x` is negative, the result is negative too, and the index crashes.
```java
int r = -7 % 3;                  // -1, not 2
int fixed = ((-7 % 3) + 3) % 3;  // 2
```

**5. `char + int` gives an `int`.** You want the letter after `c` and print `c + 1`, expecting `b`. Arithmetic on a `char` promotes it to `int` first (chars are numbers underneath), so you get the code 98. Cast back to `char` for a letter. And once a `String` appears on the left, `+` means concatenation, which explains the third line.
```java
char c = 'a';
System.out.println(c + 1);           // 98
System.out.println((char) (c + 1));  // b
System.out.println("" + c + 1);      // a1  (string concatenation)
```
C++ `cout << c + 1` also prints `98`, for the same reason.

**6. Java Strings are immutable; C++ strings are not.** You call `s.toUpperCase();` and print `s`, and it's still lowercase. String methods can't change the string, so they *return a new one*, and you threw it away.
```java
String s = "cat";
s.toUpperCase();                 // result thrown away
s = s.toUpperCase();             // correct: "CAT"
// s.charAt(0) = 'b';            // compile error
```
In C++ `s[0] = 'b';` works. In Java, convert to `char[] arr = s.toCharArray();` or a `StringBuilder`, edit, and convert back with `new String(arr)` or `sb.toString()`.

**7. Out of bounds: exception vs silent garbage.** In Java, every array access is checked, so a wrong index stops the program with a clear message and a line number:
```java
int[] a = new int[3];
a[3] = 5;                        // Java: ArrayIndexOutOfBoundsException (clear error)
```
In C++, `a[3] = 5;` is **undefined behaviour**: it may "work", overwrite a neighbouring variable, print garbage, or crash much later in an unrelated place. That's the price of C++ not paying for checks. When a C++ program misbehaves mysteriously, suspect an index first.

**8. Forgetting `new` (Java).** In C++, `vector<int> v;` *is* a ready, empty vector. In Java, `int[] a;` or `ArrayList<Integer> v;` is only a variable that *could* hold an arrow; no object exists until `new` creates one.
```java
int[] a;                         // only a reference, no array yet
// a[0] = 1;                     // compile error: not initialized
int[] b = new int[5];            // correct
ArrayList<Integer> v = null;
// v.add(1);                     // NullPointerException
```

**9. Integer division.** You compute an average into a `double` and get `3.0` instead of `3.5`. The division `sum / n` happened between two ints, so the fraction was dropped *before* the result was stored in a double. Cast one operand first.
```java
int sum = 7, n = 2;
double avg1 = sum / n;           // 3.0  (int division first)
double avg2 = (double) sum / n;  // 3.5
```
Same in C++.

**10. `substring` vs `substr` arguments.** Both take two numbers, so muscle memory happily swaps them. Java's second argument is the **end index (exclusive)**; C++'s is the **length**.
```java
"abcdef".substring(1, 3)         // "bc"   (start, END exclusive)
```
```cpp
string("abcdef").substr(1, 3)    // "bcd"  (start, LENGTH)
```
A quick sanity check: in Java, `substring(l, r)` has length `r - l`.

> **Watch out:** the bugs that hurt most are the ones that compile in both languages: `==` on strings, `int` overflow, `%` on negatives and integer division. The compiler won't warn you; only the habit of checking will.

**Bonus 1:** C++ `if (x = 5)` compiles (it assigns, then tests 5, which is true), so it's always true. Java rejects it for an `int` because an `int` isn't a `boolean`. One of the few times the stricter language saves you.

**Bonus 2:** `Scanner`'s leftover newline. After `nextInt()`, the input position sits just *after the number* but *before the newline*. A following `nextLine()` reads the empty rest of that line and returns `""`. Call an extra `sc.nextLine()` to consume it first. (C++ has the identical trap with `cin >> n` followed by `getline`.)

---

## 4. Exam-day checklist (Java)

Read this the night before and once more in the first minute of the exam. Each item is here because it costs marks every year.

> **Remember:** under exam pressure, run this list top to bottom once before you hand in. It takes two minutes and catches the marks you'd otherwise lose to habit.

**Before you start writing**
- [ ] `import java.util.*;` for `Scanner`, `ArrayList`, `HashMap`, `Arrays`, `Collections`. Without it, every one of those names is "cannot find symbol".
- [ ] Class name matches the file: `public class Main` lives in `Main.java`.
- [ ] `public static void main(String[] args)` spelled exactly. A typo here compiles but the program won't start.
- [ ] Helper methods called from `main` are `static`, because `main` has no object to call instance methods on.

**While writing**
- [ ] Sums, products, prefix sums -> `long`. Products -> `1L * a * b`. Overflow is silent, so it won't warn you.
- [ ] Strings compared with `.equals`, `Integer`s from lists with `.equals` or unboxed. `==` compares references.
- [ ] `ArrayList<Integer>`, not `ArrayList<int>` (generics hold objects only); `remove(Integer.valueOf(x))` to remove a value, because `remove(x)` with an `int` removes by index.
- [ ] Lengths: `arr.length`, `s.length()`, `list.size()`. Three different spellings for historical reasons; mixing them is a compile error.
- [ ] Loops: `i < n`, not `i <= n` (off-by-one), since indices run `0` to `n - 1`.
- [ ] Mod answers: reduce after every `+` and `*`; fix negatives with `(x % m + m) % m`.

**Before you submit: test the edge cases**
- [ ] Empty input / `n = 0` (does the loop or `arr[0]` crash?).
- [ ] `n = 1` (do your "previous element" or two-pointer loops still make sense?).
- [ ] All negative numbers (Kadane, max with a `0` start is wrong).
- [ ] All equal elements / duplicates.
- [ ] Largest values (overflow?).
- [ ] Output format: spaces, newlines, exactly what was asked.

## Where this leads
With the differences mapped, the next step is practice: lesson 13 re-solves the uni syllabus problems in Java, using exactly the translation habits this page describes. Keep this page open for the first few of them, then try without it.

---

That's the whole crash course. Next, put it to work: [13 · Re-solve the syllabus in Java](13-resolve-in-java.md).
