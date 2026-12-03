# 06 · Strings and StringBuilder

**You'll be able to:** compare strings correctly, use the core `String` methods without looking them up, do char arithmetic, and build strings efficiently with `StringBuilder`.

## 1. Creating strings and immutability

```java
String a = "hello";             // literal: lives in the String pool
String b = "hello";             // same literal: reuses the SAME pool object
String c = new String("hello"); // forces a brand-new object on the heap
```

```
 stack         heap
 a ---+        +-- String pool ---+
      +------> |   "hello"        |
 b ---+        +------------------+
 c ----------> "hello"   (separate object)
```

A `String` is **immutable**: once created, its characters never change. Methods like `toUpperCase()` return a **new** string.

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

`s = s + "S"` does not modify `"CAT"`. It creates `"CATS"` and moves the arrow:
```
 before:  s ---> "CAT"
 after:   s ---> "CATS"      "CAT" (no arrow left, garbage)
```

## 2. `==` vs `equals` (the #1 trap)

- `==` on objects compares **references** (same object?).
- `.equals()` compares **contents** (same characters?).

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
**Always use `.equals()` for strings.** `a == b` being `true` above is a pool coincidence; never rely on it.

## 3. Essential String methods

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

**substring(begin, end)** takes indices `begin .. end-1`, so its length is `end - begin`.
```
 index:  0 1 2 3 4 5 6 7 8 9 10
 char:   H e l l o _ W o r l d
         [---------)              substring(0,5) = "Hello"
```

### compareTo: dictionary order

`a.compareTo(b)` returns negative if `a` comes first, `0` if equal, positive if `a` comes after. Uppercase letters sort before lowercase (`'Z'` is 90, `'a'` is 97).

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

### trim / strip, split, conversions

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

Why `trim()` before `split("\\s+")`? A leading space would give an empty first element `""`.
Why `"\\s+"`? `split` takes a regex; `\s` means whitespace, `+` means one or more, and Java needs `\\` to write one backslash.

## 4. char arithmetic

A `char` is a small number (its Unicode code). `'a'` is 97, `'A'` is 65, `'0'` is 48, and letters/digits are consecutive.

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

## 5. Iterating and frequency counting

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
You can also loop with `for (char ch : s.toCharArray())`.

## 6. Why `+=` in a loop is O(n^2)

Each `s += x` copies the whole old string into a new one. Lengths 1, 2, 3, ..., n add up to about n^2/2 character copies. For n = 100000 that's 5 * 10^9: TLE.

`StringBuilder` is a **mutable** buffer: appending is amortised O(1).

## 7. StringBuilder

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

Use `sb.charAt(i)` to read. Compare contents with `sb.toString().equals(...)`, because `StringBuilder.equals` compares references.

## 8. Worked problems

### 8a. Vowels-only string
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

### 8c. Reverse the words in a sentence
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

### 8d. Palindrome check (two pointers)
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

### 8e. Count of each character (any char, not just a-z)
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

### 8f. Anagram check
Two strings are anagrams if they use the same letters the same number of times. O(n) with one counter array:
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
`int[26]` assumes lowercase `a`–`z` only: an uppercase letter or space gives a negative index and an `ArrayIndexOutOfBoundsException`. For any ASCII text use `int[128]` indexed by the char, as in 8e.
(Alternative: sort both `toCharArray()`s and compare with `Arrays.equals`, O(n log n).)

## ⚠️ Exam & interview traps

- **`==` on strings:** `if (input == "yes")` is almost always `false`. Write `input.equals("yes")`.
- **Ignoring the result:** `s.trim();` alone does nothing. Write `s = s.trim();`.
- **substring end is exclusive:** `"abcdef".substring(1, 3)` is `"bc"`, not `"bcd"`.
- **char + int is an int:** `System.out.println('a' + 1);` prints `98`. Cast: `(char) ('a' + 1)`.
- **`"" + 1 + 2` vs `1 + 2 + ""`:** left to right, giving `"12"` and `"3"`.
- **`nextInt()` then `nextLine()`:** `nextLine()` returns the leftover empty line. Call an extra `sc.nextLine();` after `nextInt()` before reading a full line.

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

## 🏋️ Practice

**1. Count uppercase, lowercase, digits** in a line read with Scanner.
<details><summary>Solution</summary>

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
</details>

**2. Capitalise each word:** `"hello big world"` becomes `"Hello Big World"`.
<details><summary>Solution</summary>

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
</details>

**3. First non-repeating character** of a lowercase string, or `-1` if none. `"leetcode"` gives `l`.
<details><summary>Solution</summary>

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
</details>

**4. Compress runs:** `"aaabccdddd"` becomes `"a3b1c2d4"`.
<details><summary>Solution</summary>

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
<details><summary>Solution</summary>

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
</details>

## ✅ Checklist

- I can explain why `==` fails for strings and always use `.equals()`.
- I can explain immutability and why `s = s + x` creates a new object.
- I can use `substring`, `indexOf`, `split("\\s+")`, `charAt` and `compareTo` correctly.
- I can convert between chars and numbers with `c - 'a'` and `c - '0'`.
- I can count frequencies with `int[26]` and solve anagram/palindrome problems.
- I can use `StringBuilder` to build output in O(n).

Next: [07 · 1D Arrays](07-1d-arrays.md)
