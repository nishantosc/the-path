# 01 · Basic Output

**You'll be able to:** write, compile and run a Java program, and print exactly the output an exam question asks for.

You already know how to print in C++. So why a whole lesson on printing in Java? Because the Java exam grades *exact output*, and Java has a handful of printing rules that look like C++ but behave differently. The most famous one, the way `+` mixes text and numbers, is responsible for more lost marks on "what does this print?" questions than any loop or array ever was. By the end of this lesson those questions will feel like free points.

We'll go in the order you'd meet things in a lab: the shape of a program, how to compile and run it, then printing (plain, with escapes, with `+`, and formatted), and finally how Java shows numbers, which is where C++ habits mislead you most.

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

In C++ this would be three lines: `#include`, `int main()`, and a `cout`. Java asks for more ceremony, and it's worth knowing why each piece is there, because exams like to ask about it (and to plant typos in it).

**`public class Main`.** In C++ you can write a function anywhere in a file. Java doesn't allow that: *every* piece of code lives inside a **class**. For now, think of the class as the box your program sits in. There's one firm rule attached: a `public` class must be saved in a file with exactly the same name, so `public class Main` goes in `Main.java`. Not `main.java`, not `Test.java`.

**`public static void main(String[] args)`.** This is the entry point, the Java version of `int main()`. When you run the program, the Java Virtual Machine (the **JVM**, the program that runs Java code) looks for a method with exactly this signature and starts there. Each word has a job: `public` so the JVM is allowed to call it from outside, `static` so it can be called without creating a `Main` object first, `void` because it returns nothing (unlike C++'s `int main`), and `String[] args` to receive any command-line arguments as an array of strings. You'll rarely use `args`, but it must be there.

**`System.out.println(...)`.** Read it right to left: `println` ("print line") is a method of `out`, the standard output stream, which belongs to `System`. It's the Java `cout << ... << '\n'`.

**Braces and semicolons.** Same as C++: braces open and close blocks, and every *statement* ends with `;`. The headers of classes and methods (`public class Main`, `public static void main(...)`) are not statements, so they don't get one.

Three rules that cost marks every year:

- Java is **case-sensitive**. `system.out.println` is an error, because the class is `System` with a capital S.
- `String` has a capital S. C++ habit says `string`, and in Java that word doesn't exist.
- The file name must match the public class. `public class Main` in a file called `Hello.java` won't compile; the error message even tells you: "class Main is public, should be declared in a file named Main.java".

---

## 2. Compiling and running

C++ has one step that matters: `g++` turns your source into a machine-code executable, and you run it. Java has two steps with two different programs, and mixing them up is the most common first-lab problem.

```
javac Main.java      # the compiler: checks your code, creates Main.class (bytecode)
java Main            # the JVM: runs the class called Main
```

`javac` (Java compiler) reads a **file**, so it wants the file name with `.java`. If your code has errors, it prints them and nothing runs. If not, it writes `Main.class`, which holds **bytecode**: instructions for the JVM rather than for your processor. Then `java` starts the JVM and runs a **class**, so it wants the class name: no `.java` and no `.class`. That's why `java Main.class` and `javac Main` are both wrong, even though they look reasonable.

Since Java 11 there's also a one-step shortcut, handy for quick tests:

```
java Main.java       # compiles in memory and runs, no .class file left behind
```

One more trap with the two-step way: if you edit `Main.java` and then type `java Main` without recompiling, you run the *old* `Main.class`, and you'll spend ten minutes wondering why your fix "didn't work". Recompile after every change.

> **Watch out:** `javac` takes a **file** name (`javac Main.java`), `java` takes a **class** name (`java Main`). `java Main.class` and `javac Main` both fail.

Finally, the two kinds of errors, which exams like to ask about. A **compile error** (a missing `;`, a wrong type, `string` instead of `String`) is found by `javac`, and nothing runs at all. A **runtime error** (for example, dividing an `int` by zero) happens while `java` is running the program: everything before it has already printed, then the program stops with an exception message. C++ has the same split, but Java's runtime errors are much friendlier: you get a named exception and a line number instead of a silent crash.

---

## 3. `println` vs `print`

`println` prints its argument and then moves to a new line. `print` prints and stays on the same line. That's the whole difference, but let's watch it in action, because the position of the cursor *after* each call is what decides the output.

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

Trace it like this: `A` and `B` land side by side, `println("C")` adds `C` and *then* breaks the line, `D` gets its own line, `println()` with no argument prints nothing but a line break (so we get an empty line), and `E` appears at the start of the next line. You'll use `System.out.println()` to end each row in pattern printing (lesson 04).

A small trap: there's no `print()` with no arguments. `System.out.print();` is a compile error, because "print nothing and don't even move to the next line" would be pointless. Only `println()` exists without arguments.

---

## 4. Escape sequences

Some characters can't be typed directly inside `"..."`. The double quote would end the string, and a real line break isn't allowed inside a string literal. So Java, like C++, uses a backslash to mean "the next character is special":

- `\n` is a newline and `\t` is a tab.
- `\"` is a double quote inside a string, and `\'` a single quote (you need that one inside a `char` literal: `'\''`).
- `\\` is one real backslash.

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

Windows paths are where people get burned. Suppose you want to print `C:\new`. If you write `"C:\new"`, Java reads `\n` as a newline, and you get `C:` on one line and `ew` on the next. And if you write `"C:\data"`, it doesn't even compile: `\d` isn't a known escape, and Java (stricter than C++ here, which only warns) refuses with "illegal escape character". The fix in both cases is to double the backslash: `"C:\\new"`.

---

## 5. String concatenation with `+`

In Java, `+` between a `String` and anything else glues them together into a new String. Numbers, characters, booleans, all of them are turned into text first.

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

This is very convenient, and it's the Java replacement for chaining `<<` in C++. But `+` now has two meanings, adding numbers and joining text, and Java has to decide which one to use every time it sees a `+`. Here's how it decides.

### The classic trap: left-to-right evaluation

`+` is evaluated **left to right**, one `+` at a time, just like in arithmetic. For each `+`, Java looks at the two things on either side: if either one is a String, it joins; if both are numbers, it adds. And once the running result has become a String, every later `+` sees a String on its left, so everything after that point is joined, never added.

Let's predict before we run anything:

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

- `"1" + 2 + 3`: the first `+` has a String on the left, so it joins: `"12"`. The second `+` has `"12"` on the left: `"123"`.
- `1 + 2 + "3"`: the first `+` sees two numbers and adds: `3`. Only then does a String appear: `3 + "3"` is `"33"`.
- `"Sum: " + 2 + 3`: this is the one that catches people who meant to print a total. The left side is a String from the start, so you get `"Sum: 23"`. To add first, use parentheses: `"Sum: " + (2 + 3)` evaluates the brackets first and prints `Sum: 5`.
- `'a' + 'b'`: no String anywhere! A `char` in Java is really a small number (its character code: `'a'` is 97, `'b'` is 98), and `+` on two chars adds them: `195`. Putting `""` in front changes everything: `"" + 'a'` is the String `"a"`, then `+ 'b'` joins: `"ab"`.

Output:

```
123
33
Sum: 23
Sum: 5
195
ab
```

The fix for every one of these surprises is the same: **when you mean arithmetic, wrap it in parentheses.** And if you mean "join these characters", start with a String (even an empty one). You'll see more about chars being numbers in lesson 02.

> **Remember:** `+` is evaluated left to right. If either side is a String it joins, otherwise it adds, and once the running result is a String every later `+` joins. Mean arithmetic? Wrap it in parentheses.

**Bridge from C++.** In C++, `"a" + 5` doesn't make `"a5"`. A string literal there is a raw array of characters, and adding 5 moves a pointer five positions past its start, beyond the end of the literal: undefined behaviour, no error. In C++ you'd write `string("a") + to_string(5)`, or more often just `cout << "a" << 5`. Java's `+` does the conversion for you, which is lovely, as long as you remember the left-to-right rule. The char part is the same in both languages: `cout << 'a' + 'b'` prints `195` in C++ too.

---

## 6. Formatted output: `printf` and `String.format`

When an exam says "print the average to 2 decimal places" or "print a neatly aligned table", `println` isn't enough. You need `printf`, which works almost exactly like C's `printf` that you may have met in C++: a **format string** with placeholders, followed by the values to put into them.

The placeholders you'll actually use:

| Specifier | For | Example |
|---|---|---|
| `%d` | int, long | `printf("%d", 42)` -> `42` |
| `%s` | String (works for anything) | `printf("%s", "hi")` -> `hi` |
| `%f` | double (6 decimals by default) | `printf("%f", 3.5)` -> `3.500000` |
| `%.2f` | double, 2 decimals (rounded) | `printf("%.2f", 3.14159)` -> `3.14` |
| `%c` | char | `printf("%c", 'x')` -> `x` |
| `%n` | newline | |
| `%5d` | width 5, right-aligned | `printf("%5d", 42)` -> `   42` |
| `%-5d` | width 5, left-aligned | `printf("%-5d|", 42)` -> `42   |` |

A **width** like `%5d` means "use at least 5 characters, padding with spaces on the left", which is how you line up columns. A minus sign moves the padding to the right side, so the text is left-aligned. Widths combine with decimals: `%7.2f` means "2 decimals, at least 7 characters wide". And `%%` prints a real percent sign, since a lone `%` would start a placeholder.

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

The brackets in lines 2 and 3 are only there so you can see the spaces. In the fourth line, `%.1f` rounds 87.46 to `87.5`, `%%` adds the percent sign, and `%n` ends the line.

A few things worth knowing, each of which has caught someone in an exam:

- **`printf` does not add a newline.** Two `printf("%d", x)` calls print on the same line, glued together. End the format with `%n` (or `\n`).
- **`String.format` is `printf` that returns instead of printing.** Same arguments, but you get a String back that you can store, join or print later. That's how the last example builds `"3.142"`.
- **The types must match.** `printf("%d", 3.5)` compiles but crashes when it runs, with an `IllegalFormatConversionException`, because `%d` only accepts whole numbers. C's `printf` would silently print garbage; Java at least tells you. `%s`, on the other hand, accepts anything.
- **`%.2f` rounds; casting truncates.** `printf("%.2f", 2.0/3)` prints `0.67`. The "manual" trick `(int)(2.0/3*100)/100.0` chops off the rest and gives `0.66`. If the question says "rounded to 2 decimals", use `printf`.
- **Commas instead of dots?** `printf` follows your computer's language settings (its *locale*). On a laptop set to German or French, `%.2f` prints `3,75`. If that happens, pass the locale explicitly: `System.out.printf(Locale.US, "%.2f%n", x);` (and add `import java.util.Locale;` at the top). C++'s `printf` always uses a dot unless you change the locale on purpose.

**Bridge from C++.** `System.out.printf("%.2f%n", d)` is the same idea as C++'s `printf("%.2f\n", d)` or `cout << fixed << setprecision(2) << d`. The big difference from `cout` is that the precision isn't "sticky": in C++, `setprecision` stays in effect for every later number, while in Java each `printf` stands on its own.

---

## 7. How `println` shows numbers (where C++ habits mislead you)

Here's something that surprises C++ programmers on their first Java exam. Print a `double` that happens to be a whole number:

```java
public class Main {
    public static void main(String[] args) {
        System.out.println(5.0);
        System.out.println(10.0 / 4);
        System.out.println(3 > 2);
    }
}
```

Output:

```
5.0
2.5
true
```

In C++, `cout << 5.0` prints `5`, and `cout << (3 > 2)` prints `1`. Java does neither. `println` on a `double` always shows at least one digit after the decimal point, so `5.0` stays `5.0`. That's useful on an exam: if the expected output shows `5.0`, you know the value was a `double`, and if it shows `5`, it was an integer. And `println` on a `boolean` prints the words `true` or `false`, never `1` or `0`.

> **Uni angle:** in a "what does this print?" question, the decimal point is a clue. `5.0` in the expected output means the value was a `double`; `5` means it was an integer.

There's also a difference in *how many* digits you get. C++'s `cout` shows 6 significant digits by default, so `cout << 1.0/3` prints `0.333333`. Java's `println` prints as many digits as needed to pin the value down exactly, so `System.out.println(1.0 / 3)` prints `0.3333333333333333`. When you want a fixed number of decimals, that's exactly what `printf("%.2f", ...)` is for.

One last detail, which shows up in exam MCQs: very large and very small doubles switch to scientific notation. `System.out.println(10000000.0)` prints `1.0E7` (that's 1.0 × 10⁷), and so does any double of 10 million or more. If you need the plain digits, use `printf`: `printf("%.0f", 10000000.0)` prints `10000000`.

---

## 8. Comments

Comments work exactly like C++, plus one extra kind:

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

The `/** ... */` kind is a **Javadoc** comment. To the compiler it's an ordinary comment, but Java's documentation tool reads it to build web pages describing your classes and methods. You'll see it above methods in textbook code.

One exam favourite: comments can't be nested. In `/* outer /* inner */ still here? */`, the comment ends at the *first* `*/`, so the compiler then tries to read `still here? */` as code, and fails with a compile error. The same is true in C++.

---

## ⚠️ Exam & interview traps

- **The "Sum: 23" surprise.** You want to print a total, so you write `System.out.println("Sum: " + a + b);` with `a = 2` and `b = 3`. It prints `Sum: 23`, because the String on the left turns every following `+` into joining. Wrap the arithmetic: `"Sum: " + (a + b)`. The mirror image: `1 + 2 + "3" + 4 + 5` prints `3345`, because the numbers before the String are added, and the ones after it are only joined.
- **chars are numbers.** `System.out.println('A' + 1);` looks like it should print `B` or `A1`, but it prints `66`: `'A'` is 65, and `char + int` is an `int`. To get the letter, cast the result back: `(char)('A' + 1)` is `'B'`. For text, start with a String: `"" + 'A' + 1` is `"A1"`.
- **`printf` and the missing newline.** You print a table row with `printf("%d %d", a, b)` and the next row ends up on the same line. Unlike `println`, `printf` never adds a line break. End every format string that should finish a line with `%n`.
- **The file/class mismatch.** You copy code from a classmate, save it as `Lab1.java`, and it says "class Main is public, should be declared in a file named Main.java". Either rename the file or rename the class. They must match.
- **Rounding vs truncating.** The question says "to 2 decimal places" and you print `(int)(x * 100) / 100.0`. For x = 2/3 that gives `0.66`, but the expected answer is `0.67`. `printf("%.2f", x)` rounds; casting chops.
- **Backslashes in paths.** `"C:\new"` prints a line break, and `"C:\data"` doesn't compile. A real backslash is always written `\\`.

> **Interview angle:** "Why is `main` static?" Because the JVM calls it before any object exists. A `static` method belongs to the class itself, so it can run without anyone creating a `Main` object first.

---

## 🔁 Same thing in C++

You know the C++ column already; use it as an anchor for the Java one.

| Java | C++ |
|---|---|
| `public class Main { public static void main(String[] args) {...} }` | `int main() { ... }` (no class needed) |
| `System.out.println(x);` | `cout << x << '\n';` |
| `System.out.print(x);` | `cout << x;` |
| `System.out.printf("%.2f%n", d);` | `printf("%.2f\n", d);` or `cout << fixed << setprecision(2) << d;` |
| `"a" + 5` -> `"a5"` | `"a" + 5` is pointer arithmetic (undefined behaviour); use `string("a") + to_string(5)` |
| `println(5.0)` -> `5.0`, `println(3 > 2)` -> `true` | `cout << 5.0` -> `5`, `cout << (3 > 2)` -> `1` |
| `javac Main.java` then `java Main` | `g++ -O2 main.cpp -o main` then `./main` |

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    cout << "Hello, C++!" << '\n';
}
```

---

## 🧪 Exam drill: predict, then check

Cover the answer, write your prediction on paper, then open it. These are the shapes real exam questions take.

**D1.** What does this print?
```java
System.out.println(10 + 20 + "30" + 40 + 50);
System.out.println("" + 10 + 20);
System.out.println('x' + 'y' + "z");
```
<details><summary>Answer</summary>

```
30304050
1020
241z
```
Line 1: `10 + 20` is added first (both are numbers), giving 30. Then `"30"` appears, and from there on every `+` joins: `30 + "30"` is `"3030"`, then `40` and `50` are tacked on as text. Line 2: the empty String comes first, so nothing is ever added. Line 3: `'x' + 'y'` are two chars, so they're added as numbers, 120 + 121 = 241, and only then is `"z"` joined on.
</details>

**D2.** What does this print?
```java
System.out.print("Hi ");
System.out.printf("%d+%d=%d", 2, 3, 2 + 3);
System.out.println();
System.out.println('a' + 1 + "b");
```
<details><summary>Answer</summary>

```
Hi 2+3=5
98b
```
`print` and `printf` both stay on the same line, and the empty `println()` ends it. In the last line, `'a' + 1` is `97 + 1 = 98` (a char plus an int is an int), and then `"b"` is joined.
</details>

**D3.** What does this print?
```java
System.out.println(7 / 2.0);
System.out.println(4.0 * 2);
System.out.printf("%.3f%n", 7 / 2.0);
```
<details><summary>Answer</summary>

```
3.5
8.0
3.500
```
`7 / 2.0` is a `double` division (one side is a double), so the result is 3.5. `4.0 * 2` is the double 8.0, and `println` always shows a double with a decimal point, so it prints `8.0`, not `8` as C++ would. `%.3f` pads to exactly three decimals.
</details>

**D4.** Does this compile? If so, what does it print?
```java
System.out.println("Tab:\t|" + "\\" + "|");
System.out.print();
```
<details><summary>Answer</summary>

It does **not** compile, because of the second line: there's no `print` method that takes no arguments (only `println()` exists without arguments). Remove that line and the first one prints `Tab:`, a tab, then `|\|`.
</details>

**D5.** The program below is saved as `Main.java`. Find and fix all 4 compile errors.

```java
public class main {
    public static void main(string[] args) {
        System.out.println("Hi")
        system.out.println("Bye");
    }
}
```

<details><summary>Answer</summary>

1. `class main` must be `class Main`, to match the file name.
2. `string` must be `String` (capital S).
3. The first `println` is missing its `;`.
4. `system` must be `System`.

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

## 🏋️ Practice

**1.** Print your name on one line and your university on the next, using one `print` and one `println`.

<details><summary>Hint</summary>

`print` doesn't move to a new line by itself. Which escape sequence could you put at the end of its text?
</details>

<details><summary>Solution</summary>

The `print` has to supply its own line break, so end its text with `\n`. The `println` then breaks the second line automatically.

```java
public class Main {
    public static void main(String[] args) {
        System.out.print("Sara\n");
        System.out.println("City University");
    }
}
```
</details>

**2.** Print exactly this, using a single `println` and escape sequences:

```
Path:	"C:\temp"
Done
```

<details><summary>Hint</summary>

You need four different escapes: one for the tab, one for each quote, one for the backslash, and one for the line break. Careful: what would `\t` in `C:\temp` turn into if you didn't double the backslash?
</details>

<details><summary>Solution</summary>

Build it left to right: `Path:`, then `\t` for the tab, then `\"` for the opening quote, `C:`, `\\` for the real backslash (a single `\t` here would become a tab, a nasty bug), `temp`, `\"` for the closing quote, `\n` for the line break, and `Done`.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Path:\t\"C:\\temp\"\nDone");
    }
}
```
</details>

**3.** Given `double radius = 2.5;`, print `Area = 19.63` (use `Math.PI`, 2 decimals).

<details><summary>Hint</summary>

The area is π·r². Which `printf` placeholder rounds to two decimals?
</details>

<details><summary>Solution</summary>

π × 2.5 × 2.5 = 19.6349…, and `%.2f` rounds it to `19.63`. `println` would print all the digits, which isn't what was asked.

```java
public class Main {
    public static void main(String[] args) {
        double radius = 2.5;
        System.out.printf("Area = %.2f%n", Math.PI * radius * radius);
    }
}
```
</details>

**4.** Print a receipt table with left-aligned names (width 8) and right-aligned prices (width 7, 2 decimals):

```
Apple      1.50
Bread      2.25
Total      3.75
```

<details><summary>Hint</summary>

A minus sign in the width means left-aligned. What would a placeholder for "a String, left-aligned in 8 characters" look like? And for "a double, 2 decimals, right-aligned in 7"?
</details>

<details><summary>Solution</summary>

`%-8s` pads each name with spaces on the right up to 8 characters, so the price column always starts at the same place. `%7.2f` rounds the price to 2 decimals and pads it on the left to 7 characters, so the decimal points line up. Using the same format string for every row is what keeps the table straight.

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

**5.** Use `String.format` to build the string `"07:05"` from `int h = 7, m = 5;` and print it.

<details><summary>Hint</summary>

A width pads with spaces, but a clock needs zeros. What do you think putting a `0` in front of the width does?
</details>

<details><summary>Solution</summary>

`%02d` means "an integer, at least 2 characters wide, padded with zeros instead of spaces", so 7 becomes `07` and 5 becomes `05`. `String.format` returns the result as a String, which we store and then print.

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

---

## ✅ Checklist

- I can write `class Main` with a correct `main` method from memory, and say what `public`, `static`, `void` and `String[] args` are for.
- I can compile with `javac Main.java` and run with `java Main` (or `java Main.java`), and I know why `java Main.class` is wrong.
- I can predict the output of mixed `+` expressions like `"1"+2+3`, `1+2+"3"` and `'a'+'b'`.
- I can use `\n`, `\t`, `\"`, `\\` correctly, including in Windows paths.
- I can format output with `%d`, `%s`, `%.2f`, `%n`, widths like `%5d` and `%-8s`, and zero-padding like `%02d`.
- I know that `println(5.0)` prints `5.0` and `println(3 > 2)` prints `true`, unlike C++.

## Where this leads

You can now print anything an exam asks for, exactly. Next you'll put real data behind those prints: Java's primitive types (and how `int` overflow and integer division bite, just as in C++), reading input with `Scanner`, and the operators whose Java rules differ in small but testable ways.

Next: [02 · Data Types, Input & Operators](02-data-types-input-operators.md)
