# 05 · Functions and Recursion

**You'll be able to:** write static methods with parameters and return values, predict exactly what a method can and can't do to the caller's variables (primitives *and* arrays), and write and trace recursive solutions the way an exam expects.

You already know functions and recursion from C++ (recursion was d12). So this lesson isn't about learning the ideas again. It's about two things. First, the small differences in how Java writes methods. Second, and much more important, the one question that turns up on nearly every Java exam in some disguise: *"after this method returns, what are the caller's variables?"* If you get the mental model in section 3 right, a whole family of exam questions becomes free marks.

## 1. Why functions?

A function packs a job into a named block that you can reuse, test on its own, and reason about in isolation. That last part matters more than it sounds. When an exam program is split into methods, you can check `isPrime` once and then *trust* it everywhere, instead of re-reading the same loop five times. Markers like it too: a solution built from small, well-named methods is easier to give marks to.

In Java a function is called a **method**, and there's one big structural difference from C++: **there are no free functions.** Every method lives inside a class. Until we reach classes and objects (lesson 11), every method we write is `static` and sits inside `Main`, right next to `main`. For now, read `static` as "this method belongs to the program itself, so you can call it directly from `main` without creating any object first."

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

Two words that exams use precisely: the **parameter** is the variable in the method header (`x`), and the **argument** is the value you pass in the call (`5`, then `a`). The parameter is a brand-new variable that gets *initialized from* the argument. Hold on to that sentence; section 3 is built on it.

**Coming from C++.** In C++ you had to declare a function before using it, or write a prototype at the top. Java doesn't care about order inside a class: `main` can call a method defined further down, and two methods can call each other in any order. One less thing to get wrong in an exam.

## 2. Return types and `void`

A method's return type is a promise. If the header says `int`, then **every path** through the method must end in a `return` of an `int`. A `void` method promises nothing back. It can still use a bare `return;` to stop early, which is handy for guard checks at the top.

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

Here's where Java is stricter than C++, and it's in your favour. Look at this:

```java
static int sign(int x) {
    if (x > 0) return 1;
    else if (x < 0) return -1;
}   // what if x == 0?
```

In C++ this compiles with at most a warning, and calling `sign(0)` is undefined behaviour: you get whatever garbage happens to be lying around. Java refuses to compile it at all (`missing return statement`). The compiler doesn't try to be clever about your conditions; it only sees that there's a path (both `if`s false) that falls off the end. The fix is an `else return 0;` or a final `return 0;`.

Java is also strict in the other direction: code that can never run is a compile error too. A statement written directly after `return` in the same block (`return x; x++;`) gives `unreachable statement`. Both rules show up as "will this compile?" questions.

## 3. Pass-by-value (the big one)

Here is the rule, and it has no exceptions: **Java is always pass-by-value.** When you call a method, each parameter is a new variable, and it gets a *copy of whatever is stored in the argument variable*.

That sounds simple, so why do people get it wrong so often? Because of what a variable actually stores:

- A **primitive** variable (`int`, `long`, `double`, `char`, `boolean`, ...) stores the value itself. Copying it copies the number.
- An **array or object** variable does *not* store the array. The array lives on the **heap**, and the variable stores a **reference**: think of it as an arrow pointing at the array. Copying the variable copies the *arrow*, not the array.

Here's an everyday picture. A reference is like a house address written on a piece of paper. When you call a method, it gets a photocopy of your paper. If the method walks to that address and paints the front door, you'll see the new paint, because there's only one house. But if the method crosses out the address on its photocopy and writes a different one, your paper doesn't change at all.

Let's see both halves of that in code.

### 3a. Primitives: the method can't change the caller's variable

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

This prints `5`. When `addTen` starts, `x` is a fresh variable holding a copy of 5. It becomes 15, and then the method ends and `x` disappears. `n` was never touched:

```text
main's frame        addTen's frame
+-------+           +--------+
| n = 5 |  --copy-> | x = 5  |  then x = 15 (n untouched)
+-------+           +--------+
```

So how *do* you get a new value back? You **return** it, and the caller decides to store it:

```java
static int addTen(int x) { return x + 10; }
// in main:
n = addTen(n);      // now n is 15
```

The classic exam version of this is the broken swap. A student writes:

```java
static void swap(int a, int b) { int t = a; a = b; b = t; }
// main: int x = 1, y = 2; swap(x, y); System.out.println(x + " " + y);
```

and expects `2 1`. It prints `1 2`: the method swapped its own two copies, perfectly, and then threw them away. There's no way to write a working `swap(int, int)` in Java. You *can* swap two elements of an array, though, and the next section shows why.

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

Let's walk through it with the heap in view. During `setFirst`, `arr` is a copy of `a`'s arrow, so both arrows point at the same array. `arr[0] = 99` means "follow the arrow, then change slot 0", and there's only one array to change:

```text
 stack                      heap
 main:     a   ---+
                  +-----> [ 99 | 2 | 3 ]
 setFirst: arr ---+
```

During `replace`, the first line `arr = new int[]{7, 7, 7}` doesn't follow the arrow at all. It *re-points* the local arrow at a brand-new array. From then on, everything `replace` does happens to that new array, which is garbage the moment the method ends:

```text
 main:     a   --------> [ 99 | 2 | 3 ]
 replace:  arr --------> [ -1 | 7 | 7 ]   (thrown away when replace ends)
```

> **Remember:** changing *through* the arrow is visible; changing *the arrow* is not. `arr[i] = ...` changes through the arrow, `arr = ...` changes the arrow.

That's also why a working swap for array elements looks like this:

```java
static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
```

All three assignments go through the arrow, so the caller sees the swap.

What about `String`? A `String` variable holds a reference too, but Strings are **immutable**: there's no method that changes a String's characters through the arrow (lesson 06 is all about this). The only thing a method can do is `s = s + "!"`, which builds a new String and re-points the *local* arrow. So in practice a `String` parameter behaves like a primitive: the caller never sees a change. If you want a modified String, return it.

> **In one sentence:** a parameter is a new variable initialised with a copy of the argument. For primitives the copy is the value. For arrays and objects the copy is an arrow to the same heap object. Writes through the arrow (`a[i] = ...`) are shared; re-pointing the arrow (`a = ...`) is private.

**Coming from C++.** This is where your C++ instincts can mislead you, so let's line them up carefully.

- C++ has true references: `void addTen(int &x)` really does change the caller's `n`. **Java has nothing like `&`.** There's no way to pass an `int` so the method can change it.
- C++ `void f(vector<int> v)` copies the *whole vector*, element by element. Java never copies an array when you pass it. Passing a million-element array costs the same as passing an `int`.
- The closest C++ match for a Java array parameter is a **pointer passed by value**:

```cpp
#include <bits/stdc++.h>
using namespace std;

void setFirst(int* p) { p[0] = 99; }       // through the pointer: caller sees it
void replace(int* p) { p = new int[3]{7, 7, 7}; p[0] = -1; delete[] p; }  // re-points the local copy only

int main() {
    int a[3] = {1, 2, 3};
    setFirst(a);
    cout << a[0] << "\n";   // 99
    replace(a);
    cout << a[0] << "\n";   // 99
}
```

If "Java reference = C++ pointer, passed by value, that you can't do arithmetic on" clicks for you, keep it. It predicts every case correctly.

## 4. Method overloading

Sometimes the same job makes sense for different inputs: adding two ints, three ints, or two doubles. Java lets you give all of them the same name, as long as their **parameter lists differ** (in the number of parameters, or their types). At each call, the compiler looks at the arguments and picks the matching version.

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

What does `add(2, 3.5)` call? The `(int, int)` version can't take `3.5`, but an `int` can widen to `double` automatically, so the compiler picks `add(double, double)` and you get `5.5`.

Why isn't a different return type enough? Think about it from the compiler's side. If you had `int f(int x)` and `double f(int x)`, then for the call `f(3)` on its own line, there's nothing in the call that says which one you meant. The compiler only uses the arguments to choose, so two methods with the same name and the same parameter types clash, whatever they return. This is a favourite "does it compile?" question.

## 5. Local scope (and the one place C++ is looser)

A variable exists from its declaration to the end of the `{ }` block it was declared in. Each call to a method gets **fresh** copies of its local variables, so two methods can both have an `i` without clashing, and a local variable never "remembers" anything from the previous call:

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

If you *do* want a value that survives between calls (a call counter, or a memo table for recursion), declare it **outside any method**, as a `static` field of the class. That's what `memo` in section 6d does.

```java
public class Main {
    static int calls = 0;                 // lives as long as the program
    static void hello() { calls++; }

    public static void main(String[] args) {
        hello(); hello(); hello();
        System.out.println(calls);        // 3
    }
}
```

**Coming from C++.** In C++ you can redeclare a name in an inner block and it *shadows* the outer one. Java forbids that inside a method: `int x = 1; if (true) { int x = 2; }` is a compile error ("variable x is already defined"). Java designers decided that shadowing a local was always more likely a bug than intended.

## 6. Recursion: a method that calls itself

You met recursion in C++ (d12), and nothing about the *idea* changes in Java. Let's recap it in one breath, then focus on the parts that exams test.

Every recursive method needs two parts:

1. **Base case:** an input small enough to answer directly, with no further call.
2. **Recursive case:** solve the problem using the answer to a *smaller* version of the same problem.

The mindset that makes recursion easy is to **trust the function**. When you write `fact(n)`, don't try to imagine all the calls at once. Ask: "If someone hands me the correct answer for `n - 1`, how do I finish `n`?" Then make sure every call moves closer to the base case, and you're done.

### 6a. Factorial

`n! = n × (n−1)!`, and `0! = 1`. That definition *is* the code:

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

Why `long`? Factorials grow frighteningly fast. `12!` is about 4.8 × 10⁸ and still fits in an `int`, but `13!` is about 6.2 × 10⁹, past `int`'s limit of about 2.1 × 10⁹. With `int`, `fact(13)` would silently give a wrong number. `long` (Java's 64-bit type, C++'s `long long`) holds up to `20!`; `21!` overflows even that.

### 6b. Tracing the call stack

Each call gets its own **stack frame** with its own copy of `n`. Calls pile up until one hits the base case, and then return values flow back the way they came:

```text
fact(4)                              returns 4 * 6  = 24
  └─ fact(3)                         returns 3 * 2  = 6
       └─ fact(2)                    returns 2 * 1  = 2
            └─ fact(1)               returns 1 * 1  = 1
                 └─ fact(0)          returns 1   (base case)

Stack at the deepest point:  [ main | fact 4 | fact 3 | fact 2 | fact 1 | fact 0 ]  <- top
```

Notice that no multiplication happens on the way *down*. `fact(4)` can't compute `4 * fact(3)` until `fact(3)` has returned, so it waits, paused, with `n = 4` saved in its frame. All the actual multiplying happens on the way back *up*.

On exams you'll often get a short recursive method and the question "what does this print / return?" Draw this tree. It's never wasted time, and it's how you avoid the off-by-one guesses that cost marks.

### 6c. Print 1..N and N..1: where you print matters

Here's a small change with a big effect. Both methods below make exactly the same calls. The only difference is whether the print comes *before* or *after* the recursive call.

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

Why does `up` print in increasing order? `up(5)` doesn't print anything until `up(4)` has completely finished, which waits for `up(3)`, and so on down to `up(0)`. The first print to actually run is the one in `up(1)`, then `up(2)`'s, and so on. The rule: **work before the recursive call happens on the way down; work after it happens on the way back up, in reverse order.**

Put prints on *both* sides and you get a favourite exam question:

```java
static void f(int n) {
    if (n == 0) return;
    System.out.print(n + " ");
    f(n - 1);
    System.out.print(n + " ");
}
// f(3) prints: 3 2 1 1 2 3
```

On the way down it prints 3, 2, 1. At the bottom, `f(0)` returns immediately. On the way back up, `f(1)` prints 1, then `f(2)` prints 2, then `f(3)` prints 3.

### 6d. Fibonacci, and why naive recursion is slow

`fib(0) = 0`, `fib(1) = 1`, `fib(n) = fib(n−1) + fib(n−2)`. The definition turns straight into code, and the code is correct... and painfully slow.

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

Why slow? Draw the call tree of `fibSlow(5)` and look for repeats:

```text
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

`fib(3)` is computed twice, `fib(2)` three times, and it gets worse as `n` grows: each call spawns two more, so the tree roughly doubles at every level. That's about **O(2ⁿ)** calls (more precisely about 1.6ⁿ). `fibSlow(50)` makes tens of billions of calls, far too many.

The waste is obvious once you see it: we keep re-solving problems we've already solved. So remember the answers. **Memoization** stores each `fib(k)` in an array the first time it's computed; every later request is an O(1) lookup. Each value from 2 to n is computed once, so the total is **O(n)**. Using `0` as "not computed yet" is safe here because no Fibonacci number from `fib(2)` on is 0. (The memo array is a `static` field, from section 5, so it survives between calls.)

### 6e. Sum of digits

Two facts about decimal numbers do all the work: the last digit of `n` is `n % 10`, and "the rest" is `n / 10` (integer division drops the last digit). So the digit sum is the last digit plus the digit sum of the rest:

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

The number of calls equals the number of digits, about log₁₀(n), so this is O(log n).

### 6f. Fast power: aⁿ in O(log n), with mod

Computing `aⁿ` by multiplying `a` by itself `n` times is O(n). Fine for `n = 20`, hopeless for `n = 10⁹`. Here's the trick: `a¹⁰ = (a⁵)²`. If you know `a⁵`, one multiplication gives you `a¹⁰`. In general `aⁿ = (a^(n/2))²`, times one extra `a` when `n` is odd (because `n/2` rounds down). Each call halves `n`, so there are only about log₂(n) calls: around 30 for `n = 10⁹`.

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

Why `long` everywhere? Every stored value is below MOD (about 10⁹), so `half * half` is below 10¹⁸. That fits in `long` (max about 9.2 × 10¹⁸) but would overflow `int` long before the `% MOD` gets a chance to shrink it.

And notice the comment "compute ONCE". If you write `power(a, n/2) * power(a, n/2)`, the method calls itself *twice* per level. The levels still number log n, but the calls double at every level, and 2^(log n) = n: you're back to O(n), with extra overhead. One variable, `half`, is the whole difference.

### 6g. Palindrome check by recursion

A string is a palindrome if its first and last characters match *and* the inside is a palindrome. That sentence is already a recursive definition:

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

Why pass two indices instead of calling `isPal(s.substring(1, s.length() - 1))`? Because `substring` builds a brand-new String each time, copying up to n characters, which makes the whole check O(n²). Passing indices keeps it O(n), with a recursion depth of about n/2.

### 6h. Missing base case → `StackOverflowError`

```java
public class Main {
    static int bad(int n) { return n + bad(n - 1); }   // no base case: never stops

    public static void main(String[] args) { System.out.println(bad(5)); }
}
```

This crashes with `Exception in thread "main" java.lang.StackOverflowError`. Every call adds a frame to the call stack, and the stack is small (often around 1 MB by default), so after some thousands of calls it's full and Java gives up.

The same thing happens when a base case exists but you never reach it: `fact(-1)` with `if (n == 0)` goes −1, −2, −3, ... forever. A safer base case is `if (n <= 0)`. And very deep but *correct* recursion can overflow too: summing an array of 10⁶ elements recursively needs 10⁶ frames. For huge inputs, use a loop.

**Coming from C++.** The C++ version of `bad` usually dies with a bare "Segmentation fault" and no hint why. Java names the problem and prints the stack trace (pages of `at Main.bad(...)` lines). If you ever see the same line repeated hundreds of times in a Java error, look for a missing or unreachable base case.

### 6i. How much does a recursive method cost?

Two separate questions, two separate answers:

- **Time** = (number of calls) × (work done inside one call, not counting the recursive calls). `fact(n)` makes n + 1 calls doing O(1) each: O(n). Naive `fib` makes about 2ⁿ calls: O(2ⁿ). `power` makes about log n calls: O(log n).
- **Space** = the **maximum depth** of the call stack, since that's how many frames exist at the same time. `fact(n)` goes n deep: O(n) extra space, even though there are no arrays in sight. Naive `fib(n)` makes 2ⁿ calls, but never more than n are alive at once: O(n) space.

> **Uni angle:** "What is the space complexity of this recursive function?" is a common exam question, and "O(1), it has no arrays" is the wrong answer. Count the deepest stack of frames.

## ⚠️ Exam & interview traps

> **Interview angle:** if asked "is Java pass-by-reference?", the answer they want is "no: always pass-by-value, and the value of an array or object variable is a reference". Then show `a[0] = 5` (visible) versus `a = new int[5]` (not visible).


- **"Java is pass-by-reference for objects."** A student says this in an interview, and the interviewer asks them to predict `static void f(int[] a) { a = new int[5]; }`. If Java really passed by reference, the caller's array would be replaced. It isn't. Java passes a *copy of the reference*: `a[0] = 5` inside a method is visible to the caller, `a = new int[5]` is not. Say "pass-by-value, where the value of an array variable is a reference."
- **The broken swap.** `static void swap(int a, int b)` looks perfect and does nothing for the caller, because it swaps its own copies. To swap, pass the array and two indices: `swap(arr, i, j)`.
- **Missing return on some path.** `sign(x)` with `if (x > 0) ... else if (x < 0) ...` doesn't compile, because the compiler sees the path where both conditions are false. Add a final `return 0;`. In C++ the same code compiles and quietly returns garbage.
- **Overloading by return type only.** `int f(int x)` and `double f(int x)` clash, because calls are matched by arguments only. Change the parameter list, or rename one.
- **Double recursive call in fast power.** `power(a, n/2) * power(a, n/2)` gives the right answer slowly: the calls double at every level, which is O(n) total. Store the half in a variable and square it.
- **Overflow inside recursion.** `fact` in `int` is wrong from `13!` on, and in `power`, `int * int` overflows *before* `% MOD` runs. The output is a believable-looking wrong number, so nothing warns you. Use `long`.
- **Print order.** A print *after* the recursive call runs on the way back, in reverse. Before answering any "what does this print?", draw the call tree.

## 🔁 Same thing in C++

| Topic | Java | C++ |
|---|---|---|
| Free functions | none; use `static` methods in a class | `int sq(int x)` at top level |
| Change caller's int | impossible; return the value | `void f(int &x)` (reference) |
| Array param | `int[] a` (reference copy, knows `a.length`) | `int a[]` decays to pointer, pass size; or `vector<int>& v` |
| `vector` by value | n/a: arrays are never copied on a call | `void f(vector<int> v)` copies the whole thing! Use `&` |
| Missing return | compile error | compiles (warning), undefined behaviour |
| Deep recursion | `StackOverflowError` with a stack trace | segfault / crash, no message |
| 64-bit type | `long` | `long long` |

## 🧪 Exam drill: predict, then check

Try each one on paper before opening the answer. These are the shapes that appear on real Java exams.

**D1. Predict the output.**
```java
static void f(int x, int[] a) { x = 100; a[0] = 100; a = new int[]{5}; a[0] = 5; }
// in main: int x = 1; int[] a = {1}; f(x, a); System.out.println(x + " " + a[0]);
```
<details><summary>Answer</summary>

Prints `1 100`. `x` is a primitive, so the method changed only its copy. `a[0] = 100` goes through the arrow, and main's array really changes. Then `a = new int[]{5}` re-points the *local* arrow to a new array, so `a[0] = 5` lands in that new array, which main never sees.
</details>

**D2. What does `mystery(10)` return?**
```java
static int mystery(int n) {
    if (n <= 1) return 1;
    return n + mystery(n / 2);
}
```
<details><summary>Answer</summary>

`18`. Unroll it: `mystery(10) = 10 + mystery(5)`, `mystery(5) = 5 + mystery(2)`, `mystery(2) = 2 + mystery(1)`, and `mystery(1) = 1`. Back up: 2 + 1 = 3, then 5 + 3 = 8, then 10 + 8 = 18. Since `n` halves each call, it makes only about log₂(n) calls.
</details>

**D3. Spot the bug.** This is meant to count down from `n` to 1 and then print `Go!`.
```java
static void countdown(int n) {
    System.out.println(n);
    countdown(n - 1);
    if (n == 0) System.out.println("Go!");
}
```
<details><summary>Answer</summary>

The base case is checked *after* the recursive call, so the recursion never stops: it prints n, n−1, ..., 0, −1, −2, ... until `StackOverflowError`. The base case must come first and must `return`:

```java
static void countdown(int n) {
    if (n == 0) { System.out.println("Go!"); return; }
    System.out.println(n);
    countdown(n - 1);
}
```
</details>

**D4. Does it compile? If so, what does it print?**
```java
static void grow(String s) { s = s + "!"; }
// main: String t = "hi"; grow(t); System.out.println(t);
```
<details><summary>Answer</summary>

It compiles and prints `hi`. `s + "!"` builds a new String `"hi!"` and re-points the *local* `s` at it; `t` still points at `"hi"`. Fix: `static String grow(String s) { return s + "!"; }` and `t = grow(t);`.
</details>

**D5. Time and space?**
```java
static int sum(int[] a, int i) {
    if (i == a.length) return 0;
    return a[i] + sum(a, i + 1);
}
```
<details><summary>Answer</summary>

Time O(n): n + 1 calls, O(1) work each. Space O(n): the stack reaches n + 1 frames before anything returns. A loop would use O(1) extra space, and for n around 10⁶ the recursive version risks a `StackOverflowError`.
</details>

## 🏋️ Practice

**1. Count digits recursively.** `countDigits(90210)` returns `5`. Treat `0` as 1 digit.

<details><summary>Hint</summary>

Same shape as digit sum: one digit is "this one", and `n / 10` is "the rest". When is there nothing left to strip off?
</details>
<details><summary>Solution</summary>

A one-digit number (anything below 10, including 0) has one digit; that's the base case. Otherwise, the count is 1 (for the last digit) plus the count of `n / 10`. Choosing `n < 10` as the base case, rather than `n == 0`, is what makes `countDigits(0)` correctly return 1.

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
O(number of digits) time and stack depth.
</details>

**2. Recursive array sum.** `sum(int[] a, int i)` returns `a[i] + a[i+1] + ... + a[n-1]`.

<details><summary>Hint</summary>

If you trust `sum(a, i + 1)` to add up everything after position `i`, what's left to do? And what should the sum of an *empty* suffix be?
</details>
<details><summary>Solution</summary>

The suffix starting at `i` is `a[i]` followed by the suffix starting at `i + 1`. The smallest suffix is the empty one, at `i == a.length`, and its sum is 0. Using the empty suffix as the base case (rather than the last element) means the method also works for an empty array.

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
O(n) time, O(n) stack depth.
</details>

**3. GCD (Euclid).** `gcd(a, b) = gcd(b, a % b)`, `gcd(a, 0) = a`. Then print the `lcm` of two numbers.

<details><summary>Hint</summary>

The recursion is given to you. For the lcm, use `gcd × lcm = a × b`. Which order of operations keeps the intermediate value small?
</details>
<details><summary>Solution</summary>

Euclid's rule shrinks the numbers fast (the second argument at least halves every two steps), so this is O(log(min(a, b))) calls. For the lcm, `a * b / gcd` is correct maths but `a * b` can overflow even when the answer fits. Dividing first, `a / gcd * b`, gives the same value (gcd divides `a` exactly) without the huge intermediate.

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

**4. Reverse an array recursively, in place.** `{1, 2, 3, 4, 5}` becomes `{5, 4, 3, 2, 1}`, and the method returns nothing.

<details><summary>Hint</summary>

It's the palindrome check from 6g wearing a different hat: two indices moving inward. Why does a `void` method work here, when the `swap(int, int)` from section 3a didn't?
</details>
<details><summary>Solution</summary>

Swap the outermost pair, then recursively reverse the inside, stopping when the indices meet or cross. A `void` method is enough because every write goes *through* the array reference, so the caller sees all of it (section 3b).

```java
import java.util.Arrays;

public class Main {
    static void rev(int[] a, int lo, int hi) {
        if (lo >= hi) return;                          // 0 or 1 elements left
        int t = a[lo]; a[lo] = a[hi]; a[hi] = t;       // through the arrow: visible
        rev(a, lo + 1, hi - 1);
    }

    public static void main(String[] args) {
        int[] a = {1, 2, 3, 4, 5};
        rev(a, 0, a.length - 1);
        System.out.println(Arrays.toString(a));        // [5, 4, 3, 2, 1]
    }
}
```
O(n) time, O(n) stack depth (about n/2 frames).
</details>

**5. Modular power from input.** Read `a`, `n`, `m` (up to 10⁹, 10¹⁸, 10⁹) and print `aⁿ mod m`.

<details><summary>Hint</summary>

Section 6f, with `m` as a parameter. With `n` up to 10¹⁸, how deep does the recursion go? And what should the answer be when `m == 1`?
</details>
<details><summary>Solution</summary>

Halving `n` each call means about log₂(10¹⁸) ≈ 60 calls, so recursion is completely safe here. Every stored value is below `m ≤ 10⁹`, so products stay below 10¹⁸ and fit in `long`. One subtle edge: anything mod 1 is 0, but the base case `return 1` would print 1. Returning `1 % m` handles that.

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
O(log n) time and stack depth.
</details>

## ✅ Checklist

- I can explain why a method can change `arr[0]` but not `arr` itself or an `int` argument, and draw the heap picture.
- I can say why `swap(int a, int b)` can't work in Java and write the array version.
- I can overload a method and say why return type alone isn't enough.
- I can write a recursive method with a correct base case and draw its call stack.
- I can predict print order when prints come before and/or after the recursive call.
- I can explain why naive Fibonacci is O(2ⁿ) and fix it with memoization.
- I can write fast power with mod in O(log n) using `long`, and give the time and space of a recursive method.

## Where this leads

You now know exactly what a method can and can't do to its caller's variables, and you can write and trace recursion in Java. Lesson 06 picks up the loose end from section 3: `String` is a reference too, yet behaves like a primitive, because Strings can never change. That one fact explains `==` vs `equals`, why `+=` in a loop is slow, and why `StringBuilder` exists.

Next: [06 · Strings and StringBuilder](06-strings-and-stringbuilder.md)
