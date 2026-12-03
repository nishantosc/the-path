# 03 · if-else and switch

**You'll be able to:** write any decision-making lab problem (grades, leap years, triangles, menus) and avoid the comparison bugs examiners love.

---

## 1. `if`, `else if`, `else`

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        if (n > 0) {
            System.out.println("positive");
        } else if (n < 0) {
            System.out.println("negative");
        } else {
            System.out.println("zero");
        }
    }
}
```

Input `-4` -> Output: `negative`.

How an **else-if ladder** works: conditions are checked **top to bottom**, the **first** true one runs, the rest are skipped. `else` runs only if nothing matched.

- The condition must be a `boolean`. With `int n`, `if (n)` and `if (n = 5)` won't compile in Java (unlike C++). One hole remains: with a `boolean done`, `if (done = true)` compiles, assigns, and is always true. Write `if (done)`.
- Always use braces. Without them only the **next single statement** belongs to the `if`, whatever the indentation says.

### Nested if

An `if` inside another `if`, for when the second question only makes sense after the first one is answered. The triangle checker in section 2 is a typical nested if: first "is it a triangle?", then "which kind?". If the inner `if` has no `else`, you can usually flatten it with `&&`: `if (age >= 18 && hasId)`.

---

## 2. Classic lab patterns

### Even/odd and max of three

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
        System.out.println(a + (a % 2 == 0 ? " is even" : " is odd"));

        int max;
        if (a >= b && a >= c) {
            max = a;
        } else if (b >= c) {      // here we already know a is not the max
            max = b;
        } else {
            max = c;
        }
        System.out.println("max = " + max);
    }
}
```

Input `7 12 9` -> Output: `7 is odd` then `max = 12`.

Watch ties. The common wrong version `if (a > b && a > c) ... else if (b > a && b > c) ... else max = c;` prints `3` for input `5 5 3`, because neither strict test is true. Using `>=` avoids this.

### Leap year

Divisible by 4, **except** centuries, **unless** divisible by 400:

```java
boolean leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
```

2024 -> leap, 1900 -> not leap, 2000 -> leap. Memorize this line.

### Grade calculator (order matters)

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int marks = sc.nextInt();
        if (marks < 0 || marks > 100) {
            System.out.println("Invalid");
        } else if (marks >= 90) {
            System.out.println("A");
        } else if (marks >= 80) {           // no need for "&& marks < 90"
            System.out.println("B");
        } else if (marks >= 70) {
            System.out.println("C");
        } else if (marks >= 60) {
            System.out.println("D");
        } else {
            System.out.println("F");
        }
    }
}
```

Input `84` -> Output: `B`.

If you put `marks >= 60` **first**, every passing student gets a D. Go from the highest threshold down.

### Triangle validity

Three sides form a triangle if **each** pair sums to more than the third:

```java
if (a + b > c && a + c > b && b + c > a) {
    if (a == b && b == c)                 System.out.println("Equilateral");
    else if (a == b || b == c || a == c)  System.out.println("Isosceles");
    else                                  System.out.println("Scalene");
} else {
    System.out.println("Not a triangle");
}
```

`3 4 5` -> Scalene, `5 5 8` -> Isosceles, `1 2 3` -> Not a triangle (1 + 2 is not > 3). Check equilateral **before** isosceles.

---

## 3. The ternary operator `? :`

`condition ? valueIfTrue : valueIfFalse` is an **expression**: it produces a value.

```java
public class Main {
    public static void main(String[] args) {
        int a = 8, b = 13;
        int max = (a > b) ? a : b;
        String parity = (a % 2 == 0) ? "even" : "odd";
        int max3 = (a > b) ? (a > 20 ? a : 20) : (b > 20 ? b : 20);
        System.out.println(max + " " + parity + " " + max3);
    }
}
```

Output: `13 even 20`. Nested ternaries like `max3` are legal but hard to read. Keep ternaries simple.

---

## 4. Classic `switch`

`switch` compares one value against constant cases. It works with `int`, `char`, `String`, and enums, **not** `long`, `double`, or `boolean`.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double a = sc.nextDouble();
        char op = sc.next().charAt(0);
        double b = sc.nextDouble();
        switch (op) {
            case '+':
                System.out.println(a + b);
                break;
            case '-':
                System.out.println(a - b);
                break;
            case '*':
            case 'x':                        // grouping: '*' or 'x'
                System.out.println(a * b);
                break;
            case '/':
                if (b == 0) {
                    System.out.println("Division by zero");
                } else {
                    System.out.println(a / b);
                }
                break;
            default:
                System.out.println("Unknown operator");
        }
    }
}
```

Input `7 / 2` -> `3.5`. Input `3 x 4` -> `12.0`. Input `3 ^ 4` -> `Unknown operator`.

### Fall-through: what happens without `break`

Execution **jumps** to the matching case and then runs **everything below it** until a `break` or the end of the switch.

```java
public class Main {
    public static void main(String[] args) {
        int x = 2;
        switch (x) {
            case 1:  System.out.println("one");
            case 2:  System.out.println("two");
            case 3:  System.out.println("three");
                     break;
            case 4:  System.out.println("four");
        }
    }
}
```

Output: `two`, then `three`. This is the #1 switch exam question. Find the matching case, then keep going until `break`.

---

## 5. Modern arrow `switch` (Java 14+)

No fall-through, no `break`, and it can **produce a value**. Use it if your course allows it; at minimum, be able to read it.

```java
public class Main {
    public static void main(String[] args) {
        int day = 6;
        String type = switch (day) {
            case 1, 2, 3, 4, 5 -> "Weekday";
            case 6, 7 -> "Weekend";
            default -> "Invalid";
        };
        System.out.println(type);

        String cmd = "stop";
        switch (cmd) {
            case "go" -> System.out.println("Moving");
            case "stop" -> System.out.println("Stopped");
            default -> System.out.println("?");
        }
    }
}
```

Output: `Weekend` then `Stopped`. A switch that produces a value must cover every case, so for `int`/`String` it needs `default`.

---

## 6. Comparing Strings and doubles

### Strings: use `.equals()`, never `==`

`==` checks whether two variables refer to the **same object**. `.equals()` checks whether the **text** is the same.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String input = sc.next();                          // user types: yes
        System.out.println(input == "yes");                // false (different objects)
        System.out.println(input.equals("yes"));           // true
        System.out.println(input.equalsIgnoreCase("YES")); // true
    }
}
```

Output (input `yes`): `false`, `true`, `true`.

Sometimes `==` happens to give `true` (two identical literals share one object), which hides the bug until the exam. Always use `.equals()`.

### doubles: don't use `==`

```java
public class Main {
    public static void main(String[] args) {
        double x = 0.1 + 0.2;
        System.out.println(x);
        System.out.println(x == 0.3);
        System.out.println(Math.abs(x - 0.3) < 1e-9);
    }
}
```

Output: `0.30000000000000004`, `false`, `true`. Decimals are stored approximately. Compare with a tolerance: `Math.abs(a - b) < 1e-9`.

---

## ⚠️ Exam & interview traps

- **String `==`:** `if (name == "Ali")` may be false even when the user typed `Ali`. Use `name.equals("Ali")`.
- **Missing `break`:** `case 1: x++; case 2: x++;` with value 1 increments **twice**.
- **No braces:** `if (a > b) max = a; System.out.println(max);` prints regardless of the condition.
- **`;` after `if`:** `if (x > 5); { System.out.println("big"); }` always prints: the `;` is an empty if-body.
- **Wrong ladder order:** `if (m >= 50) ... else if (m >= 90) ...` makes the 90 branch unreachable.
- **Double equality:** `0.1 + 0.2 == 0.3` is `false`. Use `Math.abs(a - b) < 1e-9`.

---

## 🔁 Same thing in C++

| Java | C++ |
|---|---|
| condition must be `boolean`: `if (n != 0)` | `if (n)` works (non-zero = true) |
| `if (x = 5)` -> compile error | compiles and assigns: a classic bug |
| `s.equals("yes")` | `s == "yes"` is correct for `std::string` |
| `switch` on `String` allowed | `switch` only on integers/chars/enums |
| arrow `switch` with `->` | no equivalent; use `break` |
| `cond ? a : b` | same |

---

## 🏋️ Practice

**1.** Read an integer and print `Fizz` if divisible by 3, `Buzz` if by 5, `FizzBuzz` if by both, otherwise the number.

<details><summary>Solution</summary>

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        if (n % 15 == 0) {               // check "both" FIRST
            System.out.println("FizzBuzz");
        } else if (n % 3 == 0) {
            System.out.println("Fizz");
        } else if (n % 5 == 0) {
            System.out.println("Buzz");
        } else {
            System.out.println(n);
        }
    }
}
```
</details>

**2.** Read a character and print `Vowel`, `Consonant`, or `Not a letter`. Handle both cases.

<details><summary>Solution</summary>

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        char c = Character.toLowerCase(sc.next().charAt(0));
        if (c < 'a' || c > 'z') {
            System.out.println("Not a letter");
        } else if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
            System.out.println("Vowel");
        } else {
            System.out.println("Consonant");
        }
    }
}
```
</details>

**3.** Predict the output:

```java
int x = 3;
switch (x) {
    case 1: System.out.print("A");
    case 3: System.out.print("B");
    case 4: System.out.print("C");
    default: System.out.print("D");
    case 5: System.out.print("E"); break;
}
```

<details><summary>Solution</summary>

`BCDE`. It jumps to `case 3`, then falls through everything below it (including `default` and `case 5`) until the `break`.
</details>

**4.** Read a month (1–12) and a year. Print the number of days in that month using a `switch` and the leap year rule.

<details><summary>Solution</summary>

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int m = sc.nextInt(), y = sc.nextInt();
        int days;
        switch (m) {
            case 4: case 6: case 9: case 11:
                days = 30;
                break;
            case 2:
                boolean leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
                days = leap ? 29 : 28;
                break;
            default:
                days = 31;
        }
        System.out.println(days);
    }
}
```
</details>

**5.** Read `a b c` for `ax² + bx + c = 0` (a ≠ 0). Print both roots to 2 decimals, the single root if the discriminant is 0, or `No real roots`.

<details><summary>Solution</summary>

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double a = sc.nextDouble(), b = sc.nextDouble(), c = sc.nextDouble();
        double d = b * b - 4 * a * c;
        if (d > 0) {
            double r1 = (-b + Math.sqrt(d)) / (2 * a);
            double r2 = (-b - Math.sqrt(d)) / (2 * a);
            System.out.printf("%.2f %.2f%n", r1, r2);
        } else if (d == 0) {
            System.out.printf("%.2f%n", -b / (2 * a));
        } else {
            System.out.println("No real roots");
        }
    }
}
```

Note `(2 * a)`: `-b / 2 * a` means `(-b / 2) * a`.

`d == 0` breaks the "no `==` on doubles" rule on purpose: with small whole-number inputs, `b * b - 4 * a * c` is computed exactly, so it's safe here. With decimal inputs, use `Math.abs(d) < 1e-9`. Small catch: for `1 0 0` the single root is `-0.0 / 2`, which prints `-0.00`. Add `+ 0.0` (`-b / (2 * a) + 0.0`) to turn `-0.0` into `0.0`.
</details>

---

## ✅ Checklist

- I can write else-if ladders in the right order (highest threshold first).
- I can code even/odd, max of 3, leap year, grades, and triangle checks from memory.
- I can trace a classic `switch` with missing `break`s and predict the output.
- I can read and write an arrow `switch` and a ternary expression.
- I always compare Strings with `.equals()` and doubles with a tolerance.

---

Next: [04 · Loops and Pattern Printing](04-loops-and-patterns.md)
