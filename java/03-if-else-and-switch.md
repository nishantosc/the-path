# 03 · if-else and switch

**You'll be able to:** write any decision-making lab problem (grades, leap years, triangles, calculator menus), trace a `switch` with missing `break`s without hesitating, and dodge the comparison bugs examiners love to plant.

Good news first: you already know all of this from C++. `if`, `else if`, `else`, the ternary `? :` and `switch` look almost character-for-character the same in Java. So this lesson spends its time where the marks are. Java is **stricter** than C++ about conditions, which removes a whole class of bugs. It adds a few things C++ doesn't have (`switch` on a `String`, the arrow `switch`). And it has two comparison traps, Strings with `==` and doubles with `==`, that cost students more marks than everything else here put together.

## 1. `if`, `else if`, `else`

Let's start with the shape you'll write a hundred times: read a number, decide which of three things it is.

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

With input `-4`, this prints `negative`. The chain of conditions is called an **else-if ladder**, and its rule is worth saying out loud: the conditions are checked **top to bottom**, the **first** true one runs, and every rung below it is skipped, even if it would also have been true. The final `else` is the "none of the above" case: it runs only when nothing matched. That "first match wins" rule is the whole secret behind getting ladders in the right order, which we'll lean on in section 2.

### Coming from C++: the condition must be a `boolean`

In C++, `if` happily takes an `int`: zero means false, anything else means true. So `if (n)` works, and so does the infamous typo `if (x = 5)`, which assigns 5 to `x` and then tests 5 (always true). Java closes that door. The condition must be of type `boolean`, and `int` does not convert to `boolean`. With `int n`, both `if (n)` and `if (n = 5)` are compile errors. You write what you mean: `if (n != 0)`.

There's one hole left, and it's a sneaky one. If the variable is *already* a `boolean`, the assignment typo type-checks:

```java
boolean done = false;
if (done = true) {              // assigns true, then tests it: always runs
    System.out.println("finished");
}
```

This compiles and always prints `finished`. The fix is to never compare a boolean with `true` at all: write `if (done)` or `if (!done)`. Shorter, and the typo can't happen.

### Always use braces

Without braces, only the **next single statement** belongs to the `if`, whatever the indentation suggests:

```java
if (a > b)
    max = a;
    System.out.println(max);    // NOT part of the if: always runs
```

Java ignores indentation completely, exactly like C++. Train the habit of writing `{ }` every time, even around one line. It costs two characters and removes a bug that is almost invisible when you re-read your own code.

### Nested if

Sometimes the second question only makes sense once the first is answered. "Which kind of triangle is it?" is meaningless until you know it *is* a triangle. That's a **nested if**: an `if` inside another `if`'s block. You'll see a typical one in the triangle checker below.

If the inner `if` has no `else`, you can usually flatten the two into one condition with `&&`:

```java
if (age >= 18) {
    if (hasId) {
        System.out.println("Enter");
    }
}
// same thing, flatter:
if (age >= 18 && hasId) {
    System.out.println("Enter");
}
```

Remember from j02 that `&&` short-circuits: if `age >= 18` is false, `hasId` is never even looked at. That's what makes the flat version behave exactly like the nested one.

> **Remember:** in a ladder, the first true condition wins and the rest are skipped. In Java, every condition must be a real `boolean`.

## 2. Classic lab patterns

Four small programs make up most of the "decision" questions in a first Java lab. Each one teaches one idea, so let's take them one at a time.

### Even/odd and max of three

Even/odd is one `%` and a ternary (section 3 explains the `? :` properly). The max of three is more interesting, because the obvious version has a bug.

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

Input `7 12 9` prints `7 is odd` and then `max = 12`.

Notice the second rung is only `b >= c`. Why don't we also need `b >= a`? Because of "first match wins": if we reach the second rung, the first condition was false, so `a` is definitely not the max, and the winner is whichever of `b` and `c` is bigger. The ladder carries information down from the rungs above.

Now the bug. Most people's first attempt uses strict comparisons:

```java
if (a > b && a > c) max = a;
else if (b > a && b > c) max = b;
else max = c;
```

Try `5 5 3`. Is `5 > 5`? No, so rung one fails. Rung two fails for the same reason. We fall into `else` and get `max = 3`, which is the *smallest* number. Ties break strict comparisons, and examiners know it. Using `>=` fixes it.

### Leap year

The rule in words: a year is a leap year if it's divisible by 4, **except** centuries (divisible by 100), **unless** it's also divisible by 400. Each "except" and "unless" becomes a piece of the condition:

```java
boolean leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
```

Check it on the three cases that matter. 2024: divisible by 4, not by 100, so the left part is true: leap. 1900: divisible by 100, so the left part fails, and it isn't divisible by 400: not leap. 2000: the left part fails, but `2000 % 400 == 0`: leap. Memorize this line; it shows up in labs, exams and the days-in-a-month problem below.

### Grade calculator (order matters)

Here "first match wins" stops being a detail and becomes the design.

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

Input `84` prints `B`. Trace it: not invalid, `84 >= 90` false, `84 >= 80` true, print `B`, skip the rest.

Why doesn't the B rung need `&& marks < 90`? Because anyone with 90 or more was already caught by the A rung and never gets here. Each rung only sees the students that every rung above it rejected. That's also why the order matters so much: put `marks >= 60` first and *every* passing student matches it and gets a D. The rule is to go from the **highest threshold down**. Validating the input first (the `Invalid` rung) is a good habit too, because otherwise 150 marks would quietly earn an A.

### Triangle validity

Three lengths form a triangle only if **each** pair of sides is longer than the third side (the "triangle inequality"). Once we know it's a triangle, we classify it. That's the nested if from section 1:

```java
if (a + b > c && a + c > b && b + c > a) {
    if (a == b && b == c)                 System.out.println("Equilateral");
    else if (a == b || b == c || a == c)  System.out.println("Isosceles");
    else                                  System.out.println("Scalene");
} else {
    System.out.println("Not a triangle");
}
```

`3 4 5` gives Scalene, `5 5 8` gives Isosceles, and `1 2 3` gives Not a triangle, because 1 + 2 is not *greater* than 3 (the three "sides" lie flat on a line).

The order inside matters again. An equilateral triangle also satisfies `a == b`, so if the isosceles rung came first, it would steal every equilateral triangle. Check the **most specific** case first.

## 3. The ternary operator `? :`

Sometimes an `if-else` exists only to pick one of two values. The ternary operator says that in one expression: `condition ? valueIfTrue : valueIfFalse`. The key word is **expression**: it *produces* a value, so you can put it on the right of `=`, inside a `println`, or as an argument.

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

This prints `13 even 20`. The first two lines are the sweet spot for ternaries: short, one decision, readable at a glance. `max3` is legal (it's "the larger of the bigger number and 20"), but you had to stop and decode it, right? That's the sign a nested ternary should have been an `if-else`.

One Java detail is worth knowing for "predict the output" questions. When the two branches have different numeric types, the result gets the wider type, the same way `int + double` gives a `double`. So `true ? 1 : 2.0` is the `double` value `1.0`, and `System.out.println(true ? 1 : 2.0);` prints `1.0`, not `1`. C++ follows the same rule, so this one is about remembering, not unlearning.

## 4. Classic `switch`

When you're comparing **one value** against a list of fixed options, an else-if ladder gets repetitive: `op == '+'`, `op == '-'`, `op == '*'`... A `switch` says it once: "look at `op`, then jump to the matching case."

What can you switch on? `int` (and the smaller `byte`, `short`, `char`), `String`, and enums. Not `long`, `double`, `float` or `boolean`. The case labels must be constants known at compile time, and no two can be equal.

Here's a calculator that reads something like `7 / 2`:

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

Input `7 / 2` prints `3.5`. Input `3 x 4` prints `12.0` (a `double` always prints with a decimal point, as you saw in j01). Input `3 ^ 4` matches no case, so `default` runs and prints `Unknown operator`.

Two details in there. `default` is the switch's version of the final `else`: it runs when no case matched. And `case '*': case 'x':` stacked on top of each other is how you say "either of these": the `'*'` case has no code and no `break`, so it falls straight into the `'x'` code. That's a deliberate use of the behaviour in the next subsection.

### Fall-through: what happens without `break`

Here's the mental model, and it explains every switch puzzle you'll ever meet. A classic switch is not "pick one case and run it". It's "**jump** to the matching label, then run **everything below it**, top to bottom, until a `break` or the closing brace." The case labels are only entry points; they don't stop anything.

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

This prints `two` and then `three`. Trace it with the model: jump to `case 2`, print `two`, there's no `break`, so keep going straight through the `case 3` label, print `three`, hit `break`, leave. `one` is above the entry point so it never runs, and `four` is after the `break`.

This is the number one switch question on Java exams. The recipe never changes: find the entry point, then read downward until `break`, ignoring the labels you pass, `default` included.

### Coming from C++: one compile error you won't get

Fall-through works identically in C++. The difference shows up when you declare a variable inside a case. In Practice 4 below, `case 2:` declares `boolean leap = ...;` with no braces around it, and Java accepts that. The same code in C++ does not compile: g++ reports `jump to case label` because jumping to the later `default:` would skip over the initialization of `leap`. The C++ fix is to give the case its own block:

```cpp
#include <iostream>
int main() {
    int m = 2, y = 2024, days;
    switch (m) {
        case 4: case 6: case 9: case 11:
            days = 30;
            break;
        case 2: {                       // braces give leap its own scope
            bool leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
            days = leap ? 29 : 28;
            break;
        }
        default:
            days = 31;
    }
    std::cout << days << '\n';
}
```

This prints `29`. Adding those braces is harmless in Java too, and it's a good habit in both languages whenever a case declares something.

> **Watch out:** a classic `switch` runs from the matching case **down to the next `break`**, straight through other case labels and `default`. Forgetting one `break` is the most common switch bug and the most common switch exam question.

## 5. Modern arrow `switch` (Java 14+)

Fall-through is a bug far more often than it's a feature, so newer Java added a second form. With `->` instead of `:`, each case runs **only its own code**: no fall-through, so no `break` needed. Several values can share a case, separated by commas. And the whole switch can **produce a value**, like a ternary with many branches.

Whether your course uses it depends on the Java version in your labs, so at minimum be able to read it.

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

This prints `Weekend` and then `Stopped`. Look at the first switch: it's on the right-hand side of `=`, and it ends with `};` because the whole thing is one expression inside a statement.

When a switch produces a value, it must produce one for **every** possible input. For an `int` or a `String` there are endless possible values, so a `default` is required; leave it out and it won't compile. (If a case needs several statements, you give it a `{ }` block and hand back the value with `yield`; you'll rarely need that in a lab.)

The second switch also shows something C++ can't do at all: switching on a `String`. The case matching is done with `equals` (section 6), so it compares the text, and it's case-sensitive: `"Stop"` would go to `default`.

## 6. Comparing Strings and doubles

Two kinds of comparison look innocent and are wrong. Both compile, both often seem to work in testing, and both fail when it matters.

### Strings: use `.equals()`, never `==`

In C++, `s == "yes"` on a `std::string` compares the text, so it's correct. In Java it means something else entirely. A `String` variable holds a **reference** (an arrow pointing at a String object somewhere in memory, the same idea you'll meet properly with arrays in j05 and j07). So `==` asks "do these two arrows point at the **same object**?", while `.equals()` asks "do these two objects contain the **same text**?"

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

With input `yes`, this prints `false`, `true`, `true`. The Scanner built a brand-new String object for the word you typed. It holds the same three letters as the literal `"yes"`, but it's a different object, so `==` says false.

What makes this bug nasty is that `==` *sometimes* gives `true`. Java stores each distinct string literal once and reuses it, so `String a = "yes"; String b = "yes";` makes `a == b` true, because both arrows point at the one shared literal. A student tests with literals, sees `true`, and the bug only appears when the text comes from input. The rule that never fails: **compare String text with `.equals()`**. j06 tells the full story.

### doubles: don't use `==`

The second trap has nothing to do with Java specifically; it's how computers store decimals.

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

This prints `0.30000000000000004`, then `false`, then `true`. A `double` stores numbers in binary, and 0.1 has no exact binary form, the same way 1/3 has no exact decimal form (0.3333...). So `0.1 + 0.2` lands a hair away from 0.3, and `==` demands an exact match.

The fix is to ask "are these close enough?" instead of "are these identical?": `Math.abs(a - b) < 1e-9`. The `1e-9` (that's 10⁻⁹) is a tolerance. It's far smaller than any difference you care about and far larger than the rounding noise. You used the same idea in C++ if you ever compared floating-point answers there.

> **Remember:** text with `.equals()`, decimals with a tolerance (`Math.abs(a - b) < 1e-9`). Use `==` only for primitives like `int`, `char` and `boolean`.

## ⚠️ Exam & interview traps

- **String `==`.** You write `if (name == "Ali")`, test it with a hard-coded `"Ali"`, and it works. In the exam the name comes from a Scanner and the check fails even when the user typed `Ali`, because `==` compares objects, not text. Use `name.equals("Ali")`.
- **Missing `break`.** `case 1: x++; case 2: x++;` with the value 1 jumps in at `case 1` and falls straight through into `case 2`, so `x` goes up by **two**. Every case that shouldn't continue needs a `break` (or use the arrow form).
- **No braces.** `if (a > b) max = a; System.out.println(max);` on two indented lines looks like one block. Only the assignment belongs to the `if`; the print always runs. Braces every time.
- **A `;` after the `if`.** `if (x > 5); { System.out.println("big"); }` always prints. The `;` is an empty statement that *is* the if-body, and the block after it is an ordinary block that runs no matter what. Delete the `;`.
- **Wrong ladder order.** `if (m >= 50) ... else if (m >= 90) ...` means a 95 matches the first rung and never reaches the second, so the A branch can never run. Order thresholds from highest to lowest.
- **Ties with strict `>`.** Max of three written with `>` gives the wrong answer for `5 5 3`, because neither 5 is strictly bigger than the other. Use `>=`.
- **Double equality.** `0.1 + 0.2 == 0.3` is `false` because decimals are stored approximately. Compare with `Math.abs(a - b) < 1e-9`.

## 🔁 Same thing in C++

| Topic | Java | C++ |
|---|---|---|
| Condition type | must be `boolean`: `if (n != 0)` | any number works: `if (n)` |
| `if (x = 5)`, `int x` | compile error | compiles and assigns (a classic bug) |
| Comparing strings | `s.equals("yes")` | `s == "yes"` is correct for `std::string` |
| `switch` on a string | allowed | not allowed (integers, chars, enums only) |
| Declaring a variable in a case | allowed without braces | needs `{ }` if a later label follows |
| Arrow `switch` with `->` | Java 14+ | no equivalent; use `break` |
| Ternary `cond ? a : b` | same | same |

## 🧪 Exam drill: predict, then check

Work each one out on paper before opening the answer.

**D1. Predict the output.**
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
<details><summary>Answer</summary>

`BCDE`. Jump in at `case 3` and print `B`. With no `break`, keep reading downward: `C`, then `D` (passing the `default` label doesn't stop anything, even though `default` isn't last), then `E`, and only then the `break`.
</details>

**D2. Which `if` does the `else` belong to?**
```java
int a = 5, b = -1;
if (a > 0)
    if (b > 0)
        System.out.println("both positive");
else
    System.out.println("a is not positive");
```
<details><summary>Answer</summary>

It prints `a is not positive`, which is a lie, since `a` is 5. An `else` always belongs to the **nearest** unmatched `if`, here `if (b > 0)`, no matter how it's indented. So the code really means "if a > 0, then (if b > 0 print both, else print a-is-not-positive)". C++ has the same rule. Braces make the intent explicit and fix it.
</details>

**D3. Does it compile?**
```java
int n = 7;
if (n % 2) {
    System.out.println("odd");
}
```
<details><summary>Answer</summary>

No. `n % 2` is an `int`, and a Java condition must be a `boolean`. In C++ this would compile and work. The Java version is `if (n % 2 != 0)`. (Not `== 1`: for negative `n`, `n % 2` is `-1`, as you saw in j02.)
</details>

**D4. Predict the output.**
```java
int marks = 95;
if (marks >= 60) System.out.print("D");
else if (marks >= 90) System.out.print("A");
if (marks >= 90) System.out.print("!");
```
<details><summary>Answer</summary>

`D!`. In the ladder, `95 >= 60` is true, so `D` prints and the `A` rung is skipped. The third line starts a **new** `if`, not part of the ladder, so it's checked on its own and prints `!`. Two lessons in one: ladder order matters, and a plain `if` after a ladder is independent of it.
</details>

**D5. Predict the output.**
```java
System.out.println(true ? 1 : 2.0);
System.out.println(false ? 'A' : "B");
```
<details><summary>Answer</summary>

`1.0`, then `B`. In the first line the branches are `int` and `double`, so the result is promoted to `double` and prints as `1.0`. In the second, the condition is false, so the value is the String `"B"`.
</details>

## 🏋️ Practice

**1. FizzBuzz.** Read an integer and print `Fizz` if it's divisible by 3, `Buzz` if by 5, `FizzBuzz` if by both, otherwise the number.

<details><summary>Hint</summary>

A number divisible by both 3 and 5 is also divisible by 3. With "first match wins", which rung has to come first?
</details>
<details><summary>Solution</summary>

The trap is the order. If you test `n % 3 == 0` first, 15 matches it and prints `Fizz`, and the `FizzBuzz` rung never gets a chance. So the most specific case, "divisible by both", goes first. Divisible by both 3 and 5 means divisible by 15.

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
O(1): a fixed number of checks.
</details>

**2. Vowel or consonant.** Read a character and print `Vowel`, `Consonant`, or `Not a letter`. Handle both upper and lower case.

<details><summary>Hint</summary>

Can you turn the character into lower case first, so there are only five vowels to check instead of ten? And which question should you ask before "is it a vowel?"
</details>
<details><summary>Solution</summary>

Scanner has no `nextChar()`, so read a word and take its first character (j02). Converting to lower case with `Character.toLowerCase` halves the work. Then the ladder goes from "rule it out" to specific: first reject anything outside `'a'..'z'` (a `char` is a number, so `<` and `>` work on it), then check the five vowels, and whatever is left is a consonant.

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
O(1). Comparing `char`s with `==` is fine: they're primitives, not Strings.
</details>

**3. Fall-through tracing.** Predict the output for `x = 1`, then for `x = 5`, then for `x = 9`:

```java
switch (x) {
    case 1: System.out.print("A");
    case 3: System.out.print("B"); break;
    case 5: System.out.print("C");
    default: System.out.print("D");
}
```

<details><summary>Hint</summary>

For each value, find the entry point first. Then read downward and stop only at a `break` or the closing brace.
</details>
<details><summary>Solution</summary>

Use the model "jump in, run down to `break`".

- `x = 1`: enter at `case 1`, print `A`, fall into `case 3`, print `B`, `break`. Output `AB`.
- `x = 5`: enter at `case 5`, print `C`, fall into `default`, print `D`, reach the end. Output `CD`.
- `x = 9`: no case matches, so enter at `default`, print `D`. Output `D`.
</details>

**4. Days in a month.** Read a month (1–12) and a year. Print the number of days in that month using a `switch` and the leap year rule.

<details><summary>Hint</summary>

Most months have 31 days. Which months are the exceptions? Group the 30-day months into one case with stacked labels.
</details>
<details><summary>Solution</summary>

Think "default plus exceptions". Four months have 30 days, February depends on the year, and everything else has 31, which makes 31 the perfect `default`. Stacked labels `case 4: case 6: case 9: case 11:` use fall-through on purpose to share one line of code.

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
O(1). Input `2 2024` prints `29`; `2 1900` prints `28`. (Declaring `leap` inside the case without braces is fine in Java; section 4 shows why C++ would need braces here.)
</details>

**5. Quadratic roots.** Read `a b c` for `ax² + bx + c = 0` (a ≠ 0). Print both roots to 2 decimals, the single root if the discriminant is 0, or `No real roots`.

<details><summary>Hint</summary>

The discriminant `d = b² − 4ac` decides everything: positive, zero or negative. That's a three-rung ladder. Careful with how you write `2a` in the denominator.
</details>
<details><summary>Solution</summary>

From school maths, the roots are `(−b ± √d) / 2a` with `d = b² − 4ac`. If `d > 0` there are two roots, if `d == 0` one, and if `d < 0` none (you can't take the square root of a negative number in the reals). That's a three-way ladder on `d`.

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
O(1).

Three details are worth a second look. First, `(2 * a)` needs its parentheses: `-b / 2 * a` means `(-b / 2) * a`, because `/` and `*` have equal precedence and go left to right. Second, `d == 0` breaks the "no `==` on doubles" rule on purpose: with small whole-number inputs, `b * b - 4 * a * c` is computed exactly, so it's safe here. With decimal inputs, use `Math.abs(d) < 1e-9`. Third, a tiny catch: for `1 0 0` the single root is `-0.0 / 2`, which prints `-0.00`. Adding `+ 0.0` (`-b / (2 * a) + 0.0`) turns `-0.0` into `0.0`.
</details>

## ✅ Checklist

- I can write an else-if ladder in the right order (highest threshold, or most specific case, first) and explain why a later rung doesn't need to repeat earlier checks.
- I can write even/odd, max of three (with ties), leap year, grades and the triangle check from memory.
- I know Java conditions must be `boolean`, and why `if (done = true)` still compiles.
- I can trace a classic `switch` with missing `break`s by "jump in, run down to `break`".
- I can read and write an arrow `switch` and a simple ternary.
- I compare Strings with `.equals()` and doubles with a tolerance, and I can say why.

## Where this leads

Every decision you learned here is one step; the next lesson repeats steps. In 04 you'll put these `if`s inside loops, where they become digit checks, prime tests and the "is this cell on the border?" condition that draws hollow patterns.

Next: [04 · Loops and Pattern Printing](04-loops-and-patterns.md)
