# 01 · Basic Output

**You'll be able to:** write, compile and run a Java program, and print exactly the output an exam question asks for.

---

## 1. The smallest Java program

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}
```

Output:

```
Hello, Java!
```

Read it piece by piece:

| Piece | Meaning |
|---|---|
| `public class Main` | Every piece of Java code lives inside a class. A `public` class must be in a file with the **same name**: `Main.java`. |
| `public static void main(String[] args)` | The entry point. The JVM looks for exactly this signature. |
| `{ }` | Braces open and close a block (class body, method body). |
| `System.out.println(...)` | Print, then move to a new line. |
| `;` | Every statement ends with a semicolon. Class/method headers do **not**. |

Rules that cost marks:

- Java is **case-sensitive**: `system.out.println` and `Main` vs `main` are errors.
- `String` has a capital S. `string` does not exist.
- File `Main.java` must contain `public class Main`. A file named `main.java` or `Test.java` won't compile with `public class Main` inside.

---

## 2. Compiling and running

Two-step way (what the lab machines expect):

```
javac Main.java      # compiles -> creates Main.class (bytecode)
java Main            # runs the class (no .class, no .java)
```

One-step way (Java 11+), handy for quick tests:

```
java Main.java       # compiles in memory and runs
```

Common mistakes:

| You typed | Problem |
|---|---|
| `java Main.class` | Wrong. Give the class name: `java Main`. |
| `javac Main` | Wrong. `javac` needs the file name: `javac Main.java`. |
| Edited code, ran `java Main` | You ran the **old** `.class`. Recompile first. |

A **compile error** (missing `;`, wrong type) is reported by `javac` and nothing runs. A **runtime error** (dividing an int by zero) happens while `java` runs.

---

## 3. `println` vs `print`

`println` adds a newline **after** the text. `print` doesn't.

```java
public class Main {
    public static void main(String[] args) {
        System.out.print("A");
        System.out.print("B");
        System.out.println("C");
        System.out.println("D");
        System.out.println();        // empty line
        System.out.print("E");
    }
}
```

Output:

```
ABC
D

E
```

`System.out.println()` with no argument just prints a newline. That's how you end a row in pattern printing (lesson 04).

---

## 4. Escape sequences

Some characters can't be typed directly inside `"..."`. Use a backslash:

| Escape | Meaning |
|---|---|
| `\n` | newline |
| `\t` | tab |
| `\"` | double quote |
| `\'` | single quote (needed inside `char` literals: `'\''`) |
| `\\` | a single backslash |

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Line1\nLine2");
        System.out.println("Name:\tAli");
        System.out.println("She said \"hi\"");
        System.out.println("C:\\Users\\student");
    }
}
```

Output:

```
Line1
Line2
Name:	Ali
She said "hi"
C:\Users\student
```

---

## 5. String concatenation with `+`

`+` between a `String` and anything else joins them into a new String.

```java
public class Main {
    public static void main(String[] args) {
        int age = 19;
        String name = "Sara";
        System.out.println("Name: " + name + ", age: " + age);
    }
}
```

Output:

```
Name: Sara, age: 19
```

### The classic trap: left-to-right evaluation

`+` is evaluated **left to right**. Once the left side is a String, every following `+` is concatenation. Before that, numbers are **added**.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("1" + 2 + 3);     // "12" + 3
        System.out.println(1 + 2 + "3");     // 3 + "3"
        System.out.println("Sum: " + 2 + 3); // "Sum: 2" + 3
        System.out.println("Sum: " + (2 + 3));
        System.out.println('a' + 'b');       // chars are numbers!
        System.out.println("" + 'a' + 'b');
    }
}
```

Output:

```
123
33
Sum: 23
Sum: 5
195
ab
```

Fix: wrap arithmetic in parentheses. `'a' + 'b'` is `97 + 98 = 195` because two `char`s with `+` are added as integers (more in lesson 02).

---

## 6. Formatted output: `printf` and `String.format`

When an exam says "print to 2 decimal places", use `printf`.

| Specifier | For | Example |
|---|---|---|
| `%d` | int, long | `printf("%d", 42)` -> `42` |
| `%s` | String (works for anything) | `printf("%s", "hi")` -> `hi` |
| `%f` | double (6 decimals by default) | `printf("%f", 3.5)` -> `3.500000` |
| `%.2f` | double, 2 decimals (rounded) | `printf("%.2f", 3.14159)` -> `3.14` |
| `%c` | char | `printf("%c", 'x')` -> `x` |
| `%n` | newline (portable) | |
| `%5d` | width 5, right-aligned | `printf("%5d", 42)` -> `   42` |
| `%-5d` | width 5, left-aligned | `printf("%-5d|", 42)` -> `42   |` |

```java
public class Main {
    public static void main(String[] args) {
        String item = "Pen";
        int qty = 3;
        double price = 1.25;

        System.out.printf("%s x %d = %.2f%n", item, qty, qty * price);
        System.out.printf("[%5d]%n", 42);
        System.out.printf("[%-5d]%n", 42);
        System.out.printf("%.1f%%%n", 87.46);   // %% prints a literal %

        String s = String.format("%.3f", Math.PI);
        System.out.println("Pi is about " + s);
    }
}
```

Output:

```
Pen x 3 = 3.75
[   42]
[42   ]
87.5%
Pi is about 3.142
```

Notes:

- `printf` does **not** add a newline. End with `%n` (or `\n`).
- `String.format` takes the same arguments but **returns** a String instead of printing.
- The number and types of arguments must match the specifiers. `printf("%d", 3.5)` crashes at runtime with `IllegalFormatConversionException`.
- `printf` follows your computer's **language settings** (locale). On a laptop set to, say, German or French, `%.2f` prints `3,75` with a comma. If you see that, pass the locale explicitly: `System.out.printf(Locale.US, "%.2f%n", x);` (add `import java.util.Locale;`). C++ `printf` always uses a dot.

---

## 7. Comments

```java
public class Main {
    public static void main(String[] args) {
        // single-line comment: ignored by the compiler
        System.out.println("visible");

        /* multi-line comment
           spans several lines */

        /**
         * Javadoc comment: used to document classes and methods.
         */
        System.out.println("also visible"); // comment after code
    }
}
```

Output:

```
visible
also visible
```

Comments cannot be nested: `/* outer /* inner */ still here? */` is a compile error.

---

## ⚠️ Exam & interview traps

- **String + number order:** `System.out.println(1 + 2 + "3" + 4 + 5);` prints `3345`: `1 + 2` is added first, but after the String appears, `4` and `5` are only concatenated.
- **char + char is a number:** `System.out.println('A' + 1);` prints `66`, not `A1` or `B`. Use `(char)('A' + 1)` to get `B`.
- **`printf` has no newline:** two `printf("%d", x)` calls print on the same line.
- **File/class name mismatch:** `public class Main` in `Hello.java` -> compile error "class Main is public, should be declared in a file named Main.java".
- **Rounding in `%.2f`:** `printf("%.2f", 2.0/3)` prints `0.67` (rounded), while `(int)(2.0/3*100)/100.0` gives `0.66` (truncated).
- **Interview: why is `main` static?** So the JVM can call it without creating a `Main` object first.

---

## 🔁 Same thing in C++

| Java | C++ |
|---|---|
| `public class Main { public static void main(String[] args) {...} }` | `int main() { ... }` (no class needed) |
| `System.out.println(x);` | `cout << x << '\n';` |
| `System.out.print(x);` | `cout << x;` |
| `System.out.printf("%.2f%n", d);` | `printf("%.2f\n", d);` or `cout << fixed << setprecision(2) << d;` |
| `"a" + 5` -> `"a5"` | `"a" + 5` is **pointer arithmetic**: it points past the end of the literal (undefined behaviour). Use `string("a") + to_string(5)`. |
| `'a' + 'b'` -> `195` | same: `cout << 'a' + 'b'` prints `195` |
| `javac Main.java && java Main` | `g++ -O2 main.cpp -o main && ./main` |

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    cout << "Hello, C++!" << '\n';
}
```

---

## 🏋️ Practice

**1.** Print your name on one line and your university on the next, using one `print` and one `println`.

<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        System.out.print("Sara\n");
        System.out.println("City University");
    }
}
```
</details>

**2.** Predict the output, then check:

```java
System.out.println(10 + 20 + "30" + 40 + 50);
System.out.println("" + 10 + 20);
System.out.println('x' + 'y' + "z");
```

<details><summary>Solution</summary>

```
30304050
1020
241z
```

`10+20=30`, then String. `'x'+'y' = 120+121 = 241`, then `"z"` is appended.
</details>

**3.** Print exactly this, using a single `println` and escape sequences:

```
Path:	"C:\temp"
Done
```

<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Path:\t\"C:\\temp\"\nDone");
    }
}
```
</details>

**4.** Given `double radius = 2.5;`, print `Area = 19.63` (use `Math.PI`, 2 decimals).

<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        double radius = 2.5;
        System.out.printf("Area = %.2f%n", Math.PI * radius * radius);
    }
}
```
</details>

**5.** Print a receipt table with left-aligned names (width 8) and right-aligned prices (width 7, 2 decimals):

```
Apple      1.50
Bread      2.25
Total      3.75
```

<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        double a = 1.50, b = 2.25;
        System.out.printf("%-8s%7.2f%n", "Apple", a);
        System.out.printf("%-8s%7.2f%n", "Bread", b);
        System.out.printf("%-8s%7.2f%n", "Total", a + b);
    }
}
```
</details>

**6.** Use `String.format` to build the string `"07:05"` from `int h = 7, m = 5;` and print it. (Hint: `%02d` pads with zeros.)

<details><summary>Solution</summary>

```java
public class Main {
    public static void main(String[] args) {
        int h = 7, m = 5;
        String time = String.format("%02d:%02d", h, m);
        System.out.println(time);
    }
}
```
</details>

**7.** Find and fix all 4 compile errors (file is `Main.java`):

```java
public class main {
    public static void main(string[] args) {
        System.out.println("Hi")
        system.out.println("Bye");
    }
}
```

<details><summary>Solution</summary>

1. `class main` -> `class Main` (must match file name).
2. `string` -> `String`.
3. Missing `;` after `println("Hi")`.
4. `system` -> `System`.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hi");
        System.out.println("Bye");
    }
}
```
</details>

---

## ✅ Checklist

- I can write `class Main` with a correct `main` method from memory.
- I can compile with `javac Main.java` and run with `java Main` (or `java Main.java`).
- I can predict the output of mixed `+` expressions like `"1"+2+3` and `1+2+"3"`.
- I can use `\n`, `\t`, `\"`, `\\` correctly.
- I can format output with `%d`, `%s`, `%.2f`, `%n` and widths like `%5d`.

---

Next: [02 · Data Types, Input & Operators](02-data-types-input-operators.md)
