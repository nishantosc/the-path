# 05 · Functions and Recursion

**You'll be able to:** write static methods with parameters and return values, predict exactly what pass-by-value does to primitives and arrays, and write and trace recursive solutions.

## 1. Why functions?

A function (in Java: a **method**) packs a job into a named block you can reuse and test on its own. Exam code with methods is shorter, easier to debug, and easier to mark.

Until we reach classes and objects, every method we write is `static` and lives inside `Main`, next to `main`.

```java
public class Main {
    // return type  name   parameter list
    static int square(int x) {
        return x * x;
    }

    public static void main(String[] args) {
        int a = square(5);          // 5 is the argument
        System.out.println(a);              // 25
        System.out.println(square(a) + 1);  // 626
    }
}
```

**Parameter** = the variable in the method header (`x`). **Argument** = the value you pass in the call (`5`, `a`).

## 2. Return types and `void`

- A method with a return type **must** return a value of that type on every path.
- A `void` method returns nothing. It can still use a bare `return;` to stop early.

```java
public class Main {
    static boolean isEven(int n) { return n % 2 == 0; }

    static void printLine(int count) {
        if (count <= 0) return;     // early exit, no value
        for (int i = 0; i < count; i++) System.out.print("-");
        System.out.println();
    }

    public static void main(String[] args) {
        System.out.println(isEven(7));   // false
        printLine(5);                    // -----
    }
}
```

## 3. Pass-by-value (the big one)

Java is **always pass-by-value**. The callee receives a *copy* of what's in the argument variable.

- For a primitive (`int`, `double`, `char`, ...) the copy is the value itself.
- For an array or object, the variable holds a **reference** (an arrow to the heap). The callee gets a copy of the *arrow*, so both arrows point at the same array.

### 3a. Primitives: the callee can't change the caller's variable

```java
public class Main {
    static void addTen(int x) { x = x + 10; }   // changes the copy only

    public static void main(String[] args) {
        int n = 5;
        addTen(n);
        System.out.println(n);
    }
}
```
Prints `5`, because only the copy changed:
```
main's frame        addTen's frame
+-------+           +--------+
| n = 5 |  --copy-> | x = 5  |  then x = 15 (n untouched)
+-------+           +--------+
```

To get a new value back, **return** it: `n = addTen(n);` with `static int addTen(int x) { return x + 10; }`.

### 3b. Arrays: contents CAN change, but reassigning the parameter does not

```java
public class Main {
    static void setFirst(int[] arr) { arr[0] = 99; }  // follows the arrow: changes the shared array

    static void replace(int[] arr) {
        arr = new int[]{7, 7, 7};   // moves the local arrow only
        arr[0] = -1;
    }

    public static void main(String[] args) {
        int[] a = {1, 2, 3};
        setFirst(a);
        System.out.println(a[0]);   // 99
        replace(a);
        System.out.println(a[0]);   // still 99
    }
}
```

During `setFirst`:
```
 stack                      heap
 main:     a   ---+
                  +-----> [ 99 | 2 | 3 ]
 setFirst: arr ---+
```
During `replace`, after `arr = new int[]{7,7,7}`:
```
 main:     a   --------> [ 99 | 2 | 3 ]
 replace:  arr --------> [ -1 | 7 | 7 ]   (thrown away when replace ends)
```
Rule to memorise: **"Changing through the arrow is visible. Changing the arrow is not."**

A `String` parameter behaves like a primitive in practice: Strings can't be changed through the arrow (lesson 06), so `s = s + "!"` inside a method only moves the local arrow. Return the new String instead.

## 4. Method overloading

Same name, **different parameter list** (number or types). The compiler picks by the arguments. A different return type alone is NOT enough.

```java
public class Main {
    static int add(int a, int b)          { return a + b; }
    static int add(int a, int b, int c)   { return a + b + c; }
    static double add(double a, double b) { return a + b; }

    public static void main(String[] args) {
        System.out.println(add(2, 3) + " " + add(2, 3, 4) + " " + add(2.5, 1.0)); // 5 9 3.5
    }
}
```

## 5. Local scope

A variable exists only inside the `{ }` block where it was declared. Each call gets **fresh** locals; two methods can both have an `i` without clashing.

```java
public class Main {
    static int counter() { int count = 0; return ++count; }   // count is fresh every call

    public static void main(String[] args) {
        System.out.println(counter() + " " + counter());  // 1 1
        for (int i = 0; i < 2; i++) { int sq = i * i; }
        // System.out.println(i);   // compile error: i not in scope
    }
}
```

## 6. Recursion: a method that calls itself

Every recursive method needs two parts:
1. **Base case:** a small input you answer directly, with no further call.
2. **Recursive case:** solve the problem using the answer to a *smaller* version of itself.

Think: "If someone already solved size n-1 for me, how do I finish size n?" Every call must move closer to the base case.

### 6a. Factorial

`n! = n * (n-1)!`, and `0! = 1`.

```java
public class Main {
    static long fact(int n) {
        if (n == 0) return 1;            // base case
        return n * fact(n - 1);          // recursive case
    }

    public static void main(String[] args) {
        System.out.println(fact(4));    // 24
        System.out.println(fact(20));   // 2432902008176640000
    }
}
```
(`long` because `13!` already overflows `int`; `21!` overflows `long`.)

### 6b. Tracing the call stack

Each call gets its own **stack frame** with its own `n`. Calls pile up until the base case, then return values flow back down.

```
fact(4)                              returns 4 * 6  = 24
  └─ fact(3)                         returns 3 * 2  = 6
       └─ fact(2)                    returns 2 * 1  = 2
            └─ fact(1)               returns 1 * 1  = 1
                 └─ fact(0)          returns 1   (base case)

Stack at the deepest point:  [ main | fact 4 | fact 3 | fact 2 | fact 1 | fact 0 ]  <- top
```
On exams you'll often be asked "what does this print / return?" Draw this tree. It's never wasted time.

### 6c. Print 1..N and N..1: where you print matters

```java
public class Main {
    static void down(int n) {          // N..1
        if (n == 0) return;
        System.out.print(n + " ");      // print BEFORE the call
        down(n - 1);
    }

    static void up(int n) {            // 1..N
        if (n == 0) return;
        up(n - 1);                      // go deep first
        System.out.print(n + " ");      // print AFTER the call (on the way back)
    }

    public static void main(String[] args) {
        down(5);    // 5 4 3 2 1
        System.out.println();
        up(5);      // 1 2 3 4 5
    }
}
```
Work done **before** the recursive call happens on the way down. Work done **after** happens on the way back up, in reverse order.

### 6d. Fibonacci, and why naive recursion is slow

`fib(0)=0, fib(1)=1, fib(n)=fib(n-1)+fib(n-2)`.

```java
public class Main {
    static long fibSlow(int n) {
        if (n <= 1) return n;
        return fibSlow(n - 1) + fibSlow(n - 2);
    }

    static long[] memo = new long[91];  // 0 means "not computed yet"

    static long fibMemo(int n) {
        if (n <= 1) return n;
        if (memo[n] == 0) memo[n] = fibMemo(n - 1) + fibMemo(n - 2);
        return memo[n];
    }

    public static void main(String[] args) {
        System.out.println(fibSlow(10));   // 55
        System.out.println(fibMemo(90));   // 2880067194370816120
    }
}
```

The call tree of `fibSlow(5)` recomputes the same things again and again:
```
                  fib(5)
             /            \
         fib(4)           fib(3)
        /      \          /     \
    fib(3)   fib(2)    fib(2)  fib(1)
    /   \     /  \      /  \
 fib(2) f(1) f(1) f(0) f(1) f(0)
  / \
f(1) f(0)
```
`fib(3)` twice, `fib(2)` three times... The tree roughly doubles each level, so it's about **O(2^n)** (more precisely about 1.6^n). `fibSlow(50)` makes tens of billions of calls: far too slow. Memoization stores each answer once, giving **O(n)**.

### 6e. Sum of digits

Last digit is `n % 10`; the rest is `n / 10`.

```java
public class Main {
    static int digitSum(int n) {
        if (n < 10) return n;                  // single digit: base case
        return n % 10 + digitSum(n / 10);      // last digit + sum of the rest
    }

    public static void main(String[] args) {
        System.out.println(digitSum(4721));   // 14  (1 + 2 + 7 + 4)
    }
}
```

### 6f. Fast power: a^n in O(log n), with mod

Idea: `a^n = (a^(n/2))^2`, times an extra `a` if `n` is odd. Each call halves `n`, so only about log2(n) calls.

```java
public class Main {
    static final long MOD = 1_000_000_007L;

    static long power(long a, long n) {
        if (n == 0) return 1;                  // base case
        long half = power(a, n / 2);           // compute ONCE, reuse
        long result = half * half % MOD;
        if (n % 2 == 1) result = result * (a % MOD) % MOD;
        return result;
    }

    public static void main(String[] args) {
        System.out.println(power(2, 10));               // 1024
        System.out.println(power(3, 5));                // 243
        System.out.println(power(2, 1_000_000_000L));   // 140625001
    }
}
```

Why `long`? Values stay below MOD (about 10^9), so `half * half` is below 10^18, which fits in `long` (max about 9.2 * 10^18) but would overflow `int`.

Trap: writing `power(a, n/2) * power(a, n/2)` makes **two** calls per level and you're back to O(n).

### 6g. Palindrome check by recursion

Compare the outer characters, then recurse on the inside.

```java
public class Main {
    static boolean isPal(String s, int lo, int hi) {
        if (lo >= hi) return true;                         // 0 or 1 chars left
        if (s.charAt(lo) != s.charAt(hi)) return false;
        return isPal(s, lo + 1, hi - 1);
    }

    public static void main(String[] args) {
        String a = "racecar", b = "abca";
        System.out.println(isPal(a, 0, a.length() - 1));   // true
        System.out.println(isPal(b, 0, b.length() - 1));   // false
    }
}
```

Passing indices (instead of `substring`) avoids creating a new String on every call. Depth is about n/2.

### 6h. Missing base case → `StackOverflowError`

```java
public class Main {
    static int bad(int n) { return n + bad(n - 1); }   // no base case: never stops

    public static void main(String[] args) { System.out.println(bad(5)); }
}
```
Crashes with `Exception in thread "main" java.lang.StackOverflowError`.
Every call adds a frame, and the stack is small (often about 1 MB by default), so it fills up. Same thing happens if the base case exists but you never reach it, e.g. `fact(-1)` with `if (n == 0)`. Very deep but correct recursion (say depth 10^6) can also overflow, so for huge N prefer a loop.

## ⚠️ Exam & interview traps

- **"Java is pass-by-reference for objects."** Wrong. It passes a *copy of the reference*. `arr = new int[5];` inside a method never affects the caller; `arr[0] = 5;` does.
- **Missing return on some path** is a compile error: `static int sign(int x) { if (x > 0) return 1; else if (x < 0) return -1; }` (what if `x == 0`?).
- **Overloading by return type only** doesn't compile: `int f(int x)` and `double f(int x)` clash.
- **Double recursive call** in fast power: `power(a,n/2) * power(a,n/2)` is O(n), not O(log n).
- **Overflow:** `fact` in `int` is wrong from 13!; in power, `int * int` overflows before `% MOD` is applied. Use `long`.
- **Print order:** a print *after* the recursive call runs in reverse. Trace before you answer.

## 🔁 Same thing in C++

| Topic | Java | C++ |
|---|---|---|
| Free functions | none; use `static` methods in a class | `int sq(int x)` at top level |
| Change caller's int | impossible; return the value | `void f(int &x)` (reference) |
| Array param | `int[] a` (reference copy, knows `a.length`) | `int a[]` decays to pointer, pass size; or `vector<int>& v` |
| `vector` by value | n/a | `void f(vector<int> v)` copies the whole thing! Use `&` |
| Missing return | compile error | compiles (warning), undefined behaviour |
| Deep recursion | `StackOverflowError` | segfault / crash, no message |
| 64-bit type | `long` | `long long` |

## 🏋️ Practice

**1. Predict the output** (no computer):
```java
static void f(int x, int[] a) { x = 100; a[0] = 100; a = new int[]{5}; a[0] = 5; }
// in main: int x = 1; int[] a = {1}; f(x, a); System.out.println(x + " " + a[0]);
```
<details><summary>Solution</summary>

Prints `1 100`. `x` is a primitive copy. `a[0] = 100` changes the shared array. After `a = new int[]{5}`, the local `a` points to a new array, so `a[0] = 5` doesn't touch main's array.
</details>

**2. Count digits recursively.** `countDigits(90210)` returns `5`. Treat `0` as 1 digit.
<details><summary>Solution</summary>

```java
public class Main {
    static int countDigits(int n) {
        return n < 10 ? 1 : 1 + countDigits(n / 10);
    }

    public static void main(String[] args) {
        System.out.println(countDigits(90210) + " " + countDigits(0)); // 5 1
    }
}
```
</details>

**3. Recursive array sum.** `sum(int[] a, int i)` returns `a[i] + a[i+1] + ... + a[n-1]`.
<details><summary>Solution</summary>

```java
public class Main {
    static int sum(int[] a, int i) {
        if (i == a.length) return 0;          // empty suffix
        return a[i] + sum(a, i + 1);
    }

    public static void main(String[] args) {
        System.out.println(sum(new int[]{3, 1, 4, 1, 5}, 0)); // 14
    }
}
```
</details>

**4. GCD (Euclid).** `gcd(a, b) = gcd(b, a % b)`, `gcd(a, 0) = a`. Then print `lcm` of two numbers.
<details><summary>Solution</summary>

```java
public class Main {
    static long gcd(long a, long b) {
        return b == 0 ? a : gcd(b, a % b);
    }

    public static void main(String[] args) {
        long a = 12, b = 18;
        System.out.println(gcd(a, b));          // 6
        System.out.println(a / gcd(a, b) * b);  // 36 (divide first to avoid overflow)
    }
}
```
</details>

**5. Modular power from input.** Read `a`, `n`, `m` (up to 10^9, 10^18, 10^9) and print `a^n mod m`.
<details><summary>Solution</summary>

```java
import java.util.Scanner;

public class Main {
    static long power(long a, long n, long m) {     // recursion depth ~60 even for n = 10^18
        if (n == 0) return 1 % m;               // handles m == 1
        long half = power(a, n / 2, m);
        long res = half * half % m;
        if (n % 2 == 1) res = res * (a % m) % m;
        return res;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), n = sc.nextLong(), m = sc.nextLong();
        System.out.println(power(a, n, m));
    }
}
```
</details>

## ✅ Checklist

- I can explain why a method can change `arr[0]` but not `arr` itself or an `int` argument.
- I can overload a method and say why return type alone isn't enough.
- I can write a recursive method with a correct base case and draw its call stack.
- I can explain why naive Fibonacci is O(2^n) and fix it with memoization.
- I can write fast power with mod in O(log n) using `long`.

Next: [06 · Strings and StringBuilder](06-strings-and-stringbuilder.md)
