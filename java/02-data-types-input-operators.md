# 02 · Data Types, Input & Operators

**You'll be able to:** pick the right type for a value, read any exam-style input with `Scanner`, and predict the result of tricky arithmetic (overflow, integer division, `%` on negatives, `x++` vs `++x`).

Almost everything here works the way it does in C++. Java borrowed C's types and operators nearly wholesale, so `int`, `double`, `/`, `%`, `&&` and `++` all feel familiar. That's exactly why this lesson matters, though. The places where Java *differs* are small, and small differences are what exam questions are built from. A marker who asks "what does this print?" is usually testing one of them: a sum that silently overflows, a division that throws away the decimals, a `Scanner` that swallows a line. By the end of this page you'll spot each of these on sight.

## 1. The 8 primitive types

A **primitive** type is a basic value the language understands directly: a number, a character or a true/false flag. A primitive variable holds the value itself, not a pointer to it. Java has exactly eight of them, and unlike C++ their sizes are **fixed by the language**. An `int` is 32 bits on every machine, everywhere, forever. In C++ you learned that `long` might be 32 or 64 bits depending on the compiler (on Windows it's 32); Java removed that guesswork completely.

| Type | Size | Range / values | Use it for |
|---|---|---|---|
| `byte` / `short` | 1 / 2 bytes | -128..127 / -32,768..32,767 | rarely |
| **`int`** | 4 bytes | about ±2.1 × 10⁹ (`Integer.MAX_VALUE` = 2,147,483,647) | default whole number |
| **`long`** | 8 bytes | about ±9.2 × 10¹⁸ | big counts, products, sums |
| `float` | 4 bytes | ~7 digits precision | rarely (needs `f`: `1.5f`) |
| **`double`** | 8 bytes | ~15 digits precision | default decimal number |
| **`char`** | 2 bytes | one character `'A'`, stored as a number 0..65535 | letters, digits |
| **`boolean`** | — | `true` / `false` | conditions |

In practice you'll use the five in bold, and mostly just `int`, `long`, `double`, `char` and `boolean`. Two things stand out if you come from C++. A Java `char` is 2 bytes, not 1, because it stores a Unicode code unit, so it can hold letters from almost any alphabet. And `boolean` is its own type that never mixes with numbers: `if (5)` is legal C++ but a compile error in Java.

What about `String`? It is **not** a primitive. It's a class (notice the capital S), and lesson 06 gives it a full chapter. For now, treat it as "text in double quotes".

Here's a program that declares one of each common type. Read the comments: they carry the syntax details.

```java
public class Main {
    public static void main(String[] args) {
        int count = 42;
        long population = 8_000_000_000L;   // L suffix, _ for readability
        double gpa = 3.75;
        char grade = 'A';                    // single quotes
        boolean passed = true;
        final double TAX = 0.15;             // constant: TAX = 0.2; won't compile
        System.out.println(count + " " + population + " " + gpa);
        System.out.println(grade + " " + passed + " " + TAX);
    }
}
```

Output:

```
42 8000000000 3.75
A true 0.15
```

A few details are worth slowing down for. The underscores in `8_000_000_000L` are just for your eyes; the compiler ignores them, so `1_000_000_007` is a friendly way to write a big constant. The `L` at the end says "this literal is a `long`", and we'll see in a moment why it's not optional. `final` is Java's version of C++'s `const`: once assigned, the variable can't change. By convention, constants are written in `UPPER_SNAKE_CASE`.

**Coming from C++.** In C++, `int x; cout << x;` compiles and prints whatever garbage was in that memory. Java refuses: `int x; System.out.println(x);` is a compile error ("variable x might not have been initialized"). A local variable must get a value before you read it. It's one of many places where Java turns a silent C++ bug into a loud compile error.

## 2. Integer overflow and when to use `long`

Imagine a car's odometer that shows six digits. Drive one kilometre past 999999 and it doesn't explode; it rolls over to 000000. An `int` behaves the same way. Its biggest value is 2,147,483,647, and adding 1 to that **wraps around** to the most negative value, -2,147,483,648. No error, no warning, just a wrong answer that looks perfectly normal.

```java
public class Main {
    public static void main(String[] args) {
        int big = Integer.MAX_VALUE;
        System.out.println(big + 1);            // wraps to the minimum
        int a = 1_000_000_000, b = 1_000_000_000;
        long wrong = a * b;                     // multiplied as int, THEN stored
        long right = (long) a * b;              // cast first -> long multiply
        System.out.println(wrong);
        System.out.println(right);
    }
}
```

Output:

```
-2147483648
-1486618624
1000000000000000000
```

The middle line is the one that catches everyone. Surely storing the result in a `long` should be enough? It isn't, and here's why. Java works out the right-hand side first, using the types of the operands. `a` and `b` are both `int`, so `a * b` is computed as an `int`, overflows, and only *then* is the already-wrong number widened into the `long`. The `long` on the left arrives too late to help.

The fix is to make one operand a `long` **before** the multiplication happens. `(long) a * b` casts `a` first (a cast binds tighter than `*`), so the multiply becomes `long * int`, which Java does in `long`. Writing `1L * a * b` has the same effect and is popular in competitive code.

**Coming from C++.** This is the same bug you've met with `int` and `long long`, and the same fix (`1LL * a * b` there):

```cpp
#include <iostream>
using namespace std;

int main() {
    int a = 1000000000, b = 1000000000;
    long long right = 1LL * a * b;      // 1LL makes the multiply 64-bit
    cout << right << '\n';
    cout << -7 / 2 << ' ' << -7 % 3 << '\n';
}
```

This prints `1000000000000000000`, then `-3 -1` (we'll meet those last two numbers again in section 5). One difference is worth knowing: in C++, signed overflow is *undefined behaviour*, so the compiler may assume it never happens. In Java, wrap-around is fully defined. That's why a Java "what does this print?" question about overflow has one exact answer, and why exams love asking it.

So how do you decide when you need `long`? Estimate the biggest value before you write the code. If 10⁵ numbers of up to 10⁹ each get added together, the sum can reach 10¹⁴, far past 2.1 × 10⁹. Factorials pass `int` after 12!. Products of two values near 10⁵ already reach 10¹⁰.

> **Remember:** if a value can exceed about 2 × 10⁹, use `long`, and make the conversion happen *before* the arithmetic: `(long) a * b`, never `(long) (a * b)`.

One last detail: a whole-number literal is an `int` unless you say otherwise. `long t = 3000000000;` doesn't even compile ("integer number too large"), because 3,000,000,000 doesn't fit in an `int`. Write `3000000000L`.

## 3. Casting, widening, and char ↔ int

Sometimes you need to move a value from one type to another. Java splits this into two cases, and the rule behind them is simple: is information at risk?

**Widening** goes from a smaller type to a bigger one: `byte → short → int → long → float → double`, and also `char → int`. The value always fits in the new type's range, so Java does it automatically. (One small catch: a very large `int` or `long` can get slightly rounded when it becomes a `float` or `double`, because those keep only a limited number of digits.) `double d = 7;` quietly stores `7.0`.

**Narrowing** goes the other way, and it can lose information (the decimals of 9.99, or the high bits of a big `long`). Java makes you write an explicit cast, `(int) 9.99`, as a way of signing for the loss. C++ would often accept `int x = 9.99;` with at most a warning; Java won't compile it.

The other idea in this section is that **a `char` is a number**: its Unicode code. `'A'` is 65, `'a'` is 97 and `'0'` is 48. The letters and digits sit in order, so arithmetic on characters works the way you'd hope.

```java
public class Main {
    public static void main(String[] args) {
        double d = 7;                        // widening: 7.0
        int whole = (int) 9.99;              // truncates toward zero -> 9
        int neg = (int) -9.99;               // -> -9 (not -10)
        int rounded = (int) Math.round(9.5); // 10 (round, not truncate)
        System.out.println(d + " " + whole + " " + neg + " " + rounded);

        char c = 'C';
        int code = c;                        // 67
        char next = (char) (c + 1);          // 'D'  (c + 1 is an int)
        int digit = '7' - '0';               // 7    (digit char -> value)
        char lower = (char) (c - 'A' + 'a'); // 'c'
        System.out.println(code + " " + next + " " + digit + " " + lower);
    }
}
```

Output:

```
7.0 9 -9 10
67 D 7 c
```

Let's unpack the first line. A cast from `double` to `int` **truncates toward zero**: it chops the decimals off, so 9.99 becomes 9 and -9.99 becomes -9 (not -10, which is what rounding *down* would give). If you want real rounding, use `Math.round`. It returns a `long`, which is why there's a cast in front of it.

On the second line, look at `(char) (c + 1)`. Why the cast? Because any arithmetic on a `char` produces an `int`. `c + 1` is the number 68, and to get the letter `'D'` back you have to say so. The same story explains `'7' - '0'`: the codes are 55 and 48, and 55 − 48 = 7. That subtraction is the standard way to turn a digit character into its value, and you'll use it constantly once Strings arrive. `c - 'A' + 'a'` works the same way: "how far is `c` past `'A'`?" (2), then "go that far past `'a'`" (`'c'`).

## 4. Reading input with `Scanner`

In C++ you wrote `cin >> n;` and the stream did the work. Java's everyday equivalent is a `Scanner` object wrapped around `System.in` (the keyboard, or the judge's input). You create it once at the top of `main`, then call a method for each value you want to read.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long big = sc.nextLong();
        double x = sc.nextDouble();
        String word = sc.next();        // one token (stops at space/newline)
        System.out.println(n + " " + big + " " + x + " " + word);
    }
}
```

The `import` line at the top tells Java where `Scanner` lives (the package `java.util`); without it the program doesn't compile. Each `nextXxx()` call skips any spaces and newlines, then reads one **token**: a run of characters up to the next space or newline. That's the same way `cin >>` behaves.

So if the input is `5 9000000000` on line 1 and `2.5 hello world` on line 2, the program prints `5 9000000000 2.5 hello`. Where did `world` go? `next()` reads only one token, `hello`, and leaves `world` waiting unread. To read a whole line, spaces included, use `nextLine()`, which is Java's `getline`. And if you go looking for `nextChar()`, it doesn't exist; read a token and take its first character with `sc.next().charAt(0)`.

**Coming from C++.** There are two places where `Scanner` behaves differently from `cin`, and both can surprise you in a lab.

First, bad input. When `cin >> n` meets letters instead of a number, it fails *quietly*:

```cpp
#include <iostream>
using namespace std;

int main() {
    int n = 42;
    cin >> n;                             // type "abc" here
    cout << n << ' ' << cin.fail() << '\n';
}
```

Typing `abc` prints `0 1`: `n` was set to 0, the stream entered a failed state, and the program carried on. Java's `nextInt()` in the same situation throws an `InputMismatchException` and the program crashes with a stack trace. Louder, but at least you find out.

Second, locale. `nextDouble()` reads numbers the way your computer's language settings write them. On a laptop set to German or French, where the decimal separator is a comma, typing `2.5` throws `InputMismatchException`. If that happens to you, add `sc.useLocale(java.util.Locale.US);` right after creating the Scanner. (The same setting affects `printf`, which may print `26,25` instead of `26.25` on such a machine.)

### The leftover-newline trap

This one has cost students more marks than any other line of Java input code, so let's see exactly why it happens.

When you type `20` and press Enter, the input contains the characters `2`, `0` and a newline. `nextInt()` reads the `20` and **stops right before the newline**, leaving it in the input. Now you call `nextLine()`, which means "read everything up to the end of the current line". The current line has nothing left except that newline, so `nextLine()` returns the empty string `""` and the name you typed on the next line is never read.

```
input:   2 0 \n A l i K h a n \n
             ^
   nextInt() stops here, so nextLine() reads "" (empty)
```

The fix is to throw away the rest of the number's line with one extra `nextLine()` call:

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int age = sc.nextInt();
        sc.nextLine();                   // FIX: consume the leftover newline
        String fullName = sc.nextLine(); // now reads the real next line
        System.out.println(fullName + " is " + age);
    }
}
```

With input `20` and then `Ali Khan` on the next line, this prints `Ali Khan is 20`. Without the extra `sc.nextLine()`, `fullName` would be `""`. If this feels familiar, it should: C++ has the identical trap with `cin >> age;` followed by `getline(cin, name);`.

> **Watch out:** after `nextInt()` / `nextDouble()` / `next()`, the newline is still waiting. Before switching to `nextLine()`, call `sc.nextLine();` once to throw it away.

### Reading N numbers into an array

The most common exam input format is "first a number `n`, then `n` numbers". Arrays get their own lesson (07), but the pattern is short enough to learn now: `new int[n]` makes an array of `n` ints, and a loop fills it.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        long sum = 0;                    // n * 10^9 can overflow int
        for (int i = 0; i < n; i++) {
            a[i] = sc.nextInt();
            sum += a[i];
        }
        System.out.println("Sum = " + sum);
        System.out.printf("Average = %.2f%n", (double) sum / n);
    }
}
```

With input `4` and then `10 20 30 45`, this prints `Sum = 105` and `Average = 26.25`. Notice two habits from earlier sections showing up already. `sum` is a `long`, because a few hundred thousand values near 10⁹ would overflow an `int`. And the average casts `sum` to `double` *before* dividing, for a reason the next section explains.

## 5. Arithmetic operators

The five arithmetic operators are `+ - * / %`, the same as C++. The one to watch is `/`. **When both operands are integers, `/` does integer division**: it throws away the fractional part, truncating toward zero, exactly like the cast you saw in section 3.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println(7 / 2);            // 3
        System.out.println(-7 / 2);           // -3 (toward zero)
        System.out.println(7 / 2.0);          // 3.5 (one double -> double division)
        System.out.println((double) (7 / 2)); // 3.0 (cast too late!)
        System.out.println(-7 % 3);           // -1 (sign follows the left operand)
        int a = -7, m = 3;
        System.out.println(((a % m) + m) % m); // 2 (always in 0..m-1)
    }
}
```

Output:

```
3
-3
3.5
3.0
-1
2
```

Lines 3 and 4 tell the important story. If **at least one** operand is a `double`, Java converts the other one and does real division, so `7 / 2.0` is 3.5. But `(double) (7 / 2)` does the integer division first (giving 3) and only then converts, which gives 3.0. It's the overflow lesson again: a conversion only helps if it happens *before* the operation.

Now `%`, the remainder. For positive numbers it's what you expect: `7 % 3` is 1. For negatives, Java's rule is that **the result has the sign of the left operand**, so `-7 % 3` is -1, not 2. Why? Because Java (and C++ since C++11) defines `%` so that `(a / b) * b + a % b == a` always holds. With `-7 / 3 == -2`, the remainder has to be `-7 - (-6) = -1`.

That rule has two practical consequences:

- To test for odd numbers, write `x % 2 != 0`, **not** `x % 2 == 1`. For `x = -3`, `x % 2` is -1, so the `== 1` test wrongly says "not odd".
- When you need a remainder that is always in `0..m-1` (modular arithmetic, wrapping around a circular array), use `((a % m) + m) % m`. Adding `m` lifts a negative remainder into range, and the final `% m` fixes the case where it was already positive.

Finally, what about dividing by zero? Integer division or `%` by zero throws an `ArithmeticException` and crashes the program. Floating-point division doesn't crash at all: `1.0 / 0` is `Infinity` and `0.0 / 0` is `NaN` ("not a number"). That difference occasionally shows up as a trick question.

> **Uni angle:** "integer division" and "negative modulo" are the two arithmetic facts most often tested in predict-the-output questions. `-7 / 2 == -3` and `-7 % 3 == -1`: same rules in C++ and Java.

## 6. `++`/`--` and compound assignment

`x++` and `++x` both add 1 to `x`. The difference is only in what the *expression* is worth at the moment it's used. Post-increment `x++` hands over the old value and then adds 1 ("use, then add"). Pre-increment `++x` adds 1 first and hands over the new value ("add, then use"). On a line by itself, `x++;` and `++x;` do the same thing; the difference matters only when the value is used in a bigger expression.

```java
public class Main {
    public static void main(String[] args) {
        int x = 5;
        int a = x++;    // a gets 5, then x becomes 6  (post: use, then add)
        int b = ++x;    // x becomes 7, then b gets 7  (pre: add, then use)
        System.out.println(a + " " + b + " " + x);

        int y = 10;
        y += 5;  y -= 3;  y *= 2;  y /= 4;  y %= 4;   // 15, 12, 24, 6, 2
        System.out.println(y);

        int n = 10;
        n += 2.7;       // compiles! means n = (int)(n + 2.7) -> 12
        // n = n + 2.7; // compile error: double can't go into int
        System.out.println(n);
    }
}
```

Output:

```
5 7 7
2
12
```

The compound assignments (`+=`, `-=`, `*=`, `/=`, `%=`) are shorthand: `y += 5` means `y = y + 5`. But there's a hidden extra, and it's a favourite exam trick. A compound assignment **includes an automatic cast back to the variable's type**. So `n += 2.7` really means `n = (int) (n + 2.7)`, which compiles and gives 12. The longhand `n = n + 2.7` does *not* compile, because `n + 2.7` is a `double` and Java won't narrow it into an `int` without an explicit cast.

**Coming from C++.** One pleasant difference: in Java, operands are always evaluated **left to right**. So `x++ + ++x` has one defined answer in Java (we'll trace it in the drill below), whereas in C++ code that modifies the same variable twice in one expression can be undefined. Still, don't write code like that outside of exam questions.

## 7. Relational and logical operators

The relational operators `== != < > <= >=` compare two values and produce a `boolean`. The logical operators combine booleans: `&&` (and), `||` (or) and `!` (not). All of this is identical to C++, with one exception you'll see in a moment.

The most useful property of `&&` and `||` is **short-circuiting**. `&&` stops as soon as the left side is `false` (the whole thing must be false, so why look further?), and `||` stops as soon as the left side is `true`. That means you can put a safety check on the left and a risky operation on the right:

```java
public class Main {
    public static void main(String[] args) {
        int d = 0, n = 10;
        if (d != 0 && n / d > 2) {          // right side never runs: no crash
            System.out.println("big ratio");
        } else {
            System.out.println("safe");
        }
        int age = 20;
        boolean teen = age >= 13 && age <= 19;   // NOT 13 <= age <= 19
        System.out.println(teen + " " + !teen);
    }
}
```

This prints `safe`, then `false true`. Because `d != 0` is false, Java never evaluates `n / d`, so there's no `ArithmeticException`. Swap the two conditions and the program crashes.

Now the exception. In maths you'd write 13 ≤ age ≤ 19, and in C++ `13 <= age <= 19` sadly compiles: it computes `13 <= age` as `true` (1), then checks `1 <= 19`, which is always true. Java doesn't compile it at all, because `13 <= age` is a `boolean` and you can't compare a `boolean` with `<=` to an `int`. Write the two comparisons separately and join them with `&&`.

**Precedence**, from high to low, for the operators you'll actually meet: `++ -- !`, then `* / %`, then `+ -`, then `< > <= >=`, then `== !=`, then `&&`, then `||`, then `?:`, then `= += ...`. You don't need to memorise every level. If you ever have to stop and think about precedence, add parentheses; the next reader (or marker) will thank you.

## 8. Math methods

Java has no free functions, so the maths helpers live in a class called `Math` and you call them as `Math.name(...)`. No import is needed. The everyday ones are `abs`, `max`, `min`, `pow` and `sqrt`.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println(Math.abs(-8) + " " + Math.max(3, 9) + " " + Math.min(3, 9));
        System.out.println(Math.pow(2, 10));    // returns double!
        System.out.println(Math.sqrt(49));      // returns double!
        int p = (int) Math.pow(2, 10);          // cast to use as int
        System.out.println(p + " " + Math.max(Math.max(4, 11), 7));
    }
}
```

Output:

```
8 9 3
1024.0
7.0
1024 11
```

The surprise is in lines 2 and 3. `Math.pow` and `Math.sqrt` **always return `double`**, even when the answer is a whole number, so `println` shows `1024.0` and `7.0`. It also means `int p = Math.pow(2, 10);` is a compile error (a `double` can't narrow into an `int` silently). Cast it, as the code does, or better: for integer powers, multiply in a loop. Doubles carry only about 15 significant digits, so a large `pow` result can come back slightly off.

`Math.max` takes exactly two arguments. To get the max of three numbers, nest the calls, as in the last line.

## ⚠️ Exam & interview traps

- **The `long` on the left doesn't save you.** You write `long r = 100000 * 100000;` expecting ten billion, and get `1410065408`. Both literals are `int`, so the product overflows *before* it's stored. Write `100000L * 100000` (or cast one side) so the multiply happens in `long`.
- **The average that lost its decimals.** `double avg = sum / n;` with `int sum, n` looks right but computes an integer division first: 7 / 2 becomes 3, stored as 3.0. Cast before dividing: `(double) sum / n`.
- **The odd test that fails for negatives.** `x % 2 == 1` misses `-3`, because `-3 % 2 == -1` (the sign follows the left operand). Test oddness with `x % 2 != 0`, and use `((a % m) + m) % m` when you need a value in 0..m-1.
- **Post vs pre increment in one expression.** `int x = 5; int y = x++ + ++x;` is evaluated left to right: `x++` gives 5 (x becomes 6), then `++x` makes x 7 and gives 7. So `y = 12` and `x = 7`. Trace it slowly; don't guess.
- **The compound assignment's hidden cast.** `int n = 5; n += 1.9;` compiles and leaves `n == 6`, while `n = n + 1.9;` is a compile error. If asked "does this compile?", remember that only the compound form includes the cast.
- **The empty `nextLine()`.** `nextInt()` followed by `nextLine()` returns `""`, because the newline after the number is still waiting. Put one `sc.nextLine();` in between to consume it.

> **Interview angle:** when an interviewer asks about a sum or product, they're listening for you to say "this can reach 10¹⁴, so I'll use `long`" *before* writing the code. Naming the overflow risk out loud is worth more than fixing it after a failed test.

## 🔁 Same thing in C++

| Java | C++ |
|---|---|
| `int` always 32 bits, `long` always 64 | use `long long` for 64 (`long` is 32 bits on Windows!) |
| `char` is 2 bytes | `char` is 1 byte |
| `boolean`, only `true`/`false` | `bool`; ints convert to bool (`if (5)` is legal) |
| `final int N = 5;` | `const int N = 5;` |
| `int n = sc.nextInt();` | `int n; cin >> n;` |
| `sc.nextLine()` | `getline(cin, s);` (same leftover-newline trap after `cin >>`) |
| `-7 % 3 == -1`, `-7 / 2 == -3` | same rules (guaranteed since C++11) |
| overflow wraps (defined) | signed overflow is **undefined behavior** |

## 🧪 Exam drill: predict, then check

Cover the answer, write down your prediction, then open it.

**D1.** What does this print?

```java
System.out.println(1 + 2 + "3" + 4 + 5);
```

<details><summary>Answer</summary>

`3345`. Java evaluates `+` left to right. `1 + 2` is integer addition (3); then `3 + "3"` meets a String and becomes `"33"`; from then on everything is concatenation: `"334"`, then `"3345"`.
</details>

**D2.** What does this print?

```java
int a = 9, b = 4;
System.out.println(a / b + " " + a % b + " " + (double) a / b);
```

<details><summary>Answer</summary>

`2 1 2.25`. `9 / 4` is integer division (2) and `9 % 4` is 1. In the last part the cast applies to `a` *before* the division, so it's `9.0 / 4 = 2.25`.
</details>

**D3.** Does this compile? If so, what's in `c`?

```java
char c = 'a';
c += 2;
```

<details><summary>Answer</summary>

It compiles, and `c` is `'c'`. `c + 2` on its own is an `int`, but `+=` includes the cast back to `char`, the same hidden cast as `n += 2.7` in section 6. (`c = c + 2;` would be a compile error.)
</details>

**D4.** What does this print?

```java
int x = -17;
System.out.println(x / 5 + " " + x % 5 + " " + ((x % 5) + 5) % 5);
```

<details><summary>Answer</summary>

`-3 -2 3`. Division truncates toward zero (-3.4 becomes -3). The remainder takes the sign of the left operand: `-17 - (-3 · 5) = -2`. The normalised version lifts it into 0..4: `(-2 + 5) % 5 = 3`.
</details>

## 🏋️ Practice

**1.** Read two integers and print their sum, difference, product, integer quotient, and remainder on one line, separated by spaces.

<details><summary>Hint</summary>

What happens to `" " + a + b` when Java evaluates `+` left to right? How can you force the addition to happen first?
</details>
<details><summary>Solution</summary>

Five values, one line: build it with string concatenation. The only subtlety is that once a String appears, every following `+` means "join", so each arithmetic expression needs its own parentheses.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt();
        System.out.println((a + b) + " " + (a - b) + " " + (a * b) + " " + (a / b) + " " + (a % b));
    }
}
```

Without the parentheses, `" " + a + b` would concatenate: for 7 and 2 you'd see `72` instead of `9`. O(1) time.
</details>

**2.** Read a temperature in Celsius (double) and print Fahrenheit with 1 decimal. `F = C * 9 / 5 + 32`.

<details><summary>Hint</summary>

The formula has a `9 / 5` in it. What is `9 / 5` in Java, and does the order of operations save you here?
</details>
<details><summary>Solution</summary>

Read a `double`, apply the formula, and print with `%.1f`. The thing to check is integer division: as long as the `double` is involved from the very first operation, every step stays in `double`.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double c = sc.nextDouble();
        System.out.printf("%.1f%n", c * 9 / 5 + 32);
    }
}
```

`c * 9` is evaluated first and is a `double`, so the division by 5 is real division. Writing `(9 / 5) * c + 32` would be wrong: `9 / 5` is `1`, and every temperature would just get 32 added. O(1).
</details>

**3.** Read a lowercase letter and print its uppercase version and its position in the alphabet (a = 1). Input `d` → `D 4`.

<details><summary>Hint</summary>

How far is the letter past `'a'`? Go the same distance past `'A'`. And Scanner has no `nextChar()`, so how do you read one character?
</details>
<details><summary>Solution</summary>

Characters are numbers, so "uppercase version" means "same offset from `'A'` as from `'a'`". The position is that offset plus one. Remember that char arithmetic produces an `int`, so the letter needs a cast back to `char`.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        char c = sc.next().charAt(0);
        char upper = (char) (c - 'a' + 'A');
        System.out.println(upper + " " + (c - 'a' + 1));
    }
}
```

For `d`: `'d' - 'a'` is 3, so `upper` is `'A' + 3 = 'D'` and the position is 4. The parentheses around `c - 'a' + 1` make it arithmetic rather than concatenation. O(1).
</details>

**4.** Read a number of seconds and print it as `H:MM:SS`. Input `3725` → `1:02:05`.

<details><summary>Hint</summary>

How many whole hours fit in the total? What's left over after removing them, and how many whole minutes fit in that? `printf` can pad a number with zeros: `%02d`.
</details>
<details><summary>Solution</summary>

This is integer division and `%` doing exactly what they're good at. `/ 3600` counts whole hours; `% 3600` is what's left; `/ 60` of that counts whole minutes; `% 60` of the total is the leftover seconds.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int total = sc.nextInt();
        int h = total / 3600;
        int m = (total % 3600) / 60;
        int s = total % 60;
        System.out.printf("%d:%02d:%02d%n", h, m, s);
    }
}
```

For 3725: `h = 1`, the remainder is 125, so `m = 2`, and `s = 3725 % 60 = 5`. `%02d` pads to two digits, giving `1:02:05`. O(1).
</details>

**5.** Predict the output without running it:

```java
int a = 10, b = 3;
int c = a++ * 2 + --b;
double d = a / b + a % b;
System.out.println(a + " " + b + " " + c + " " + d);
System.out.println(-a % b + " " + ((-a % b) + b) % b);
```

<details><summary>Hint</summary>

Go strictly left to right and write down `a` and `b` after every `++` or `--`. On line 3, is `a / b` integer or double division?
</details>
<details><summary>Solution</summary>

```
11 2 22 6.0
-1 1
```

Line 2: `a++ * 2` uses 10 (giving 20) and then sets `a = 11`; `--b` sets `b = 2` and gives 2, so `c = 22`. Line 3: both operands are `int`, so `a / b = 11 / 2 = 5` and `a % b = 1`; the sum `6` is computed as an `int` and only then widened into `d`, giving `6.0`. Last line: `-11 % 2 = -1` (sign of the left operand), and the normalised version is `(-1 + 2) % 2 = 1`.
</details>

## ✅ Checklist

- I can name the size and rough range of `int`, `long`, `double`, `char`, `boolean`.
- I can spot int overflow and fix it with `long` and `(long) a * b`.
- I can read ints, words, whole lines, and N numbers into an array with `Scanner`, avoiding the leftover-newline bug.
- I can predict integer division, `%` with negatives, and `x++` vs `++x`.
- I can convert between `char` and `int` (`'7' - '0'`, `(char)(c + 1)`), and I know `Math.pow`/`Math.sqrt` return `double`.

## Where this leads

You can now store values, read them in and compute with them. The next step is making the program *decide*: lesson 03 covers `if`/`else` and `switch`, where the `boolean` expressions and short-circuit `&&` from section 7 do the steering.

Next: [03 · if-else and switch](03-if-else-and-switch.md)
