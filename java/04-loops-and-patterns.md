# 04 · Loops and Pattern Printing

**You'll be able to:** pick the right loop for the job, write the standard number problems (digits, primes, GCD, Fibonacci, counting factors) from memory, and print any star or number pattern by working out rows, columns and what goes in each cell, instead of guessing.

Loops in Java are the same as in C++. `for`, `while`, `do-while`, `break` and `continue` have identical syntax and identical behaviour, so if you can write a loop in C++ you can write one in Java today. This lesson therefore does two things. First, it collects the classic loop programs that fill a first Java lab and exam, and shows the *reasoning* behind each so you can rebuild them rather than memorize them. Second, it teaches a method for pattern printing, the triangles and pyramids that examiners love, so you never again stare at a shape and try random loop bounds until it looks right. Along the way you'll meet the two places where Java loops differ from C++: labelled `break`, and a stricter rule about reusing variable names.

## 1. The three loops, `break` and `continue`

Here's all of it in one program, so you can see the four behaviours side by side.

```java
public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 5; i++) {          // init; condition; update
            System.out.print(i + " ");
        }
        System.out.println();

        int n = 5;
        while (n > 0) {                          // checks BEFORE each pass
            System.out.print(n + " ");
            n--;
        }
        System.out.println();

        int k = 100;
        do {                                     // runs at least ONCE
            System.out.println(k);
        } while (k < 3);                         // note the ; here

        for (int i = 1; i <= 10; i++) {
            if (i % 3 == 0) continue;            // skip the rest of this pass
            if (i > 7) break;                    // leave the loop entirely
            System.out.print(i + " ");
        }
    }
}
```

The output is `1 2 3 4 5 `, then `5 4 3 2 1 `, then `100`, then `1 2 4 5 7 `. The first two lines are what you'd expect. The `100` is the interesting one: the condition `k < 3` is false from the start, but a `do-while` checks its condition **after** the body, so the body runs once before anyone asks. In the last loop, `continue` skips the rest of the current pass (so 3 and 6 are never printed), and `break` leaves the loop entirely the first time `i` passes 7, which is at 8.

So which loop should you reach for? Ask what you know before the loop starts:

| Use | When |
|---|---|
| `for` | you know how many times: count from a to b, walk an array |
| `while` | you loop until something happens: digits run out, a condition flips |
| `do-while` | the body must run at least once: menus, "enter again" input checks |

Any loop can be rewritten as any other, so this is about readability. A reader who sees `for (int i = 0; i < n; i++)` knows instantly that it runs `n` times; a `while` says "watch the condition, it's going to change inside".

### Coming from C++: three small differences

**The condition must be a `boolean`.** You saw this with `if` in 03, and it applies to loops too. The C++ idiom `while (1)` doesn't compile in Java; write `while (true)`. Likewise `while (n)` must become `while (n > 0)` or `while (n != 0)`.

**No reusing a name in an inner loop.** A variable declared in the `for` header exists only inside that loop, as in C++. But Java is stricter about nesting: you can't declare a variable with the same name as one that's still in scope. So this is a compile error in Java (`variable i is already defined`):

```java
for (int i = 0; i < 5; i++) {
    for (int i = 0; i < 2; i++) {   // compile error in Java
        System.out.print(i);
    }
}
```

The same code compiles in C++, where the inner `i` quietly hides the outer one. That's usually a bug, so Java forbids it outright. Two loops one *after* the other can both use `i`, because the first `i` is gone before the second is born.

**`break` can leave more than one loop.** In nested loops, a plain `break` leaves only the **innermost** loop, same as C++. Java also lets you name a loop with a **label** and break out of it directly. Suppose you want the first pair of digits 1–9 whose product is 12:

```java
outer:                                   // a label: a name for the loop below
for (int i = 1; i <= 9; i++) {
    for (int j = 1; j <= 9; j++) {
        if (i * j == 12) {
            System.out.println(i + " x " + j + " = 12");
            break outer;                 // leaves BOTH loops
        }
    }
}
```

This prints only `2 x 6 = 12`. With a plain `break` instead, only the inner loop would stop; the outer loop would carry on with `i = 3`, and you'd also get `3 x 4`, `4 x 3` and `6 x 2`. C++ has no labelled break, so there you'd use a flag that the outer loop checks:

```cpp
#include <iostream>
int main() {
    bool found = false;
    for (int i = 1; i <= 9 && !found; i++) {
        for (int j = 1; j <= 9; j++) {
            if (i * j == 12) {
                std::cout << i << " x " << j << " = 12\n";
                found = true;
                break;              // leaves the inner loop only
            }
        }
    }
}
```

That also prints `2 x 6 = 12`. The flag version works in Java too, and some markers prefer it, but `break outer;` is shorter and says exactly what you mean. (`continue outer;` exists as well: it jumps to the next pass of the outer loop.)

> **Remember:** a plain `break` or `continue` affects only the innermost loop. Use a label (`break outer;`) or a flag to get out of several.

## 2. Digit problems: the `% 10` / `/ 10` loop

Many lab questions are about the digits of a number: their sum, how many there are, the number reversed, whether it's a palindrome. They all use one trick, and it's worth seeing why it works.

In base 10, the last digit of `n` is the remainder when you divide by 10: `1234 % 10` is `4`. And integer division by 10 chops that digit off: `1234 / 10` is `123` (integer division throws away the fraction, as you saw in j02). So a loop that does "look at `n % 10`, then `n /= 10`" visits the digits from right to left, and stops when `n` reaches 0 because nothing is left.

```text
t      t % 10   t / 10
1234     4       123
 123     3        12
  12     2         1
   1     1         0   -> stop
```

Here's the loop doing four jobs at once on `12321`, plus a factorial at the end:

```java
public class Main {
    public static void main(String[] args) {
        int n = 12321;
        int sum = 0, count = 0, rev = 0;
        int t = n;                    // work on a copy, keep n for comparing
        while (t > 0) {
            int d = t % 10;
            sum += d;
            count++;
            rev = rev * 10 + d;       // append d to the reversed number
            t /= 10;
        }
        System.out.println("sum=" + sum + " count=" + count + " rev=" + rev);
        System.out.println(rev == n ? "palindrome" : "not palindrome");

        long fact = 1;                // 13! already overflows int
        for (int i = 2; i <= 15; i++) fact *= i;
        System.out.println("15! = " + fact);
    }
}
```

This prints `sum=9 count=5 rev=12321`, then `palindrome`, then `15! = 1307674368000`.

The line that needs a moment is `rev = rev * 10 + d`. Multiplying by 10 shifts every digit of `rev` one place left and leaves a 0 at the end; adding `d` puts the new digit in that empty slot. Starting from 1234: rev goes 0 → 4 → 43 → 432 → 4321. Notice also `int t = n;`. The loop destroys the number it works on (it ends at 0), so we loop on a copy and keep `n` for the palindrome comparison.

Two edge cases. For `n = 0` the loop never runs, so `count` stays 0; if 0 should count as one digit, handle it separately. And the factorial uses `long` because `13!` is about 6.2 billion, past the `int` limit of about 2.1 billion, and overflow wouldn't warn you (j02). A `long` holds factorials up to `20!`.

## 3. Primes, GCD, Fibonacci, counting factors

Four more classics, each with an idea that makes it fast. Read the program first, then the reasons below it.

```java
public class Main {
    public static void main(String[] args) {
        // Primes up to 30: try divisors only up to sqrt(n)
        for (int n = 2; n <= 30; n++) {
            boolean prime = true;
            for (int i = 2; i * i <= n; i++) {
                if (n % i == 0) { prime = false; break; }
            }
            if (prime) System.out.print(n + " ");
        }
        System.out.println();

        // GCD by Euclid: gcd(a, b) = gcd(b, a % b)
        int a = 48, b = 18;
        while (b != 0) { int r = a % b; a = b; b = r; }
        System.out.println("gcd = " + a);

        // First 10 Fibonacci numbers
        int f1 = 0, f2 = 1;
        for (int i = 0; i < 10; i++) {
            System.out.print(f1 + " ");
            int next = f1 + f2; f1 = f2; f2 = next;
        }
        System.out.println();

        // Number of factors in O(sqrt m): divisors come in pairs (i, m / i)
        int m = 36, cnt = 0;
        for (int i = 1; i * i <= m; i++) {
            if (m % i == 0) cnt += (i == m / i) ? 1 : 2;   // 6 * 6: count once
        }
        System.out.println("factors of 36 = " + cnt);
    }
}
```

The output is `2 3 5 7 11 13 17 19 23 29`, then `gcd = 6`, then `0 1 1 2 3 5 8 13 21 34`, then `factors of 36 = 9`.

**Why stop the prime check at `i * i <= n`?** If `n` has a divisor, write `n = a × b`. Both `a` and `b` can't be bigger than √n, because then their product would be bigger than n. So if `n` has any divisor besides 1 and itself, it has one that's at most √n, and checking up to √n is enough. For n = 10⁹ that's about 31,623 steps instead of a billion. Writing the test as `i * i <= n` avoids `Math.sqrt` and its floating-point rounding. (For n close to `Integer.MAX_VALUE`, `i * i` itself can overflow, so write `(long) i * i <= n`.)

**Why does Euclid's GCD work?** Any number that divides both `a` and `b` also divides `a % b`, because `a % b` is `a` minus some multiple of `b`. So `gcd(a, b) = gcd(b, a % b)`, and the numbers shrink fast. Trace 48 and 18: (48, 18) → (18, 12) → (12, 6) → (6, 0). When `b` hits 0, the answer is `a` = 6. Once you have the GCD, the LCM is `a / gcd * b`. Dividing before multiplying keeps the intermediate value small, so it's less likely to overflow.

**Fibonacci** keeps only the last two numbers, `f1` and `f2`, and slides them forward each pass. The three-line shuffle `next = f1 + f2; f1 = f2; f2 = next;` is the same "use a temporary so you don't overwrite a value you still need" idea as swapping.

**Counting factors** uses the same pairing as the prime check. Divisors of 36 come in pairs that multiply to 36: (1, 36), (2, 18), (3, 12), (4, 9), (6, 6). Every pair has its smaller member at most √36 = 6, so we loop `i` up to 6 and count 2 for each divisor found, except `6 × 6`, where both members are the same number and we count it once. That gives 2 + 2 + 2 + 2 + 1 = 9.

> **Uni angle:** "count the factors" and "is it prime?" are standard exam questions, and the follow-up is almost always "what's the time complexity?". The answer is O(√n), and the reason is the pairing argument above. Say it in one sentence and you've earned the marks.

## 4. Pattern printing: the method

Pattern questions look like art and are really bookkeeping. Every pattern is a **grid** of characters printed row by row, and every row is built from a few runs of the same thing: some spaces, then some stars, say. So instead of guessing loop bounds, answer three questions:

1. **Rows:** how many? That's the outer loop, `for (int i = 1; i <= n; i++)`.
2. **Per row:** what goes in row `i`, and how many of each, **as a formula in `i`**? Usually some spaces, then some stars or numbers.
3. **Print it:** one inner loop per kind of thing, then `System.out.println()` to end the row.

The step people skip is writing a small table for `n = 4` before coding. Two minutes of table saves twenty minutes of trial and error. All the examples below use `n = 4` and go inside this template:

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        // pattern code goes here
    }
}
```

We count rows and columns from 1 here, because the formulas come out cleaner (row 1 has 1 star) and it matches how exam questions describe shapes.

### Right triangle and inverted triangle

The simplest shape: row `i` has `i` stars and nothing else. So the inner loop runs from 1 to `i`.

```java
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= i; j++) {
        System.out.print("*");
    }
    System.out.println();
}
```

```
*
**
***
****
```

The inverted version (`****`, `***`, `**`, `*`) has 4 stars in row 1 and 1 in row 4. What formula in `i` gives 4, 3, 2, 1? `n - i + 1`. So only the inner condition changes, to `j <= n - i + 1`. Want the stars spaced out, like `* * *`? Print `"* "` instead of `"*"`. That's the only change.

### Pyramid

Now the table earns its keep. A centred pyramid has spaces on the left that shrink, and stars that grow by two each row:

| Row i | spaces | stars |
|---|---|---|
| 1 | 3 | 1 |
| 2 | 2 | 3 |
| 3 | 1 | 5 |
| 4 | 0 | 7 |
| i | n - i | 2i - 1 |

Spaces go down by one per row, starting from `n - 1`, so they're `n - i`. Stars are the odd numbers 1, 3, 5, 7, which is `2i - 1`. Check one row before trusting it: row 3 has 4 − 3 = 1 space and 2·3 − 1 = 5 stars. Matches. Now the code writes itself, one inner loop per column of the table:

```java
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= n - i; j++) {
        System.out.print(" ");
    }
    for (int j = 1; j <= 2 * i - 1; j++) {
        System.out.print("*");
    }
    System.out.println();
}
```

```
   *
  ***
 *****
*******
```

Two inner loops can both use `j`: each `j` lives only inside its own loop, and the first is gone before the second is declared.

### Diamond

A diamond is a pyramid of `n` rows followed by an upside-down pyramid of `n - 1` rows (the widest row isn't repeated). The neat trick for the bottom half: keep the **same formulas** and run `i` **backwards**, from `n - 1` down to 1. Row "3" of the pyramid looks the same whether you reach it going up or coming down.

```java
for (int i = 1; i <= n; i++) {                 // top half
    for (int j = 1; j <= n - i; j++) System.out.print(" ");
    for (int j = 1; j <= 2 * i - 1; j++) System.out.print("*");
    System.out.println();
}
for (int i = n - 1; i >= 1; i--) {             // bottom half
    for (int j = 1; j <= n - i; j++) System.out.print(" ");
    for (int j = 1; j <= 2 * i - 1; j++) System.out.print("*");
    System.out.println();
}
```

```
   *
  ***
 *****
*******
 *****
  ***
   *
```

### Number patterns

Number patterns have the same shapes; only **what you print in each cell** changes. So the question to ask is: does the cell show its column `j`, its row `i`, or a counter that keeps running?

```java
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= i; j++) {
        System.out.print(j);        // column number
    }
    System.out.println();
}
```

```
1
12
123
1234
```

Change `print(j)` to `print(i)` and every cell shows its row: `1 / 22 / 333 / 4444`. Change it to `print(n - j + 1)` and the columns count down from `n`: `4 / 43 / 432 / 4321`. Same loops, different cell.

### Floyd's triangle

Floyd's triangle numbers every cell 1, 2, 3, ... reading row by row. The number doesn't depend on `i` or `j` alone; it's a **counter** that keeps going across rows. So it must be declared **outside both loops**, where nothing resets it.

```java
int num = 1;
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= i; j++) {
        System.out.print(num + " ");
        num++;
    }
    System.out.println();
}
```

```
1 
2 3 
4 5 6 
7 8 9 10 
```

(Each line ends with a space, because every number prints `num + " "`. Exams almost never care; if yours does, print the space *before* every number except the first.)

### Hollow square

So far every row was "runs of the same thing". A hollow square breaks that: whether a cell gets a `*` depends on **where** it is. It's `*` on the border, a space inside. So we visit every cell of the n × n grid and decide with an `if`, which is where 03 meets 04. The border is the first or last row, or the first or last column.

```java
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= n; j++) {
        boolean border = (i == 1 || i == n || j == 1 || j == n);
        System.out.print(border ? "*" : " ");
    }
    System.out.println();
}
```

```
****
*  *
*  *
****
```

This "condition per cell" idea is a whole family. An X is the two diagonals: `j == i || j == n - i + 1`. A hollow triangle is `j == 1 || j == i || i == n` inside the right-triangle loops. A checkerboard is `(i + j) % 2 == 0`. Once you can describe *which cells* get a star as a condition on `i` and `j`, the code is the same every time.

> **In one sentence:** decide the rows, write each row's contents as formulas in `i` (or a condition on `i` and `j` for hollow shapes), and give each run its own inner loop.

## ⚠️ Exam & interview traps

- **A semicolon after the header.** You write `for (int i = 0; i < 5; i++);` and then a block underneath. The `;` is an empty loop body that runs 5 times doing nothing; the block below is an ordinary block that runs once after the loop. Delete the `;`. (Same trap as `if (...);` in 03.)
- **Off by one.** `for (int i = 0; i <= n; i++)` runs `n + 1` times, not `n`. Pick one convention and stick to it: `0..n-1` with `i < n` for arrays, or `1..n` with `i <= n` for "row 1 to row n" patterns. Mixing them is how you get an extra row.
- **The infinite loop.** `while (n > 0) { sum += n % 10; }` never changes `n`, so the condition never becomes false and the program hangs. Every `while` needs something inside that moves it towards stopping; here, `n /= 10`.
- **Destroying the input.** Reversing with `n /= 10` leaves `n == 0`, so a later `rev == n` compares against 0, and nothing is a palindrome. Loop on a copy `t` and keep `n`.
- **Overflow in loops.** Factorial in an `int` is wrong from `13!` on, and Java doesn't warn you: you get a believable-looking wrong number. Use `long`, which is good up to `20!`.
- **A counter in the wrong place.** Floyd's `num` declared inside the outer loop restarts at 1 every row, so you print `1 / 1 2 / 1 2 3`. A value that must survive across rows lives outside both loops.
- **Expecting `break` to leave everything.** A `break` in the inner loop stops only the inner loop, so the outer loop keeps going and finds more answers. Use `break outer;` or a flag.

## 🔁 Same thing in C++

The loops themselves (`for`, `while`, `do-while`, `break`, `continue`) are **identical**. The differences are around them:

| Topic | Java | C++ |
|---|---|---|
| Printing without a newline | `System.out.print("*");` | `cout << '*';` |
| Ending a line | `System.out.println();` | `cout << '\n';` (faster than `endl`) |
| Loop forever | `while (true)` | `while (true)` or `while (1)` |
| Same name in an inner loop | compile error | allowed (inner hides outer) |
| Leave nested loops | `break outer;` (labels) | a flag, or `goto` |
| `int` overflow | wraps around (defined) | undefined behaviour |
| GCD | write it yourself | `std::gcd(a, b)` (C++17) |

## 🧪 Exam drill: predict, then check

Work each one out on paper before opening the answer.

**D1. Predict the output.**
```java
for (int i = 10; i > 0; i -= 3) System.out.print(i + " ");
```
<details><summary>Answer</summary>

`10 7 4 1 `. Start at 10, subtract 3 each time: 10, 7, 4, 1. The next value would be −2, which fails `i > 0`, so the loop stops.
</details>

**D2. What is `c` at the end?**
```java
int c = 0;
for (int i = 0; i < 4; i++)
    for (int j = i; j < 4; j++)
        c++;
```
<details><summary>Answer</summary>

`10`. The inner loop starts at `i`, so it runs 4 times when `i = 0`, then 3, 2 and 1: 4 + 3 + 2 + 1 = 10. This "inner loop starts at `i`" shape is the triangle pattern in disguise, and in general it runs n(n+1)/2 times, which is O(n²).
</details>

**D3. Does it compile?**
```java
for (int i = 0; i < 3; i++) {
    System.out.print(i);
}
System.out.println(i);
```
<details><summary>Answer</summary>

No. `i` was declared in the `for` header, so it exists only inside the loop; the last line refers to a variable that's out of scope. If you need the value after the loop, declare `int i;` before it and write `for (i = 0; i < 3; i++)`.
</details>

**D4. Predict the output.**
```java
int n = 5;
do {
    n--;
} while (n > 10);
System.out.println(n);
```
<details><summary>Answer</summary>

`4`. The body runs once before the condition is checked, so `n` becomes 4, then `4 > 10` is false and the loop ends. A `while` loop with the same condition would never run, and would print `5`.
</details>

**D5. How many lines does this print?**
```java
for (int i = 1; i <= 9; i++)
    for (int j = 1; j <= 9; j++)
        if (i * j == 12) { System.out.println(i + " x " + j); break; }
```
<details><summary>Answer</summary>

Four: `2 x 6`, `3 x 4`, `4 x 3`, `6 x 2`. The `break` leaves only the inner loop, so every `i` that has a partner gets its own line. To stop after the first, label the outer loop and use `break outer;` (section 1).
</details>

## 🏋️ Practice

Each solution is the code that goes inside the template from section 4, where `n` is already read.

**1. Armstrong number.** Read `n` and print `Armstrong` if it equals the sum of its digits each raised to the number of digits (153 = 1³ + 5³ + 3³), else `Not Armstrong`.

<details><summary>Hint</summary>

You need the number of digits *before* you can raise anything to that power. How many passes over the digits does that suggest? And remember from j02 that `Math.pow` returns a `double`.
</details>
<details><summary>Solution</summary>

This is two digit loops in a row. The first only counts the digits, because the exponent must be known before we start summing. The second takes each digit and raises it to that power. For the power we multiply in a small loop instead of using `Math.pow`, which returns a `double` and would need a cast (and can round). Each loop works on its own copy `t`, so `n` survives for the final comparison.

```java
int digits = 0;
for (int t = n; t > 0; t /= 10) digits++;
int sum = 0;
for (int t = n; t > 0; t /= 10) {
    int d = t % 10;
    int p = 1;
    for (int k = 0; k < digits; k++) p *= d;   // integer power, no Math.pow
    sum += p;
}
System.out.println(sum == n ? "Armstrong" : "Not Armstrong");
```
O(d²) for a d-digit number: d digits, each raised to the power d by a d-step loop. With at most 10 digits in an `int`, that's tiny.
</details>

**2. Right-aligned triangle.** Print this for n = 4:

```
   *
  **
 ***
****
```

<details><summary>Hint</summary>

Make the table: for rows 1 to 4, how many spaces and how many stars? Then write each as a formula in `i`.
</details>
<details><summary>Solution</summary>

The table gives spaces 3, 2, 1, 0 and stars 1, 2, 3, 4. Spaces are `n - i` (same as the pyramid) and stars are `i` (same as the right triangle). So it's the pyramid's space loop glued to the triangle's star loop.

```java
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= n - i; j++) System.out.print(" ");
    for (int j = 1; j <= i; j++) System.out.print("*");
    System.out.println();
}
```
O(n²) characters printed, which is the size of the output, so you can't do better.
</details>

**3. Letter triangle.** Print this for n = 4:

```
A
A B
A B C
A B C D
```

<details><summary>Hint</summary>

The shape is the right triangle. What does a cell show: its row or its column? How do you turn the number 3 into the letter `C`?
</details>
<details><summary>Solution</summary>

Every row starts again at `A`, so the cell depends on the column `j`, not the row. Column 1 is `A`, column 2 is `B`, so column `j` is the letter `j - 1` places after `'A'`. A `char` is a number (j02), so that's `'A' + j - 1`. That sum is an `int`, so we cast it back with `(char)` to print a letter rather than a code like 65.

```java
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= i; j++) {
        System.out.print((char) ('A' + j - 1) + " ");
    }
    System.out.println();
}
```
O(n²). Without the cast, the first row would print `65 `.
</details>

**4. 0-1 triangle.** Print this for n = 4:

```
1
0 1
1 0 1
0 1 0 1
```

<details><summary>Hint</summary>

Look at row 1, column 1, and row 2, column 2: both are 1. Row 2, column 1 is 0. What do `i + j` look like for the 1s compared with the 0s?
</details>
<details><summary>Solution</summary>

The values alternate along each row, and each row starts with the opposite of the row above. That's a checkerboard, which means a parity condition. Testing a few cells: (1,1) → 2 and (2,2) → 4 hold `1`, while (2,1) → 3 holds `0`. So the cell is `1` exactly when `i + j` is even.

```java
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= i; j++) {
        System.out.print((i + j) % 2 == 0 ? "1 " : "0 ");
    }
    System.out.println();
}
```
O(n²).
</details>

**5. Hollow pyramid.** Print this for n = 4:

```
   *
  * *
 *   *
*******
```

<details><summary>Hint</summary>

The outline is the normal pyramid: same spaces, same width per row. Which cells of each row keep their star?
</details>
<details><summary>Solution</summary>

Start from the pyramid, keeping `n - i` leading spaces and a row width of `2i - 1`. Then, as with the hollow square, decide per cell. A cell keeps its `*` if it's the first in its row (`j == 1`), the last (`j == 2 * i - 1`), or anywhere in the bottom row (`i == n`). Every other cell becomes a space.

```java
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= n - i; j++) System.out.print(" ");
    for (int j = 1; j <= 2 * i - 1; j++) {
        boolean edge = (j == 1 || j == 2 * i - 1 || i == n);
        System.out.print(edge ? "*" : " ");
    }
    System.out.println();
}
```
O(n²). Row 1 has width 1, so its only cell is both first and last, which gives the single tip star.
</details>

## ✅ Checklist

- I can choose between `for`, `while` and `do-while`, and say what `break` and `continue` do in nested loops.
- I know the Java-only bits: `while (true)` not `while (1)`, no reusing a name in an inner loop, and `break outer;`.
- I can write sum of digits, reverse, palindrome, factorial (in `long`), prime check (√n), GCD, Fibonacci and factor counting from memory, and explain why √n is enough.
- I can build a row table (spaces and stars as formulas in `i`) before coding a pattern.
- I can print triangles, pyramids, diamonds, Floyd's triangle and hollow shapes.
- I know when a pattern needs a condition on `i` and `j` per cell, or a counter declared outside the loops.

## Where this leads

You've now written the same pieces of code over and over: a digit loop, a prime check, a GCD. The next lesson packs each of them into a **method** with a name, so you write it once and call it everywhere. It also shows a different way to repeat work, recursion.

Next: [05 · Functions and Recursion](05-functions-and-recursion.md)
