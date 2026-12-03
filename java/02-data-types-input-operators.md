# 02 · Data Types, Input & Operators

**You'll be able to:** pick the right type, read any exam-style input with `Scanner`, and predict the result of tricky arithmetic.

---

## 1. The 8 primitive types

| Type | Size | Range / values | Use it for |
|---|---|---|---|
| `byte` / `short` | 1 / 2 bytes | -128..127 / -32,768..32,767 | rarely |
| **`int`** | 4 bytes | about ±2.1 × 10⁹ (`Integer.MAX_VALUE` = 2,147,483,647) | default whole number |
| **`long`** | 8 bytes | about ±9.2 × 10¹⁸ | big counts, products, sums |
| `float` | 4 bytes | ~7 digits precision | rarely (needs `f`: `1.5f`) |
| **`double`** | 8 bytes | ~15 digits precision | default decimal number |
| **`char`** | 2 bytes | one character `'A'`, stored as a number 0..65535 | letters, digits |
| **`boolean`** | — | `true` / `false` | conditions |

`String` is **not** a primitive. It's a class (capital S).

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

Constants use `UPPER_SNAKE_CASE`. Local variables must be assigned before use: `int x; System.out.println(x);` is a compile error.

---

## 2. Integer overflow and when to use `long`

`int` silently **wraps around** past its max. No error, just a wrong answer.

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

Rules of thumb:

- Values can exceed ~2 × 10⁹? Use `long` (sums of many big numbers, products, factorials past 12!).
- `long x = a * b;` with `int a, b` still overflows: the multiply happens in `int`. Cast one operand: `(long) a * b`.
- An integer literal bigger than `int` needs `L`: `long t = 3000000000L;` (without `L`: compile error).

---

## 3. Casting, widening, and char ↔ int

**Widening** (small -> big) is automatic: `byte -> short -> int -> long -> float -> double`, and `char -> int`.
**Narrowing** (big -> small) needs an explicit cast and may lose information.

A `char` is a number (its Unicode code): `'A'` = 65, `'a'` = 97, `'0'` = 48.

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

`'7' - '0'` is the standard way to turn a digit character into its value. You'll use it constantly with Strings.

---

## 4. Reading input with `Scanner`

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

Input `5 9000000000` on line 1 and `2.5 hello world` on line 2 prints `5 9000000000 2.5 hello`: `next()` reads only `hello`. To read a whole line with spaces, use `nextLine()`. Scanner has no `nextChar()`: use `sc.next().charAt(0)`.

Two things C++ `cin` doesn't do:

- If the next token isn't a number, `nextInt()` throws `InputMismatchException` (crash), where `cin` would just fail silently.
- `nextDouble()` follows your computer's locale. On a laptop set to a comma-decimal language (German, French, ...), typing `2.5` throws `InputMismatchException`. Fix: `sc.useLocale(java.util.Locale.US);` right after creating the Scanner.

### The leftover-newline trap

`nextInt()` reads the number but **leaves the newline** behind. A following `nextLine()` reads that empty rest-of-line.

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

Input `20` then `Ali Khan` on the next line -> Output: `Ali Khan is 20`. Without the extra `sc.nextLine()`, `fullName` would be `""`.

### Reading N numbers into an array

The most common exam input: first `n`, then `n` numbers.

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

Input `4` then `10 20 30 45` prints `Sum = 105` and `Average = 26.25`.

---

## 5. Arithmetic operators

`+ - * / %`. The big one: **int / int is integer division** (truncates toward zero).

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

- `x % 2 == 0` checks even. For odd use `x % 2 != 0`, **not** `x % 2 == 1` (fails for negatives: `-3 % 2 == -1`).
- `((a % m) + m) % m` gives a non-negative remainder. Needed for modular arithmetic and circular arrays.
- Integer division (or `%`) by zero throws `ArithmeticException`. Double division by zero doesn't crash: `1.0 / 0` is `Infinity` and `0.0 / 0` is `NaN`.

---

## 6. `++`/`--` and compound assignment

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

---

## 7. Relational and logical operators

Relational `== != < > <= >=` give a `boolean`. Logical: `&&` (and), `||` (or), `!` (not).

**Short-circuit:** `&&` stops if the left side is `false`; `||` stops if the left side is `true`. Use it to guard against errors.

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

Output: `safe`, then `false true`. Note `13 <= age <= 19` doesn't compile in Java (`boolean <= int`).

**Precedence (high to low), the part you need:** `++ -- !` -> `* / %` -> `+ -` -> `< > <= >=` -> `== !=` -> `&&` -> `||` -> `?:` -> `= += ...`. When in doubt, add parentheses.

---

## 8. Math methods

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

`int p = Math.pow(2, 10);` is a compile error. For integer powers, multiply in a loop instead of using `pow`.

---

## ⚠️ Exam & interview traps

- **Overflow with long on the left:** `long r = 100000 * 100000;` gives `1410065408`. Fix: `100000L * 100000`.
- **Integer division:** `double avg = sum / n;` with `int sum, n` loses the decimals. Fix: `(double) sum / n`.
- **Negative modulo:** `-7 % 3 == -1`. Use `((a % m) + m) % m` for 0..m-1, and `x % 2 != 0` for odd.
- **Post vs pre increment:** `int x = 5; int y = x++ + ++x;` -> `y = 5 + 7 = 12`, `x = 7`.
- **Compound assignment hides a cast:** `int n = 5; n += 1.9;` compiles (n = 6), but `n = n + 1.9;` doesn't.
- **Scanner leftover newline:** `nextInt()` then `nextLine()` returns `""`. Add one `sc.nextLine();` in between.

---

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

---

## 🏋️ Practice

**1.** Read two integers and print their sum, difference, product, integer quotient, and remainder on one line, separated by spaces.

<details><summary>Solution</summary>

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

The parentheses matter: without them `" " + a + b` would concatenate.
</details>

**2.** Read a temperature in Celsius (double) and print Fahrenheit with 1 decimal. `F = C * 9 / 5 + 32`.

<details><summary>Solution</summary>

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

`c * 9` is a double first, so it's safe. `(9 / 5) * c + 32` would be wrong: `9 / 5` is `1`.
</details>

**3.** Read a lowercase letter and print its uppercase version and its position in the alphabet (a = 1). Input `d` -> `D 4`.

<details><summary>Solution</summary>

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
</details>

**4.** Read a number of seconds and print it as `H:MM:SS`. Input `3725` -> `1:02:05`.

<details><summary>Solution</summary>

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
</details>

**5.** Predict the output without running it:

```java
int a = 10, b = 3;
int c = a++ * 2 + --b;
double d = a / b + a % b;
System.out.println(a + " " + b + " " + c + " " + d);
System.out.println(-a % b + " " + ((-a % b) + b) % b);
```

<details><summary>Solution</summary>

```
11 2 22 6.0
-1 1
```

`a++ * 2` uses 10 -> 20, then a = 11. `--b` makes b = 2, so c = 22. `a / b = 11 / 2 = 5`, `a % b = 1`, sum `6` stored as `6.0`. `-11 % 2 = -1`, fixed: `(-1 + 2) % 2 = 1`.
</details>

---

## ✅ Checklist

- I can name the size and rough range of `int`, `long`, `double`, `char`, `boolean`.
- I can spot int overflow and fix it with `long` and `(long) a * b`.
- I can read ints, words, whole lines, and N numbers into an array with `Scanner`, avoiding the leftover-newline bug.
- I can predict integer division, `%` with negatives, and `x++` vs `++x`.
- I can convert between `char` and `int` (`'7' - '0'`, `(char)(c + 1)`), and I know `Math.pow`/`Math.sqrt` return `double`.

---

Next: [03 · if-else and switch](03-if-else-and-switch.md)
