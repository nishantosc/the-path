# 06 · Strings and StringBuilder

**You'll be able to:** compare strings correctly (and explain *why* `==` misbehaves), use the core `String` methods without looking them up, do char arithmetic, and build strings efficiently with `StringBuilder`.

Strings are where Java and C++ feel most alike on the surface and differ most underneath. `s.length()` instead of `s.size()` is cosmetic. But in Java a `String` **can never change**, and `==` on strings does something you almost never want. Those two facts are behind the single most common Java exam trap, the most common "why is my program slow?" bug, and a good handful of predict-the-output questions. In d10 you met string immutability *as an idea*; here it becomes the rule you live by.

## 1. Creating strings and immutability

Let's start with how strings are created, because the picture explains everything that follows.

```java
String a = "hello";             // literal: lives in the String pool
String b = "hello";             // same literal: reuses the SAME pool object
String c = new String("hello"); // forces a brand-new object on the heap
```

A `String` variable, like an array variable (lesson 05), holds a **reference**: an arrow to a String object on the heap. Java keeps a special area called the **String pool** for literals, the strings you type in quotes in your code. When the same literal appears twice, Java doesn't make two objects. It hands out two arrows to the same one. `new String(...)` opts out of that and always builds a fresh object.

```text
 stack         heap
 a ---+        +-- String pool ---+
      +------> |   "hello"        |
 b ---+        +------------------+
 c ----------> "hello"   (separate object)
```

Why would sharing be safe? If `a` and `b` share one object and somebody changes it through `a`, then `b` changes too, which would be a nightmare. Java avoids that nightmare the simple way: **a `String` is immutable.** Once created, its characters never change. No method on `String` modifies it. Methods like `toUpperCase()`, `trim()` and `replace()` all *return a new String* and leave the original alone. Because nothing can change a String, sharing them is always safe.

> **In one sentence:** a Java `String` never changes after it's created, so every "changing" method hands you a new String, and you must store it or lose it.

That has an immediate, practical consequence: if you call a String method and don't store the result, nothing happens.

```java
public class Main {
    public static void main(String[] args) {
        String s = "cat";
        s.toUpperCase();              // result thrown away!
        System.out.println(s);        // cat
        s = s.toUpperCase();          // keep the new object
        System.out.println(s);        // CAT
        s = s + "S";                  // builds ANOTHER new object "CATS"
        System.out.println(s);        // CATS
    }
}
```

And `s = s + "S"` doesn't modify `"CAT"` either. It builds a new object `"CATS"` and moves the arrow:

```text
 before:  s ---> "CAT"
 after:   s ---> "CATS"      "CAT" (no arrow left, garbage)
```

**Coming from C++.** A C++ `std::string` is a mutable sequence: `s[0] = 'X';` and `s += "!"` change the string in place. Java has no equivalent. `s.charAt(0) = 'X';` doesn't even compile, because `charAt` returns a value, not a slot you can assign to. When you need a string you can edit, Java gives you a *different* class, `StringBuilder` (section 7).

## 2. `==` vs `equals` (the #1 trap)

Here's the story that happens to nearly every Java beginner. You ask the user to type `yes`, and you check `if (answer == "yes")`. They type `yes`. The `if` is false. You stare at the screen; the strings look identical.

The explanation is the picture from section 1. For objects, `==` doesn't look at the characters at all. It asks: **are these two arrows pointing at the same object?** The literal `"yes"` lives in the pool. The string Scanner read was built at runtime, character by character, as a new object somewhere else on the heap. Same characters, different objects, so `==` says `false`.

- `==` on objects compares **references** (the same object?).
- `.equals()` compares **contents** (the same characters?).

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        String a = "hello";
        String b = "hello";
        String c = new String("hello");
        System.out.println(a == b);       // true  (same pool object)
        System.out.println(a == c);       // false (different objects)
        System.out.println(a.equals(c));  // true  (same characters)

        Scanner sc = new Scanner(System.in);
        String in = sc.next();            // user types: hello
        System.out.println(in == a);      // false (built at runtime: new object)
        System.out.println(in.equals(a)); // true
    }
}
```

The really nasty part is the first line: `a == b` is `true`. That's what makes the bug survive testing. Code that compares two literals "works", and the same code fails the moment one string comes from input, `substring`, or concatenation at runtime. So the rule has no exceptions: **always compare strings with `.equals()`** (or `.equalsIgnoreCase()` when case shouldn't matter). Treat `a == b` being `true` as a pool coincidence, never something to rely on.

> **Remember:** compare strings with `a.equals(b)`, never `a == b`. Put the literal first (`"yes".equals(answer)`) when the other side might be `null`.

One more safety habit. If `answer` might be `null`, then `answer.equals("yes")` throws a `NullPointerException`, because you can't call a method on nothing. Writing it the other way round, `"yes".equals(answer)`, is always safe: the literal is never null, and `equals(null)` returns `false`.

**Coming from C++.** In C++, `a == b` on two `std::string`s compares characters, and `a < b` compares alphabetically. That's why C++ habits are dangerous here: the same symbol means something else. In Java, `==` on strings is (almost) always a bug, and ordering uses `compareTo` (next section).

## 3. Essential String methods

You'll use a small set of methods constantly. Read through them once, then the traps after the code are what's worth remembering.

```java
public class Main {
    public static void main(String[] args) {
        String s = "Hello World";
        System.out.println(s.length());           // 11
        System.out.println(s.charAt(4));          // o   (index 0-based)
        System.out.println(s.substring(0, 5));    // Hello  (end EXCLUSIVE)
        System.out.println(s.substring(6));       // World  (to the end)
        System.out.println(s.indexOf('o'));       // 4    first match
        System.out.println(s.indexOf("World"));   // 6
        System.out.println(s.indexOf('z'));       // -1   not found
        System.out.println(s.contains("lo W"));   // true
        System.out.println(s.toUpperCase());      // HELLO WORLD
        System.out.println(s.toLowerCase());      // hello world
        System.out.println(s.replace('l', 'L'));  // HeLLo WorLd
        System.out.println("abc".equalsIgnoreCase("ABC")); // true
    }
}
```

Indices are 0-based, like C++. Asking for `s.charAt(11)` on an 11-character string throws `StringIndexOutOfBoundsException`, Java's way of saying "you walked off the end".

The one method that trips everybody is `substring(begin, end)`. It takes the characters from `begin` up to, but **not including**, `end`. That looks odd at first, but it has a lovely property: the length of the result is exactly `end - begin`, and `substring(i, i)` is the empty string.

```text
 index:  0 1 2 3 4 5 6 7 8 9 10
 char:   H e l l o _ W o r l d
         [---------)              substring(0,5) = "Hello"
```

**Coming from C++.** C++'s `s.substr(pos, len)` takes a **length** as its second argument. Java's `s.substring(begin, end)` takes an **end index**. For `begin = 0` the two happen to agree, which is exactly why the bug slips through: `s.substring(2, 5)` in Java is 3 characters, `s.substr(2, 5)` in C++ is 5.

> **Watch out:** `substring(begin, end)` stops *before* `end`, and its second argument is an index, not a length. Check yourself with "length = end − begin".

### compareTo: dictionary order

Since `<` doesn't work on strings, Java compares them with `a.compareTo(b)`. It returns a **negative** number if `a` comes first in dictionary order, `0` if they're equal, and a **positive** number if `a` comes after `b`. A good way to remember the sign: `a.compareTo(b) < 0` reads as "a < b".

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("apple".compareTo("banana") < 0); // true
        System.out.println("cat".compareTo("cat"));          // 0
        System.out.println("Zoo".compareTo("apple") < 0);    // true
        System.out.println("app".compareTo("apple") < 0);    // true (prefix first)
    }
}
```

How does it decide? It walks both strings from the left until the first position where they differ, and returns the difference of those two character codes. If one string runs out first (a prefix, like `"app"` vs `"apple"`), it returns the difference of the lengths. So `"apple".compareTo("banana")` is `'a' - 'b' = -1`, `"app".compareTo("apple")` is `3 - 5 = -2`, and `"Zoo".compareTo("apple")` is `'Z' - 'a' = 90 - 97 = -7`. That last one surprises people: every uppercase letter (65 to 90) sorts **before** every lowercase letter (97 to 122), so "Zoo" comes before "apple". Most exam questions only ask about the sign, but now you can answer the exact-value ones too.

### trim / strip, split, conversions

Real input is messy: extra spaces, commas, numbers hiding inside text. These methods clean it up.

```java
public class Main {
    public static void main(String[] args) {
        String raw = "   the  quick brown   fox ";
        System.out.println("[" + raw.trim() + "]");   // [the  quick brown   fox]
        System.out.println("[" + raw.strip() + "]");  // same; strip (Java 11+) is the Unicode-aware version
        String[] words = raw.trim().split("\\s+");    // split on 1+ whitespace
        System.out.println(words.length);             // 4
        System.out.println(words[1]);                 // quick
        String csv = "3,14,15";
        String[] parts = csv.split(",");
        int total = 0;
        for (String p : parts) total += Integer.parseInt(p);
        System.out.println(total);                    // 32
        char[] arr = "dcba".toCharArray();            // String -> char[]
        java.util.Arrays.sort(arr);
        System.out.println(new String(arr));          // abcd  (char[] -> String)
        System.out.println(String.valueOf(42) + 1);   // 421 (it's a String now)
    }
}
```

`trim()` removes spaces from both ends, never from the middle. `split` cuts a string into an array of pieces wherever its pattern matches. Two details make `split` behave the way you want:

- **Why `"\\s+"` and not `" "`?** `split` takes a *regular expression* (a pattern), not a plain character. `\s` means "any whitespace" and `+` means "one or more", so `\s+` treats a run of spaces as one separator. Java needs `\\` inside a string literal to produce a single backslash. With plain `" "`, the double space in `"the  quick"` would produce an empty word `""` between the two spaces.
- **Why `trim()` first?** A leading space is a separator with nothing before it, so `"  the sky".split("\\s+")` gives `["", "the", "sky"]`: an empty first element. Trailing empty pieces are dropped automatically, but a leading one is not. Trimming first avoids it.

Converting between types comes up constantly: `Integer.parseInt("42")` turns text into an `int` (and throws `NumberFormatException` on something like `"4x2"`), `String.valueOf(42)` goes the other way, and `toCharArray()` / `new String(charArray)` move between a String and an array you can modify or sort. The last line of the example is a little warning: once `42` is a String, `+ 1` glues on the text `"1"` instead of adding.

## 4. char arithmetic

A `char` in Java is really a small number: the character's Unicode code. For the characters you'll meet in exams it's the same as ASCII: `'a'` is 97, `'A'` is 65, `'0'` is 48. The crucial fact is that letters and digits are **consecutive**: `'b'` is `'a' + 1`, `'c'` is `'a' + 2`, and so on. That turns "which letter of the alphabet is this?" into a subtraction.

```java
public class Main {
    public static void main(String[] args) {
        char c = 'd';
        System.out.println(c - 'a');           // 3  (position in alphabet)
        System.out.println((char) ('a' + 3));  // d  (cast back to char!)
        System.out.println('a' + 3);           // 100 (int, no cast)
        char d = '7';
        System.out.println(d - '0');           // 7  (digit char -> int)
        System.out.println(Character.isDigit(d) + " " + Character.isLetter(c)); // true true
        System.out.println(Character.toUpperCase(c));    // D
        System.out.println(Character.isUpperCase('Q'));  // true
    }
}
```

The rule that decides what gets printed: **arithmetic on chars produces an `int`.** `'a' + 3` is the int 100, and `println` prints ints as numbers. To get a letter back, cast: `(char) ('a' + 3)`. Here's a related compile error that exams love:

```java
char c = 'a';
c = c + 1;        // compile error: c + 1 is an int, and int doesn't fit in char without a cast
c++;              // fine: c is now 'b'
c += 1;           // also fine: compound assignment casts for you
c = (char) (c + 1);   // fine: explicit cast
```

And one more, because string concatenation also goes left to right: `System.out.println('a' + 'b')` prints `195` (97 + 98, both chars become ints), while `System.out.println("" + 'a' + 'b')` prints `ab` (once the left side is a String, every `+` means "glue on").

**Coming from C++.** The arithmetic is identical: `c - 'a'` and `c - '0'` work the same way. The differences: C++ silently lets you write `c = c + 1` (narrowing happens quietly), and `cout << 'a' + 3` prints `100` in C++ as well, so that one at least behaves the same.

## 5. Iterating and frequency counting

Remember the frequency array from d10? It works exactly the same in Java. Make one counter per letter, and use `c - 'a'` to turn each letter into its counter's index.

```java
public class Main {
    public static void main(String[] args) {
        String s = "banana";
        int[] freq = new int[26];               // one counter per letter
        for (int i = 0; i < s.length(); i++) freq[s.charAt(i) - 'a']++;
        for (int i = 0; i < 26; i++) {
            if (freq[i] > 0) System.out.print((char) ('a' + i) + ":" + freq[i] + " ");
        }
        // prints  a:3 b:1 n:2
    }
}
```

The printing loop goes the other way: `(char) ('a' + i)` turns index `i` back into its letter. You can also walk the characters with `for (char ch : s.toCharArray())`, which reads nicely when you don't need the index.

## 6. Why `+=` in a loop is O(n²)

Suppose you're building an output line of n numbers, and you write the natural thing:

```java
String s = "";
for (int i = 0; i < n; i++) s += i + " ";
```

It works, and for n = 10 it's instant. For n = 100,000 it may take seconds. Why? Think about what `s += x` must do when Strings can't change. It can't append to the existing object. So each time it creates a **brand-new** String and copies every character of the old one into it, plus the new piece. The first step copies 1 character, the second 2, then 3, and so on up to n. That's 1 + 2 + ... + n ≈ n²/2 character copies. For n = 100,000, that's about 5 × 10⁹: a guaranteed TLE.

What we want is a string that's allowed to grow in place, the way a C++ `std::string` or a `vector` does. That's exactly `StringBuilder`: a **mutable** buffer of characters with spare room at the end. Appending writes into the spare room, and when the room runs out the buffer grows by a factor (the same doubling idea you saw for `vector` in d03). So each append is **amortised O(1)**, and building the whole thing is O(n).

**Coming from C++.** In C++, `s += x` on a `std::string` *is* the efficient version, because the string is mutable. (d10 warned you that `s = s + x` copies, though.) In Java, both `s += x` and `s = s + x` copy. Any time you're building a String piece by piece in a loop, reach for `StringBuilder`.

> **Interview angle:** "Why is `s += x` in a loop slow in Java?" Because each `+=` copies the whole String built so far into a new object: 1 + 2 + … + n ≈ n²/2 copies. `StringBuilder` appends in place, amortised O(1), so the loop becomes O(n).

## 7. StringBuilder

Think of a `StringBuilder` as a `vector<char>` with string-friendly methods. You build it up with `append`, edit it freely, and when you're done you turn it into a normal immutable `String` with `toString()`.

```java
public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= 5; i++) sb.append(i).append(' ');
        System.out.println(sb);                 // 1 2 3 4 5 
        System.out.println(sb.length());        // 10

        StringBuilder w = new StringBuilder("java");
        w.setCharAt(0, 'J');                    // Java
        w.insert(0, "I love ");                 // I love Java
        w.append('!');                          // I love Java!
        w.deleteCharAt(w.length() - 1);         // I love Java
        w.reverse();                            // avaJ evol I
        String result = w.toString();           // back to an immutable String
        System.out.println(result);             // avaJ evol I
    }
}
```

Notice that none of these calls needs `w = ...`. That's the whole difference from `String`: every method changes the same buffer in place. `append` and `reverse` also return the builder itself, which is why you can chain calls like `sb.append(i).append(' ')`. Two costs to keep in mind: `append` at the end is amortised O(1), but `insert(0, ...)` and `deleteCharAt(0)` shift everything after them, so they're O(n), the same as inserting at the front of a `vector`.

Read characters with `sb.charAt(i)`, and get the length with `sb.length()`. One trap: **`StringBuilder` does not compare contents with `equals`.** `sb.equals("hi")` is false even when `sb` holds `"hi"`, because `StringBuilder.equals` only checks whether it's the very same object. Convert first: `sb.toString().equals("hi")`.

## 8. Worked problems

Each of these is a classic lab or exam task. Read the reasoning first, then the code.

### 8a. Vowels-only string

We need to keep only some characters, so we'll build the answer piece by piece: a job for `StringBuilder`. The one neat trick is the vowel test: put all vowels in a String and ask whether `c` appears in it. `indexOf` returns −1 exactly when it doesn't.

```java
public class Main {
    static boolean isVowel(char c) {
        return "aeiouAEIOU".indexOf(c) != -1;    // neat trick: is c in this string?
    }

    public static void main(String[] args) {
        String s = "Programming in Java";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < s.length(); i++) if (isVowel(s.charAt(i))) sb.append(s.charAt(i));
        System.out.println(sb);   // oaiiaa
    }
}
```

### 8b. Longest word in a sentence

Split into words, then keep the best so far, exactly like finding a maximum in an array, except the "value" of each word is its length.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.nextLine();             // e.g. "I like data structures"
        String[] words = line.trim().split("\\s+");
        String best = words[0];
        for (String w : words) if (w.length() > best.length()) best = w;  // > keeps the first longest
        System.out.println(best);                // structures
    }
}
```

Using `>` rather than `>=` means a later word of the *same* length doesn't replace the current best, so ties go to the first one. If an exam says "print the last longest word", that one character is the whole difference.

### 8c. Reverse the words in a sentence

Splitting on `\s+` after `trim()` handles any amount of extra spacing. Then walk the words backwards. The only fiddly part is spaces: we add one *between* words, not after the last one, so the output has no trailing space.

```java
public class Main {
    public static void main(String[] args) {
        String line = "  the sky   is blue ";
        String[] words = line.trim().split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = words.length - 1; i >= 0; i--) {
            sb.append(words[i]);
            if (i > 0) sb.append(' ');            // no trailing space
        }
        System.out.println(sb);   // blue is sky the
    }
}
```

(In d10 you did this in C++ with `stringstream`. Java's `split` plays the same role.)

### 8d. Palindrome check (two pointers)

Compare the first and last characters, then step both pointers inward. The moment two characters differ, it's not a palindrome. If the pointers meet without a mismatch, it is. No extra memory, O(n) time.

```java
public class Main {
    static boolean isPalindrome(String s) {
        int lo = 0, hi = s.length() - 1;
        while (lo < hi) {
            if (s.charAt(lo) != s.charAt(hi)) return false;
            lo++; hi--;
        }
        return true;
    }

    public static void main(String[] args) {
        System.out.println(isPalindrome("level"));  // true
        System.out.println(isPalindrome("Level"));  // false (case matters)
        String s = "noon";                          // one-liner alternative (extra memory):
        System.out.println(new StringBuilder(s).reverse().toString().equals(s)); // true
    }
}
```

Comparing with `!=` is fine here, because `charAt` returns a `char`, which is a primitive. The `==`-vs-`equals` trap is only for objects like `String`.

### 8e. Count of each character (any char, not just a-z)

When the text can contain anything (capitals, punctuation, spaces), `c - 'a'` breaks: `'H' - 'a'` is negative. The fix is to stop subtracting and use the character code itself as the index into an array big enough for all of ASCII (128 slots).

```java
public class Main {
    public static void main(String[] args) {
        String s = "Hello, World";
        int[] freq = new int[128];              // ASCII
        for (char c : s.toCharArray()) freq[c]++;
        for (int i = 0; i < 128; i++) {
            if (freq[i] > 0 && i != ' ') System.out.print((char) i + "=" + freq[i] + " ");
        }
        // prints  ,=1 H=1 W=1 d=1 e=1 l=3 o=2 r=1   (in ASCII order)
    }
}
```

The output comes out in ASCII order, which is why `,` (44) comes first and the capitals come before the lowercase letters.

### 8f. Anagram check

Two strings are anagrams if they use the same letters the same number of times ("listen" and "silent"). The slow-but-obvious idea is to sort both and compare. The faster idea: count. Add 1 for every letter of `a`, subtract 1 for every letter of `b`. If they're anagrams, every counter ends at exactly zero.

```java
public class Main {
    static boolean isAnagram(String a, String b) {
        if (a.length() != b.length()) return false;
        int[] cnt = new int[26];
        for (int i = 0; i < a.length(); i++) { cnt[a.charAt(i) - 'a']++; cnt[b.charAt(i) - 'a']--; }
        for (int x : cnt) if (x != 0) return false;
        return true;
    }

    public static void main(String[] args) {
        System.out.println(isAnagram("listen", "silent")); // true
        System.out.println(isAnagram("rat", "car"));       // false
    }
}
```

That's O(n). `int[26]` assumes lowercase `a` to `z` only: an uppercase letter or a space gives a negative index and an `ArrayIndexOutOfBoundsException`. For any ASCII text, use `int[128]` indexed by the char, as in 8e. (The sorting version: sort both `toCharArray()`s and compare with `Arrays.equals`, O(n log n).)

## ⚠️ Exam & interview traps

- **`==` on strings.** You write `if (input == "yes")`, test it with a hard-coded `"yes"`, and it works. Then real input arrives and it's always false, because the typed string is a different object from the pooled literal. Always write `input.equals("yes")`, or `"yes".equals(input)` if `input` could be `null`.
- **Ignoring the result.** `s.trim();` on its own line compiles and does nothing, because Strings can't change: the trimmed copy is made and thrown away. Write `s = s.trim();`. The same goes for `toUpperCase`, `replace`, and friends.
- **substring end is exclusive.** You want "bcd" from `"abcdef"` and write `substring(1, 3)`, getting `"bc"`. The end index is one past the last character you want: `substring(1, 4)`. Check with "length = end − begin".
- **char + int is an int.** `System.out.println('a' + 1);` prints `98`, not `b`, because char arithmetic produces an `int`. Cast back: `(char) ('a' + 1)`. And `c = c + 1;` doesn't even compile; use `c++` or a cast.
- **Concatenation order.** `+` goes left to right, and it only means "glue text" once one side is a String. So `"" + 1 + 2` is `"12"`, but `1 + 2 + ""` is `"3"` (the numbers were added before any String appeared).
- **`nextInt()` then `nextLine()`.** You read a number, then a full line, and the line comes back empty. `nextInt()` stopped right before the Enter key, and `nextLine()` happily returned the rest of that line, which is nothing. Call one extra `sc.nextLine();` after `nextInt()` to throw away the leftover.

## 🔁 Same thing in C++

| Task | Java | C++ |
|---|---|---|
| Mutable? | `String` immutable; use `StringBuilder` | `std::string` is mutable: `s[0] = 'X'` |
| Compare contents | `a.equals(b)`, `a.compareTo(b)` | `a == b`, `a < b` |
| Length / char | `s.length()`, `s.charAt(i)` | `s.size()`, `s[i]` |
| Substring | `s.substring(begin, end)` (end index) | `s.substr(pos, len)` (**length**!) |
| Append in loop | `sb.append(x)` | `s += x` (amortised O(1)) |
| Reverse | `new StringBuilder(s).reverse()` | `reverse(s.begin(), s.end())` |
| Parse int | `Integer.parseInt(s)` | `stoi(s)` |
| Read a line | `sc.nextLine()` | `getline(cin, s)` |

## 🧪 Exam drill: predict, then check

**D1. Predict the output.**
```java
String x = "hel";
String y = x + "lo";
System.out.println(y == "hello");
System.out.println(y.equals("hello"));
System.out.println(("hel" + "lo") == "hello");
```
<details><summary>Answer</summary>

```text
false
true
true
```
`x + "lo"` is computed while the program runs, so it builds a new object: `==` is false, `equals` is true. The last line is the twist: `"hel" + "lo"` joins two *literals*, so the compiler glues them together before the program even runs, and the result is the pooled literal `"hello"` itself. That's why `==` "works" there, and exactly why you should never trust `==` on strings: whether it's true depends on details you can't see.
</details>

**D2. Predict the output.**
```java
System.out.println('a' + 'b');
System.out.println("" + 'a' + 'b');
System.out.println('a' + 'b' + "");
System.out.println("apple".compareTo("app"));
```
<details><summary>Answer</summary>

```text
195
ab
195
2
```
`'a' + 'b'` is int arithmetic: 97 + 98. In the second line, the left side is already a String, so each `+` glues text. In the third, the chars are added first (195) and only then turned into text. Finally, `"app"` is a prefix of `"apple"`, so `compareTo` returns the length difference, 5 − 3 = 2 (positive: "apple" comes after "app").
</details>

**D3. Spot the bug.** This should print `HELLO`.
```java
String s = "  hello  ";
s.trim();
s.toUpperCase();
System.out.println(s);
```
<details><summary>Answer</summary>

It prints `  hello  ` unchanged. Strings are immutable, so both methods returned new Strings that were thrown away. Fix: `s = s.trim().toUpperCase();` (calls can be chained, because each returns a String).
</details>

**D4. Does it compile?**
```java
char c = 'x';
c = c + 1;
```
<details><summary>Answer</summary>

No. `c + 1` is an `int`, and assigning an `int` to a `char` needs an explicit cast. Any of `c++;`, `c += 1;` or `c = (char) (c + 1);` works and makes `c` equal to `'y'`.
</details>

**D5. How many elements?** `"a,,b,".split(",").length`
<details><summary>Answer</summary>

`3`: the pieces are `"a"`, `""`, `"b"`. The empty piece between the two commas stays, but empty pieces at the **end** are dropped by `split`. (A leading empty piece, from a separator at the very start, is kept.)
</details>

## 🏋️ Practice

**1. Count uppercase, lowercase, digits** in a line read with Scanner.

<details><summary>Hint</summary>

Which `Character` methods answer "is this uppercase?", "lowercase?", "a digit?" Why read with `nextLine()` instead of `next()`?
</details>
<details><summary>Solution</summary>

We need the whole line, spaces included, so `nextLine()`. Then walk the characters and classify each with the `Character` helpers. Anything else (spaces, punctuation) falls through all three tests and isn't counted.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine();
        int up = 0, low = 0, dig = 0;
        for (char c : s.toCharArray()) {
            if (Character.isUpperCase(c)) up++;
            else if (Character.isLowerCase(c)) low++;
            else if (Character.isDigit(c)) dig++;
        }
        System.out.println(up + " " + low + " " + dig);
    }
}
```
O(n).
</details>

**2. Capitalise each word:** `"hello big world"` becomes `"Hello Big World"`.

<details><summary>Hint</summary>

You can't change a String's first character in place. But you can build a *new* word from two pieces: the first character, uppercased, and everything after it. Which `substring` call gives "everything after the first character"?
</details>
<details><summary>Solution</summary>

Split into words, then for each word append `Character.toUpperCase(w.charAt(0))` followed by `w.substring(1)` (from index 1 to the end). As in 8c, put a space *between* words only.

```java
public class Main {
    public static void main(String[] args) {
        String[] words = "hello big world".trim().split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < words.length; i++) {
            String w = words[i];
            sb.append(Character.toUpperCase(w.charAt(0))).append(w.substring(1));
            if (i < words.length - 1) sb.append(' ');
        }
        System.out.println(sb); // Hello Big World
    }
}
```
O(n).
</details>

**3. First non-repeating character** of a lowercase string, or `-1` if none. `"leetcode"` gives `l`.

<details><summary>Hint</summary>

You can't know a character is unique until you've seen the *whole* string. So how many passes do you need, and what should the first pass record?
</details>
<details><summary>Solution</summary>

Two passes. The first counts every letter with `int[26]`. The second walks the string in its original order and stops at the first character whose count is 1. The order of the second pass is what makes it the *first* non-repeating one.

```java
public class Main {
    public static void main(String[] args) {
        String s = "leetcode";
        int[] freq = new int[26];
        for (char c : s.toCharArray()) freq[c - 'a']++;
        int ans = -1;
        for (int i = 0; i < s.length() && ans == -1; i++) if (freq[s.charAt(i) - 'a'] == 1) ans = i;
        System.out.println(ans == -1 ? "-1" : String.valueOf(s.charAt(ans))); // l
    }
}
```
O(n) time, O(1) extra space (26 counters).
</details>

**4. Compress runs:** `"aaabccdddd"` becomes `"a3b1c2d4"`.

<details><summary>Hint</summary>

Stand at the start of a run. How far can you walk while the character stays the same? Once you know where the run ends, where does the next run start?
</details>
<details><summary>Solution</summary>

Use two indices. `i` marks the start of the current run, and `j` walks forward while `s.charAt(j)` equals `s.charAt(i)`. When `j` stops, the run is `j - i` long: append the character and the count, then jump `i` to `j`. Each character is visited once by `j`, so it's O(n) even though there are two loops.

```java
public class Main {
    public static void main(String[] args) {
        String s = "aaabccdddd";
        StringBuilder sb = new StringBuilder();
        int i = 0;
        while (i < s.length()) {
            int j = i;
            while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;
            sb.append(s.charAt(i)).append(j - i);
            i = j;
        }
        System.out.println(sb); // a3b1c2d4
    }
}
```
</details>

**5. Valid palindrome ignoring case and non-letters/digits:** `"A man, a plan, a canal: Panama"` is `true`.

<details><summary>Hint</summary>

Start from the two-pointer check in 8d. What should a pointer do when it's sitting on a comma or a space? And how do you compare `'A'` with `'a'` as equal?
</details>
<details><summary>Solution</summary>

The same two pointers as 8d, with two additions. If a pointer is on a character we ignore, step past it and try again. When both are on letters or digits, compare their lowercase versions. You could instead build a cleaned-up lowercase copy first and check that, but doing it in place avoids the extra string.

```java
public class Main {
    static boolean ok(char c) { return Character.isLetterOrDigit(c); }

    public static void main(String[] args) {
        String s = "A man, a plan, a canal: Panama";
        int lo = 0, hi = s.length() - 1;
        boolean pal = true;
        while (lo < hi) {
            if (!ok(s.charAt(lo))) { lo++; continue; }
            if (!ok(s.charAt(hi))) { hi--; continue; }
            if (Character.toLowerCase(s.charAt(lo)) != Character.toLowerCase(s.charAt(hi))) { pal = false; break; }
            lo++; hi--;
        }
        System.out.println(pal); // true
    }
}
```
O(n) time, O(1) extra space.
</details>

## ✅ Checklist

- I can draw the String pool picture and use it to explain why `==` fails for strings, and I always use `.equals()`.
- I can explain immutability and why `s = s + x` (and `s += x` in a loop) creates new objects.
- I can use `substring`, `indexOf`, `split("\\s+")`, `charAt` and `compareTo` correctly, including the end-exclusive rule.
- I can convert between chars and numbers with `c - 'a'` and `c - '0'`, and predict when `+` gives a number or text.
- I can count frequencies with `int[26]` / `int[128]` and solve anagram/palindrome problems.
- I can use `StringBuilder` to build output in O(n).

## Where this leads

You've now seen two kinds of reference: arrays (lesson 05) and Strings, which are references that can never change. Lesson 07 goes back to arrays properly: creating and reading them, `for` vs for-each, the aliasing bugs that come from two variables sharing one array, and the `Arrays` helpers you'll lean on in every lab.

Next: [07 · 1D Arrays](07-1d-arrays.md)
