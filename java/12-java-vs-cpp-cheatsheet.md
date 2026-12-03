# 12 · Java vs C++ Cheatsheet

**You'll be able to:** switch between Java (uni exams) and C++ (competitive programming) without mixing up syntax or falling into the classic traps.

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

---

## 2. Side-by-side syntax

### Input / output

| Task | Java | C++ |
|---|---|---|
| read int | `sc.nextInt()` | `cin >> n;` |
| read long | `sc.nextLong()` | `long long x; cin >> x;` |
| read word | `sc.next()` | `string s; cin >> s;` |
| read line | `sc.nextLine()` | `getline(cin, s);` |
| print + newline | `System.out.println(x);` | `cout << x << '\n';` |
| print, no newline | `System.out.print(x + " ");` | `cout << x << ' ';` |
| formatted | `System.out.printf("%.2f%n", d);` | `cout << fixed << setprecision(2) << d;` |
| fast input | `BufferedReader` + `StringTokenizer` | `ios::sync_with_stdio(false); cin.tie(nullptr);` |
| fast output | `StringBuilder` / `PrintWriter` + `flush()` | `'\n'` instead of `endl` |

### Types and sizes

| | Java | C++ (typical judge) |
|---|---|---|
| 32-bit int | `int` | `int` |
| **64-bit int** | **`long`** | **`long long`** (`long` may be 32-bit!) |
| 64-bit literal | `5L` | `5LL` |
| decimal | `double` | `double` |
| char | `char` (16-bit, unsigned) | `char` (8-bit) |
| boolean | `boolean` (`true`/`false` only) | `bool` (ints convert to bool) |
| int limits | `Integer.MAX_VALUE`, `Integer.MIN_VALUE` | `INT_MAX`, `INT_MIN` |
| long limits | `Long.MAX_VALUE` | `LLONG_MAX` |
| cast | `(int) d`, `(long) a` | `(int) d`, `(long long) a` |
| unsigned | none | `unsigned int`, `unsigned long long` |

### Strings

| Task | Java | C++ |
|---|---|---|
| type | `String` (immutable) | `string` (mutable) |
| length | `s.length()` | `s.size()` / `s.length()` |
| char at i | `s.charAt(i)` | `s[i]` |
| change char | build new / `StringBuilder.setCharAt` | `s[i] = 'x';` |
| compare | `s.equals(t)`, `s.compareTo(t)` | `s == t`, `s < t` |
| substring | `s.substring(l, r)` (r **exclusive**) | `s.substr(pos, len)` (**length**!) |
| append | `sb.append(x)` | `s += x;` / `s.push_back(c);` (O(1) amortized) |
| to int | `Integer.parseInt(s)` | `stoi(s)`, `stoll(s)` |
| int to string | `String.valueOf(n)` / `"" + n` | `to_string(n)` |
| char digit to int | `c - '0'` | `c - '0'` |

### Arrays and dynamic arrays

| Task | Java | C++ |
|---|---|---|
| fixed array | `int[] a = new int[n];` (zeros) | `vector<int> a(n);` (zeros) / `int a[N];` (constant `N`) |
| length | `a.length` | `a.size()` (vector) |
| 2D | `int[][] g = new int[n][m];` | `vector<vector<int>> g(n, vector<int>(m));` |
| fill | `Arrays.fill(a, -1);` | `fill(a.begin(), a.end(), -1);` |
| print | `Arrays.toString(a)` | loop |
| dynamic | `ArrayList<Integer> v = new ArrayList<>();` | `vector<int> v;` |
| append | `v.add(x)` | `v.push_back(x)` |
| access | `v.get(i)`, `v.set(i, x)` | `v[i]`, `v[i] = x` |
| size | `v.size()` | `v.size()` |
| last | `v.get(v.size() - 1)` | `v.back()` |
| remove last | `v.remove(v.size() - 1)` | `v.pop_back()` |

### Maps and sets

| | Java | C++ |
|---|---|---|
| hash map (O(1) avg) | `HashMap<K, V>` | `unordered_map<K, V>` |
| sorted map (O(log n)) | `TreeMap<K, V>` | `map<K, V>` |
| hash set | `HashSet<T>` | `unordered_set<T>` |
| sorted set | `TreeSet<T>` | `set<T>` |
| insert / update | `m.put(k, v)` | `m[k] = v;` |
| count++ | `m.merge(k, 1, Integer::sum)` | `m[k]++;` |
| lookup | `m.getOrDefault(k, 0)` | `m.count(k) ? m[k] : 0` |
| has key | `m.containsKey(k)` | `m.count(k)` |
| iterate | `for (var e : m.entrySet()) e.getKey(), e.getValue()` | `for (auto& [k, v] : m)` |

### Sorting, min/max, math

| Task | Java | C++ |
|---|---|---|
| sort array | `Arrays.sort(a);` | `sort(a, a + n);` |
| sort list/vector | `Collections.sort(v);` | `sort(v.begin(), v.end());` |
| descending | `Collections.sort(v, Collections.reverseOrder());` | `sort(v.rbegin(), v.rend());` |
| custom | `Arrays.sort(iv, (x, y) -> Integer.compare(x[0], y[0]));` | `sort(v.begin(), v.end(), [](auto& x, auto& y){ return x[0] < y[0]; });` |
| reverse | `Collections.reverse(v);` | `reverse(v.begin(), v.end());` |
| min / max | `Math.min(a, b)`, `Math.max(a, b)` | `min(a, b)`, `max(a, b)` (same types!) |
| abs | `Math.abs(x)` | `abs(x)` |
| power | `Math.pow(a, b)` (returns double) | `pow(a, b)` (double) |
| sqrt | `Math.sqrt(x)` | `sqrt(x)` |

Comparator meaning differs: Java returns **negative/zero/positive**; C++ returns **bool** "x comes before y".

### Division and `%`

| | Java | C++ |
|---|---|---|
| `7 / 2` | `3` | `3` |
| `-7 / 2` | `-3` (truncates toward 0) | `-3` |
| `-7 % 3` | `-1` | `-1` |
| safe mod | `(a % m + m) % m` | `(a % m + m) % m` |
| `7 / 2.0` | `3.5` | `3.5` |
| divide by int 0 | `ArithmeticException` | undefined behaviour (often crash) |

### Passing to functions

| | Java | C++ |
|---|---|---|
| primitives | copy (always) | copy by default |
| objects / arrays | copy of the **reference**: method can modify the object | `vector<int> v` is a **full copy** |
| modify caller's int | not possible (return it, or use a 1-element array) | `void f(int& x)` |
| avoid copying a big vector | automatic (references) | `const vector<int>& v` |
| swap two ints in a function | can't | `swap(a, b)` / `int&` params |

### Memory and objects

| | Java | C++ |
|---|---|---|
| create object | `Point p = new Point(1, 2);` | `Point p(1, 2);` (stack) |
| heap | everything made with `new` | `new` (then `delete`), or smart pointers |
| cleanup | garbage collector | automatic at end of scope / `delete` |
| null | `null` -> `NullPointerException` | `nullptr` -> crash / UB |
| polymorphic call | instance methods are virtual by default (not `static`, `private` or `final` ones) | needs `virtual` + pointer/reference |

---

## 3. Ten bugs you'll make switching between them

**1. `==` on strings (Java).**
```java
String a = sc.next();            // user types "hi"
if (a == "hi")      { }          // compares references: usually false
if (a.equals("hi")) { }          // correct
```
In C++ `a == "hi"` is correct. Your C++ habit breaks Java.

**2. `int` overflow on sums/products (both).**
```java
int a = 100000, b = 100000;
long bad = a * b;                // overflow happens before widening
long ok  = 1L * a * b;           // C++: 1LL * a * b
```

**3. `long` is not 64-bit in C++.** Java `long` is always 64-bit. In C++ always write `long long`.

**4. `%` with negatives (both).**
```java
int r = -7 % 3;                  // -1, not 2
int fixed = ((-7 % 3) + 3) % 3;  // 2
```

**5. `char + int` gives an `int`.**
```java
char c = 'a';
System.out.println(c + 1);           // 98
System.out.println((char) (c + 1));  // b
System.out.println("" + c + 1);      // a1  (string concatenation)
```
C++ `cout << c + 1` also prints `98`. Cast when you want a char.

**6. Java Strings are immutable; C++ strings are not.**
```java
String s = "cat";
s.toUpperCase();                 // result thrown away
s = s.toUpperCase();             // correct: "CAT"
// s.charAt(0) = 'b';            // compile error
```
In C++ `s[0] = 'b';` works. In Java use `char[] arr = s.toCharArray();` or `StringBuilder`, then convert back.

**7. Out of bounds: exception vs silent garbage.**
```java
int[] a = new int[3];
a[3] = 5;                        // Java: ArrayIndexOutOfBoundsException (clear error)
```
In C++ `a[3] = 5;` is **undefined behaviour**: it may "work", print garbage, or crash later. Check bounds yourself.

**8. Forgetting `new` (Java).**
```java
int[] a;                         // only a reference, no array yet
// a[0] = 1;                     // compile error: not initialized
int[] b = new int[5];            // correct
ArrayList<Integer> v = null;
// v.add(1);                     // NullPointerException
```
In C++ `vector<int> v;` is a ready, empty vector; no `new` needed.

**9. Integer division.**
```java
int sum = 7, n = 2;
double avg1 = sum / n;           // 3.0  (int division first)
double avg2 = (double) sum / n;  // 3.5
```
Same in C++.

**10. `substring` vs `substr` arguments.**
```java
"abcdef".substring(1, 3)         // "bc"   (start, END exclusive)
```
```cpp
string("abcdef").substr(1, 3)    // "bcd"  (start, LENGTH)
```

**Bonus:** C++ `if (x = 5)` compiles (assignment!) and is always true; Java rejects it because `int` isn't `boolean`. And `Scanner`: after `nextInt()`, a following `nextLine()` returns the empty rest of the line; call an extra `sc.nextLine()` first.

---

## 4. Exam-day checklist (Java)

**Before you start writing**
- [ ] `import java.util.*;` for `Scanner`, `ArrayList`, `HashMap`, `Arrays`, `Collections`.
- [ ] Class name matches the file: `public class Main` lives in `Main.java`.
- [ ] `public static void main(String[] args)` spelled exactly.
- [ ] Helper methods called from `main` are `static`.

**While writing**
- [ ] Sums, products, prefix sums -> `long`. Products -> `1L * a * b`.
- [ ] Strings compared with `.equals`, `Integer`s from lists with `.equals` or unboxed.
- [ ] `ArrayList<Integer>`, not `ArrayList<int>`; `remove(Integer.valueOf(x))` to remove a value.
- [ ] Lengths: `arr.length`, `s.length()`, `list.size()`.
- [ ] Loops: `i < n`, not `i <= n` (off-by-one).
- [ ] Mod answers: reduce after every `+` and `*`; fix negatives with `(x % m + m) % m`.

**Before you submit: test the edge cases**
- [ ] Empty input / `n = 0` (does the loop or `arr[0]` crash?).
- [ ] `n = 1`.
- [ ] All negative numbers (Kadane, max with a `0` start is wrong).
- [ ] All equal elements / duplicates.
- [ ] Largest values (overflow?).
- [ ] Output format: spaces, newlines, exactly what was asked.

---

That's the whole crash course. Next, put it to work: [13 · Re-solve the syllabus in Java](13-resolve-in-java.md).
