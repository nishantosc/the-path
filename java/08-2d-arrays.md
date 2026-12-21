# 08 · 2D Arrays

**You'll be able to:** read and print matrices, traverse them by row, column, diagonal, boundary and spiral, and solve the standard matrix exam problems (transpose, multiply, rotate, staircase search).

Matrix questions are a staple of DSA exams because they test whether you can keep two indices straight under pressure. You already did the big traversals in C++ in d03 (boundary, spiral, diagonals), so the *algorithms* here won't surprise you. What's new is Java's model of a 2D array, which is not a grid at all but an **array of arrays**. Once you see that picture, a handful of Java-specific behaviours (rows of different lengths, `m[0].length`, the shallow-copy trap, `deepToString`) stop being rules to memorise and become obvious.

## 1. Declaring and reading R x C

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt(), c = sc.nextInt();
        int[][] mat = new int[r][c];          // r rows, c columns, all 0
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++)
                mat[i][j] = sc.nextInt();

        System.out.println("rows = " + mat.length + ", cols = " + mat[0].length);
        for (int i = 0; i < mat.length; i++) {         // print row by row
            for (int j = 0; j < mat[0].length; j++) System.out.print(mat[i][j] + " ");
            System.out.println();                      // newline after each row
        }
    }
}
```

Input `2 3` / `1 2 3` / `4 5 6` prints:

```text
rows = 2, cols = 3
1 2 3 
4 5 6 
```

The convention that keeps you sane: **the first index is the row, the second is the column**, and we call them `i` and `j`. `new int[r][c]` reads "r rows, each with c columns", and `mat[i][j]` is "row i, column j". The nested loop reads the input in exactly the order it's typed: all of row 0, then all of row 1, and so on. Printing mirrors it, with a newline after each row.

You can also write a matrix literally: `int[][] m = {{1, 2, 3}, {4, 5, 6}};` is two rows of three. New matrices are filled with the same defaults as 1D arrays: `0`, `0.0`, `false`, `null`.

## 2. What a 2D array really is

Here's the idea the whole lesson rests on. Java has no true "grid" type. `int[][]` means "an array whose elements are `int[]`s". The variable `mat` points to an outer array, and each slot of that outer array holds an arrow to one row, and each row is its own separate `int[]` on the heap.

```text
 mat ---> [ row0 | row1 ]
             |      |
             |      +---> [ 4 | 5 | 6 ]
             +----------> [ 1 | 2 | 3 ]

 mat.length     = 2   (number of rows)
 mat[0].length  = 3   (length of row 0 = columns)
 mat[1][2]      = 6   (row 1, column 2)
```

Read `mat[1][2]` from left to right with this picture: `mat[1]` follows the outer array's slot 1 to the second row (an `int[]`), and `[2]` then picks slot 2 of that row. So `new int[2][3]` actually creates **three** objects: the outer array and two rows.

> **In one sentence:** a Java `int[][]` is an array of arrows to separate row arrays, so `mat.length` counts rows, `mat[i]` is a whole `int[]`, and copying the outer array copies only the arrows.

Once you see it this way, several facts fall out for free:

- **`mat.length` is the number of rows**, because it's the length of the outer array. The number of columns is the length of a row: `mat[0].length`.
- **`mat[i]` is a whole row**, an ordinary `int[]`. You can pass it to a method that takes `int[]`, sort it with `Arrays.sort(mat[i])`, or print it with `Arrays.toString(mat[i])`.
- **Swapping two rows is O(1).** Swap the two arrows in the outer array (`int[] t = mat[0]; mat[0] = mat[1]; mat[1] = t;`) and no numbers move at all.
- **`Arrays.toString(mat)` prints row addresses**, like `[[I@1b6d3586, [I@4554617c]`, because the elements of the outer array are arrows. Use `Arrays.deepToString(mat)`, which follows each arrow, for a quick debug print. For the same reason, compare matrices with `Arrays.deepEquals(a, b)`, not `Arrays.equals`.
- **`mat.clone()` copies only the outer array of arrows.** The copy's rows are the *same* row objects as the original's (a "shallow" copy). To really copy, clone each row: `b[i] = a[i].clone()`.

**Coming from C++.** A C++ built-in array `int m[3][4]` is a single contiguous block of 12 ints, and every row has length 4, no exceptions. Java's `int[][]` is much more like your C++ `vector<vector<int>>`: an outer container of separate rows. The big difference is copying. `auto b = m;` on a `vector<vector<int>>` copies every number; `int[][] b = m;` in Java copies one arrow, and `m.clone()` copies only the row arrows.

## 3. Jagged arrays

Since the rows are separate arrays, nothing forces them to have the same length. You can create just the outer array, `new int[4][]` (4 row slots, all `null` for now), and then give each row whatever length you like. Matrices with rows of different lengths are called **jagged**.

Pascal's triangle is the classic use: row i has i + 1 numbers, each the sum of the two above it.

```java
public class Main {
    public static void main(String[] args) {
        int[][] tri = new int[4][];          // 4 rows, lengths not set yet
        for (int i = 0; i < 4; i++) {
            tri[i] = new int[i + 1];         // row i has i+1 elements
            tri[i][0] = tri[i][i] = 1;
            for (int j = 1; j < i; j++) tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j];
        }
        for (int[] row : tri) {              // for-each over rows
            for (int x : row) System.out.print(x + " ");
            System.out.println();
        }
    }
}
```

Prints (Pascal's triangle):

```text
1 
1 1 
1 2 1 
1 3 3 1 
```

The outer for-each, `for (int[] row : tri)`, reads naturally once you remember that the elements of a 2D array *are* rows. The one habit jagged arrays force on you: loop columns with **`j < mat[i].length`** (this row's length), not `mat[0].length`. For a rectangular matrix the two are the same, so writing `mat[i].length` always is a good habit that never hurts.

> **Watch out:** in the inner loop, bound columns by `mat[i].length`, not `mat[0].length`. On a jagged array the second one skips cells or runs off the end of a shorter row.

## 4. Row-wise vs column-wise traversal

Row sums and column sums are the same nested loop with the two loops swapped. Whichever index is in the **outer** loop is the one that stays fixed while the inner loop sweeps.

```java
public class Main {
    public static void main(String[] args) {
        int[][] m = {{1, 2, 3}, {4, 5, 6}};
        int rows = m.length, cols = m[0].length;

        for (int i = 0; i < rows; i++) {             // row sums
            int s = 0;
            for (int j = 0; j < cols; j++) s += m[i][j];
            System.out.print(s + " ");               // 6 15
        }
        System.out.println();
        for (int j = 0; j < cols; j++) {             // column sums: j outside
            int s = 0;
            for (int i = 0; i < rows; i++) s += m[i][j];
            System.out.print(s + " ");               // 5 7 9
        }
    }
}
```

Notice that in the column version, `j` is outside but the access is still `m[i][j]`, row first. Only the loop order changed, never the meaning of the indices. Mixing up `m[i][j]` with `m[j][i]` is the most common 2D bug; on a square matrix it silently gives the transpose, and on a rectangular one it crashes.

## 5. Core problems

The snippets are methods: put them in `class Main`, call them from `main`, and print the result with the loop from section 1 or `Arrays.deepToString`. For each one, the paragraph before the code is the part to understand; the code follows from it.

### 5a. Transpose of a square matrix (in place)

The transpose flips a matrix across its main diagonal: row i becomes column i, so `m[i][j]` and `m[j][i]` trade places. The natural first attempt is to loop over every `i` and `j` and swap. Try it on the pair (0, 1): when `i = 0, j = 1` you swap `m[0][1]` with `m[1][0]`. Later, when `i = 1, j = 0`, you swap the same pair back. Every pair gets swapped twice and the matrix ends up unchanged. The fix is to visit each pair once, by swapping only in the **upper triangle** (`j > i`):

```java
static void transpose(int[][] m) {
    int n = m.length;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {
            int t = m[i][j]; m[i][j] = m[j][i]; m[j][i] = t;
        }
}
```

In-place only works for square matrices. For an R x C matrix the transpose is C x R, a different shape, so make a new `int[C][R]` and set `t[j][i] = m[i][j]` (Practice 2).

### 5b. Addition and multiplication

Addition is cell by cell: both matrices must have the same shape, and `s[i][j] = a[i][j] + b[i][j]`.

Multiplication is the one people forget. Entry `p[i][j]` is **row i of `a` "dotted" with column j of `b`**: multiply them pairwise and add up. For that to make sense, a row of `a` and a column of `b` must have the same length, which is why an (r × k) matrix can only be multiplied by a (k × c) one, giving an (r × c) result.

```java
static int[][] add(int[][] a, int[][] b) {
    int[][] s = new int[a.length][a[0].length];
    for (int i = 0; i < a.length; i++)
        for (int j = 0; j < a[0].length; j++) s[i][j] = a[i][j] + b[i][j];
    return s;
}

// (r x k) * (k x c) = (r x c). Needs a[0].length == b.length.
static int[][] multiply(int[][] a, int[][] b) {
    int r = a.length, k = b.length, c = b[0].length;
    int[][] p = new int[r][c];
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++)
            for (int x = 0; x < k; x++)
                p[i][j] += a[i][x] * b[x][j];   // row i of a  dot  column j of b
    return p;
}
```

Check one entry by hand: `{{1,2},{3,4}} * {{5,6},{7,8}}`. Entry (0, 0) is row `[1, 2]` dot column `[5, 7]` = 1·5 + 2·7 = 19. The full result is `{{19,22},{43,50}}`. There are r × c entries and each takes k steps, so the time is O(r · k · c), or O(n³) for square matrices. The `+=` relies on `p` starting at all zeros, which Java guarantees.

### 5c. Diagonal sums (square n x n)

The primary diagonal runs top-left to bottom-right: cells where `i == j`. The secondary diagonal runs top-right to bottom-left: cells where `i + j == n - 1`, so in row `i` it's at column `n - 1 - i`. One loop handles both:

```java
static void diagSums(int[][] m) {
    int n = m.length, p = 0, s = 0;
    for (int i = 0; i < n; i++) { p += m[i][i]; s += m[i][n - 1 - i]; }
    System.out.println(p + " " + s);
}
```

If you're asked for "the sum of both diagonals" and `n` is odd, the centre cell lies on both, so it gets counted twice: subtract it once.

### 5d. Boundary traversal (clockwise)

Walk the outer ring as four straight sides: the top row left to right, the right column downward, the bottom row right to left, the left column upward. The care goes into the corners, which each belong to two sides. Each side below starts one step past the previous side's last cell, so each corner is printed exactly once.

```java
static void boundary(int[][] m) {
    int r = m.length, c = m[0].length;
    for (int j = 0; j < c; j++) System.out.print(m[0][j] + " ");            // top
    for (int i = 1; i < r; i++) System.out.print(m[i][c - 1] + " ");        // right
    if (r > 1) for (int j = c - 2; j >= 0; j--) System.out.print(m[r - 1][j] + " "); // bottom
    if (c > 1) for (int i = r - 2; i >= 1; i--) System.out.print(m[i][0] + " ");     // left
    System.out.println();
}
```

What are the `if`s for? With a single row, the "bottom row" *is* the top row, and printing it again would repeat it. With a single column, the "left column" is the right column. The checks stop those repeats.

### 5e. Spiral order (the classic)

A spiral is boundary traversal done repeatedly: peel off the outer ring, then the next ring in, and so on. Instead of computing ring coordinates, keep four **walls**: `top`, `bottom`, `left`, `right`, the rows and columns not yet printed. Walk one side, then move that wall inward, so the next side starts in the right place automatically.

```text
           left        right
            v            v
 top  ->  [ 1   2   3   4 ]      1. top row  left..right,  then top++
          [ 5   6   7   8 ]      2. right col top..bottom, then right--
 bottom-> [ 9  10  11  12 ]      3. bottom row right..left, then bottom--
                                 4. left col  bottom..top,  then left++
 Order:  1 2 3 4 8 12 11 10 9 5 6 7
```

```java
public class Main {
    static void spiral(int[][] m) {
        int top = 0, bottom = m.length - 1;
        int left = 0, right = m[0].length - 1;
        while (top <= bottom && left <= right) {
            for (int j = left; j <= right; j++) System.out.print(m[top][j] + " ");
            top++;
            for (int i = top; i <= bottom; i++) System.out.print(m[i][right] + " ");
            right--;
            if (top <= bottom) {                       // a row is still left
                for (int j = right; j >= left; j--) System.out.print(m[bottom][j] + " ");
                bottom--;
            }
            if (left <= right) {                       // a column is still left
                for (int i = bottom; i >= top; i--) System.out.print(m[i][left] + " ");
                left++;
            }
        }
        System.out.println();
    }

    public static void main(String[] args) {
        spiral(new int[][]{{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}}); // 1 2 3 4 8 12 11 10 9 5 6 7
        spiral(new int[][]{{1, 2, 3}});                                   // 1 2 3
        spiral(new int[][]{{1}, {2}, {3}});                               // 1 2 3
    }
}
```

The invariant: at the top of every loop iteration, the cells still to print are exactly the rectangle between the four walls. Why the two `if`s? After steps 1 and 2 move `top` and `right`, the remaining rectangle may already be empty. Trace `{{1,2,3}}` without them: the top row prints `1 2 3` and `top` becomes 1, past `bottom = 0`. The right column prints nothing. But step 3 would still walk "the bottom row", which is row 0 again, printing `2 1`. Output `1 2 3 2 1`: wrong. The checks ask "is there still a row (or column) left?" before walking it.

### 5f. All diagonals of a rectangular matrix

Look at the sum `i + j` for each cell. Every step down-and-to-the-left (i + 1, j − 1) leaves the sum unchanged, so all the cells on one **anti-diagonal** share the same `d = i + j`. The smallest `d` is 0 (the top-left corner) and the largest is `(r − 1) + (c − 1)` (the bottom-right corner).

```text
 d = i + j for the 4 x 3 example below:
        j=0 j=1 j=2
  i=0    0   1   2
  i=1    1   2   3
  i=2    2   3   4
  i=3    3   4   5      cells with the same d form one line of output
```

So for each `d`, walk `i` from top to bottom, compute `j = d - i`, and skip any cell that falls outside the matrix:

```java
public class Main {
    public static void main(String[] args) {
        int[][] m = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}, {10, 11, 12}};
        int r = m.length, c = m[0].length;
        for (int d = 0; d <= r + c - 2; d++) {
            for (int i = 0; i < r; i++) {
                int j = d - i;
                if (j >= 0 && j < c) System.out.print(m[i][j] + " ");
            }
            System.out.println();
        }
    }
}
```

Prints:

```text
1 
2 4 
3 5 7 
6 8 10 
9 11 
12 
```

For the other direction (top-left to bottom-right), each step down-and-right keeps `i - j` constant. Use `j = i - d` with `d` from `-(c - 1)` to `r - 1`.

### 5g. Rotate a square matrix 90° clockwise (in place)

Where does each element go when you rotate clockwise? The top row becomes the right column, the left column becomes the top row; in general, `old[i][j]` ends up at `new[j][n-1-i]`. That looks awkward to do directly, but it's two simple moves in a row. A transpose sends `(i, j)` to `(j, i)`. Reversing each row then sends `(j, i)` to `(j, n-1-i)`. Together: **clockwise = transpose, then reverse each row.**

> **Remember:** clockwise = transpose, then reverse each row. Anticlockwise = transpose, then reverse each column.

```text
 1 2 3    transpose    1 4 7    reverse rows    7 4 1
 4 5 6   ---------->   2 5 8   ------------->   8 5 2
 7 8 9                 3 6 9                    9 6 3
```

```java
static void rotateClockwise(int[][] m) {
    int n = m.length;
    for (int i = 0; i < n; i++)                         // transpose
        for (int j = i + 1; j < n; j++) {
            int t = m[i][j]; m[i][j] = m[j][i]; m[j][i] = t;
        }
    for (int i = 0; i < n; i++)                         // reverse each row
        for (int a = 0, b = n - 1; a < b; a++, b--) {
            int t = m[i][a]; m[i][a] = m[i][b]; m[i][b] = t;
        }
}
```

Anticlockwise is the mirror image: transpose, then reverse each **column** (Practice 3). If you forget which is which in an exam, rotate a 2 × 2 example in your head: it takes ten seconds and settles it.

### 5h. Search in a row- and column-sorted matrix (staircase)

Each row increases left to right, and each column increases top to bottom. Is `target` in the matrix? Checking every cell is O(r · c). Can one comparison rule out a whole row or column?

From the top-left corner, no: both moves (right and down) make values bigger, so a comparison doesn't tell you which way to go. But the **top-right** corner is special. It's the largest value in its row and the smallest in its column. So:

- if it equals the target: found.
- if it's **bigger** than the target: everything below it in this column is even bigger, so the whole column is ruled out. Move **left**.
- if it's **smaller** than the target: everything to its left in this row is even smaller, so the whole row is ruled out. Move **down**.

```text
 target = 9         start here
 [ 1   4   7  11 ]  <- 11 > 9, go left; 7 < 9, go down
 [ 2   5   8  12 ]     8 < 9, go down
 [ 3   6   9  16 ]     9 found at (2, 2)
 [10  13  14  17 ]
```

```java
public class Main {
    static boolean search(int[][] m, int target) {
        int i = 0, j = m[0].length - 1;
        while (i < m.length && j >= 0) {
            if (m[i][j] == target) {
                System.out.println("found at (" + i + ", " + j + ")");
                return true;
            } else if (m[i][j] > target) j--;
            else i++;
        }
        return false;
    }

    public static void main(String[] args) {
        int[][] m = {{1, 4, 7, 11}, {2, 5, 8, 12}, {3, 6, 9, 16}, {10, 13, 14, 17}};
        System.out.println(search(m, 9));    // found at (2, 2)  then  true
        System.out.println(search(m, 15));   // false
    }
}
```

Each step throws away a whole row or a whole column, and there are only r + c of those, so it's **O(r + c)**. (The bottom-left corner works too, for the mirror-image reason.)

> **Interview angle:** the question interviewers want answered is *why* the top-right corner. Say it out loud: it's the largest in its row and the smallest in its column, so every comparison rules out a whole row or column.

## ⚠️ Exam & interview traps

- **Rows vs cols.** You loop `j < mat.length` for columns on a 3 × 5 matrix and either miss columns or crash. `mat.length` is the number of **rows** (the outer array); `mat[0].length` is the number of **columns**. `new int[3][5]` is 3 rows of 5.
- **Transpose swapping twice.** Looping `j` from `0` swaps every pair, then swaps it back, and the matrix comes out unchanged. It looks like the method "did nothing". Start the inner loop at `j = i + 1`.
- **Spiral without the `if` checks.** It passes on square matrices and then repeats elements on a single row or column, like `1 2 3 2 1`. Before walking the bottom row or left column, check that one is still left.
- **Multiplication dimensions.** `(r x k)(k x c)` only: the column count of `a` must equal the row count of `b`. The inner loop runs over that shared `k`. `p[i][j] +=` needs `p` to start at 0, which Java does for you.
- **Printing.** `Arrays.toString(mat)` gives row addresses like `[I@...`, because the elements are arrows to rows. Use `Arrays.deepToString(mat)` or loops.
- **Shallow copy.** You make a "backup" with `int[][] b = a.clone();`, set `b[0][0] = 9`, and `a[0][0]` changes too. `clone()` copied the arrows to the rows, not the rows. Copy each row: `b[i] = a[i].clone()`.

## 🔁 Same thing in C++

| Task | Java | C++ |
|---|---|---|
| Create r x c | `int[][] m = new int[r][c];` (zeroed) | `vector<vector<int>> m(r, vector<int>(c));` |
| Rows / cols | `m.length`, `m[0].length` | `m.size()`, `m[0].size()` |
| Jagged | `new int[r][]` then `m[i] = new int[len]` | `m[i].resize(len)` |
| Copy | per-row `clone()` (shallow otherwise) | `auto b = m;` is a deep copy |
| Pass to function | reference copy | use `vector<vector<int>>&` to avoid copying |
| Fixed size, fast | n/a | `int m[105][105];` global (zeroed) |

## 🧪 Exam drill: predict, then check

**D1. Predict the output.**
```java
int[][] m = new int[3][5];
System.out.println(m.length + " " + m[0].length + " " + m[2][4]);
```
<details><summary>Answer</summary>

`3 5 0`. Three rows (the outer array has length 3), five columns (each row has length 5), and every cell starts at 0. `m[2][4]` is the bottom-right cell, the last valid one.
</details>

**D2. Predict the output.**
```java
int[][] m = new int[2][3];
m[1] = m[0];
m[0][2] = 7;
System.out.println(Arrays.deepToString(m));
```
<details><summary>Answer</summary>

`[[0, 0, 7], [0, 0, 7]]`. `m[1] = m[0]` copies an *arrow*: both slots of the outer array now point at the same row. Writing through one is visible through the other. (The original second row is now garbage.)
</details>

**D3. Predict the output.**
```java
int[][] a = {{1, 2}, {3, 4}};
int[][] b = a.clone();
b[0][0] = 9;
b[1] = new int[]{5, 6};
System.out.println(a[0][0] + " " + a[1][0]);
```
<details><summary>Answer</summary>

`9 3`. `clone()` made a new outer array, but its slots point at the *same* rows as `a`. So `b[0][0] = 9` writes into the shared row 0, and `a` sees it. Then `b[1] = new int[]{5, 6}` re-points only `b`'s own slot 1; `a[1]` still points at `{3, 4}`.
</details>

**D4. Spot the bug.** This should print a jagged array row by row.
```java
int[][] t = {{1}, {2, 3}, {4, 5, 6}};
for (int i = 0; i < t.length; i++) {
    for (int j = 0; j < t[0].length; j++) System.out.print(t[i][j] + " ");
    System.out.println();
}
```
<details><summary>Answer</summary>

It prints only the first element of each row (`1`, `2`, `4` on separate lines), because `t[0].length` is 1. For jagged arrays, the inner bound must be the current row's length: `j < t[i].length`. (If the first row were the *longest*, the same bug would crash with `ArrayIndexOutOfBoundsException` on shorter rows.)
</details>

**D5. True or false?** `Arrays.equals(a, b)` is `true` for `int[][] a = {{1, 2}}` and `int[][] b = {{1, 2}}`.
<details><summary>Answer</summary>

False. `Arrays.equals` compares the elements of the outer arrays, and those elements are arrows to two different row objects. `Arrays.deepEquals(a, b)` follows the arrows and compares the numbers, so it returns `true`.
</details>

## 🏋️ Practice

**1. Is it symmetric?** A square matrix is symmetric if `m[i][j] == m[j][i]` for all i, j.

<details><summary>Hint</summary>

Symmetric means "equal to its own transpose". Do you need to check every pair (i, j), or does checking one triangle already cover the other?
</details>
<details><summary>Solution</summary>

Checking `(i, j)` also checks `(j, i)`, since it's the same comparison. And the diagonal compares each cell with itself. So the upper triangle (`j > i`) is enough, the same loop shape as the transpose in 5a.

```java
public class Main {
    public static void main(String[] args) {
        int[][] m = {{1, 7, 3}, {7, 4, 5}, {3, 5, 6}};
        boolean sym = true;                 // only check the upper triangle
        for (int i = 0; i < m.length; i++)
            for (int j = i + 1; j < m.length; j++)
                if (m[i][j] != m[j][i]) sym = false;
        System.out.println(sym); // true
    }
}
```
O(n²), about half the cells.
</details>

**2. Transpose of a non-square matrix** (returns a new C x R matrix).

<details><summary>Hint</summary>

The result has a different shape, so it can't be done in place. If the input is R x C, how many rows does the answer have?
</details>
<details><summary>Solution</summary>

The transpose of an R x C matrix has C rows and R columns, so allocate `new int[c][r]`, and every input cell `(i, j)` lands at `(j, i)`. Getting the shape of the new array right is the whole problem; the loop is the easy part.

```java
import java.util.Arrays;

public class Main {
    static int[][] transpose(int[][] m) {
        int r = m.length, c = m[0].length;
        int[][] t = new int[c][r];          // note: c rows, r columns
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) t[j][i] = m[i][j];
        return t;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.deepToString(transpose(new int[][]{{1, 2, 3}, {4, 5, 6}})));
        // [[1, 4], [2, 5], [3, 6]]
    }
}
```
O(r · c).
</details>

**3. Rotate 90° anticlockwise** in place (square).

<details><summary>Hint</summary>

Clockwise was transpose + reverse each row. Rotate a 2 × 2 example anticlockwise by hand and compare it with its transpose. What's left to do?
</details>
<details><summary>Solution</summary>

After a transpose, the anticlockwise answer is the transpose flipped upside down. So reverse each **column** (swap top and bottom within every column), using the same two-pointer reversal, just walking down a column instead of along a row.

```java
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[][] m = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
        int n = m.length;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++) { int t = m[i][j]; m[i][j] = m[j][i]; m[j][i] = t; }
        for (int j = 0; j < n; j++)                       // reverse each column
            for (int a = 0, b = n - 1; a < b; a++, b--) { int t = m[a][j]; m[a][j] = m[b][j]; m[b][j] = t; }
        System.out.println(Arrays.deepToString(m)); // [[3, 6, 9], [2, 5, 8], [1, 4, 7]]
    }
}
```
O(n²) time, O(1) extra space.
</details>

**4. Fill an n x n matrix with 1..n*n in spiral order.**

<details><summary>Hint</summary>

You already have a loop that *visits* cells in spiral order (5e). What changes if, instead of printing each cell, you write the next number into it?
</details>
<details><summary>Solution</summary>

Exactly the spiral from 5e, with `System.out.print(m[..][..])` replaced by `m[..][..] = val++`. The four walls and the two `if` checks work unchanged. That's a nice example of separating *how you walk* from *what you do at each cell*.

```java
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int n = 3;
        int[][] m = new int[n][n];
        int top = 0, bottom = n - 1, left = 0, right = n - 1, val = 1;
        while (top <= bottom && left <= right) {
            for (int j = left; j <= right; j++) m[top][j] = val++;
            top++;
            for (int i = top; i <= bottom; i++) m[i][right] = val++;
            right--;
            if (top <= bottom) { for (int j = right; j >= left; j--) m[bottom][j] = val++; bottom--; }
            if (left <= right) { for (int i = bottom; i >= top; i--) m[i][left] = val++; left++; }
        }
        System.out.println(Arrays.deepToString(m)); // [[1, 2, 3], [8, 9, 4], [7, 6, 5]]
    }
}
```
O(n²): every cell is written once.
</details>

**5. Count negatives** in a matrix where rows and columns are sorted in **decreasing** order, in O(r + c).

<details><summary>Hint</summary>

Staircase again (5h). Stand at the top-right corner. If that cell is negative, what do you know about every cell *below* it in the same column?
</details>
<details><summary>Solution</summary>

Columns decrease going down, so if `m[i][j]` is negative, every cell below it in column `j` is negative too: that's `r - i` negatives counted in one step, and the column is done, so move left. If `m[i][j]` isn't negative, the cells to its left are even bigger, so this row has no more negatives to find from here: move down. Each step discards a row or a column.

```java
public class Main {
    public static void main(String[] args) {
        int[][] m = {{4, 3, 2, -1}, {3, 2, 1, -1}, {1, 1, -1, -2}, {-1, -1, -2, -3}};
        int r = m.length, c = m[0].length;
        int i = 0, j = c - 1, count = 0;
        // staircase from top-right: if m[i][j] < 0, the whole column below is negative too
        while (i < r && j >= 0) {
            if (m[i][j] < 0) { count += r - i; j--; }
            else i++;
        }
        System.out.println(count); // 8
    }
}
```
O(r + c).
</details>

## ✅ Checklist

- I can read an R x C matrix with Scanner and print it neatly.
- I can explain "array of arrays" with a diagram, and use it to explain `m.length`, `m[0].length`, jagged rows, `deepToString` and shallow `clone()`.
- I can compute row/column/diagonal sums, transpose, add and multiply matrices.
- I can write spiral traversal with four walls and explain the two `if` checks.
- I can rotate a square matrix 90° by transpose + reverse, and say why it works.
- I can do staircase search in O(r + c) and explain why the top-right corner is the right start.

## Where this leads

You can now handle any matrix question an exam throws at you, and you know the array-of-arrows picture behind it. Both 1D and 2D arrays share one limit, though: their size is fixed the moment you create them. Lesson 09 brings in `ArrayList`, Java's answer to `vector`, which grows as you add, and its 2D version has its own variant of the shared-row bug from drill D2.

Next: [09 · ArrayList & 2D ArrayList](09-arraylist.md)
