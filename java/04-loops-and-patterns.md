# 04 · Loops and Pattern Printing

**You'll be able to:** pick the right loop, solve the standard number problems (digits, primes, GCD, Fibonacci), and print any star/number pattern by working out rows, columns, and what goes in each cell.

---

## 1. The three loops, `break` and `continue`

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

Output: `1 2 3 4 5 `, then `5 4 3 2 1 `, then `100` (the do-while body ran once even though `k < 3` was false), then `1 2 4 5 7 ` (3 and 6 skipped, stopped at 8).

| Use | When |
|---|---|
| `for` | you know how many times (count from a to b, walk an array) |
| `while` | you loop until something happens (digits run out, a condition flips) |
| `do-while` | the body must run at least once (menus, "enter again" input checks) |

A variable declared in the `for` header exists only inside that loop. In nested loops, `break` only leaves the **innermost** loop.

---

## 2. Digit problems: the `% 10` / `/ 10` loop

`n % 10` gives the last digit; `n / 10` removes it. Repeat while `n > 0`.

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

Output: `sum=9 count=5 rev=12321`, then `palindrome`, then `15! = 1307674368000`.

Edge case: for `n = 0` the loop never runs, so `count` is 0. If 0 should count as one digit, handle it separately.

---

## 3. Primes, GCD, Fibonacci, counting factors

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

Output: `2 3 5 7 11 13 17 19 23 29`, then `gcd = 6`, then `0 1 1 2 3 5 8 13 21 34`, then `factors of 36 = 9`.

Why `i * i <= n`? If `n = a × b`, one of `a`, `b` is at most √n, so checking up to √n is enough: about 31,623 steps for n = 10⁹ instead of 10⁹. (For n near `Integer.MAX_VALUE`, write `(long) i * i <= n` so `i * i` can't overflow.) LCM is `a / gcd * b`.

---

## 4. Pattern printing: the method

Every pattern is a grid. Don't guess; answer three questions:

1. **Rows:** how many? That's the outer loop `for (int i = 1; i <= n; i++)`.
2. **Per row:** what goes in it, and how many of each, **as a formula in `i`**? (Usually some spaces, then stars or numbers.)
3. **Print it:** one inner loop per kind of thing, then `System.out.println()` to end the row.

Write a small table for `n = 4` before coding. All examples use `n = 4` and go inside this template:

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

### Right triangle and inverted triangle

Row `i` has `i` stars.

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

Inverted (`****`, `***`, `**`, `*`): row `i` has `n - i + 1` stars, so change only the inner condition to `j <= n - i + 1`.

Want `* * *` with spaces? Print `"* "` instead of `"*"`. That's the only change.

### Pyramid

| Row i | spaces | stars |
|---|---|---|
| 1 | 3 | 1 |
| 2 | 2 | 3 |
| i | n - i | 2i - 1 |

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

### Diamond

A pyramid of `n` rows, then an upside-down pyramid of `n - 1` rows. For the bottom half, run `i` **backwards** with the same formulas.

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

Same shape as the right triangle; only **what you print** changes. Ask: does the cell show the column `j`, the row `i`, or a running counter?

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

Change `print(j)` to `print(i)` and you get `1 / 22 / 333 / 4444`. Change it to `print(n - j + 1)` and you get `4 / 43 / 432 / 4321`. Same loops, different cell.

### Floyd's triangle

A **counter** that keeps going across rows, so declare it **outside** both loops.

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

### Hollow square

Now the cell depends on **where** it is: `*` on the border, space inside. Border = first/last row or first/last column.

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

The same "condition per cell" idea gives an X (`j == i || j == n - i + 1`), a hollow triangle (`j == 1 || j == i || i == n`), and checkerboards (`(i + j) % 2 == 0`).

---

## ⚠️ Exam & interview traps

- **Semicolon after the header:** `for (int i = 0; i < 5; i++);` runs an empty body 5 times; the block below runs once.
- **Off by one:** `for (int i = 0; i <= n; i++)` runs `n + 1` times. Pick `0..n-1` (`i < n`) or `1..n` (`i <= n`).
- **Infinite loop:** `while (n > 0) { sum += n % 10; }` never changes `n`. Every `while` needs an update.
- **Destroying the input:** reversing with `n /= 10` leaves `n == 0`; compare against a saved copy.
- **Overflow in loops:** factorial in `int` goes wrong at 13!. Use `long` (good up to 20!).
- **Counter in the wrong place:** Floyd's `num` declared inside the outer loop restarts at 1 every row.

---

## 🔁 Same thing in C++

The loops (`for`, `while`, `do-while`, `break`, `continue`) are **identical**. The differences are around them:

| Java | C++ |
|---|---|
| `System.out.print("*");` | `cout << '*';` |
| `System.out.println();` | `cout << '\n';` (prefer it over `endl`, which is slower) |
| `int` overflow wraps | signed overflow is undefined behavior |
| GCD by hand | `std::gcd(a, b)` (C++17), or `__gcd(a, b)` in GCC |

---

## 🏋️ Practice

Each solution is the code that goes inside the template from section 4, where `n` is already read.

**1.** Read `n` and print `Armstrong` if it equals the sum of its digits each raised to the number of digits (153 = 1³ + 5³ + 3³), else `Not Armstrong`.

<details><summary>Solution</summary>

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
</details>

**2.** Print a right-aligned triangle (n = 4):

```
   *
  **
 ***
****
```

<details><summary>Solution</summary>

Row `i`: `n - i` spaces, then `i` stars.

```java
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= n - i; j++) System.out.print(" ");
    for (int j = 1; j <= i; j++) System.out.print("*");
    System.out.println();
}
```
</details>

**3.** Print the letter triangle (n = 4):

```
A
A B
A B C
A B C D
```

<details><summary>Solution</summary>

The cell depends on the column: letter number `j` is `(char) ('A' + j - 1)`.

```java
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= i; j++) {
        System.out.print((char) ('A' + j - 1) + " ");
    }
    System.out.println();
}
```
</details>

**4.** Print the 0-1 triangle (n = 4):

```
1
0 1
1 0 1
0 1 0 1
```

<details><summary>Solution</summary>

Cell `(i, j)` is `1` when `i + j` is even (row 1, col 1: 1 + 1 = 2, even).

```java
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= i; j++) {
        System.out.print((i + j) % 2 == 0 ? "1 " : "0 ");
    }
    System.out.println();
}
```
</details>

**5.** Print a hollow pyramid (n = 4):

```
   *
  * *
 *   *
*******
```

<details><summary>Solution</summary>

Same spaces and width as the pyramid (`n - i` spaces, `2i - 1` cells). A cell is `*` if it's the first or last in its row, or it's in the last row.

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
</details>

---

## ✅ Checklist

- I can choose between `for`, `while`, and `do-while` and use `break`/`continue` correctly.
- I can write sum of digits, reverse, palindrome, factorial, prime (√n), GCD, Fibonacci and factor counting from memory.
- I can build a row table (spaces, stars as formulas in `i`) before coding a pattern.
- I can print triangles, pyramids, diamonds, Floyd's triangle and hollow shapes.
- I know when a pattern needs a cell condition (`if` on `i`, `j`) or a counter outside the loops.

---

Next: [05 · Functions and Recursion](05-functions-and-recursion.md)
