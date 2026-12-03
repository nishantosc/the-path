# 08 · 2D Arrays

**You'll be able to:** read and print matrices, traverse them by row, column, diagonal, boundary and spiral, and solve the standard matrix exam problems (transpose, multiply, rotate, staircase search).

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
```
rows = 2, cols = 3
1 2 3 
4 5 6 
```

Literal form: `int[][] m = {{1, 2, 3}, {4, 5, 6}};`. Defaults are the same as 1D: `0`, `0.0`, `false`, `null`.

## 2. What a 2D array really is

Java has no true "grid". `int[][]` is an **array of arrays**: `mat` points to an array of row references, and each row is its own `int[]`.

```
 mat ---> [ row0 | row1 ]
             |      |
             |      +---> [ 4 | 5 | 6 ]
             +----------> [ 1 | 2 | 3 ]

 mat.length     = 2   (number of rows)
 mat[0].length  = 3   (length of row 0 = columns)
 mat[1][2]      = 6   (row 1, column 2)
```

Consequences:
- `mat[i]` is a whole row (`int[]`), so `Arrays.toString(mat[i])` works.
- `Arrays.toString(mat)` prints row addresses. Use `Arrays.deepToString(mat)` for a quick debug print.
- `mat.clone()` copies only the row arrows (shallow). Copy each row to get a real copy.

## 3. Jagged arrays

Since rows are separate arrays, they can have different lengths.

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
```
1 
1 1 
1 2 1 
1 3 3 1 
```
With jagged arrays, always loop `j < mat[i].length`, not `mat[0].length`.

## 4. Row-wise vs column-wise traversal

Just swap which loop is outside.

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

## 5. Core problems

The snippets are methods: put them in `class Main`, call them from `main`, and print the result with the loop from section 1 or `Arrays.deepToString`.

### 5a. Transpose of a square matrix (in place)
Swap `m[i][j]` with `m[j][i]` for the **upper triangle only** (`j > i`); otherwise you swap twice and undo it.
```java
static void transpose(int[][] m) {
    int n = m.length;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {
            int t = m[i][j]; m[i][j] = m[j][i]; m[j][i] = t;
        }
}
```
For a non-square R x C matrix, make a new `int[C][R]` and set `t[j][i] = m[i][j]`.

### 5b. Addition and multiplication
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
`{{1,2},{3,4}} * {{5,6},{7,8}}` gives `{{19,22},{43,50}}`. Time O(r * k * c), i.e. O(n^3) for square.

### 5c. Diagonal sums (square n x n)
Primary diagonal: `i == j`. Secondary: `i + j == n - 1`.
```java
static void diagSums(int[][] m) {
    int n = m.length, p = 0, s = 0;
    for (int i = 0; i < n; i++) { p += m[i][i]; s += m[i][n - 1 - i]; }
    System.out.println(p + " " + s);
}
```
If asked for "sum of both diagonals" and `n` is odd, subtract the centre once: it's counted twice.

### 5d. Boundary traversal (clockwise)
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
The `if` checks stop a single row or column from being printed twice.

### 5e. Spiral order (the classic)

Keep four walls: `top`, `bottom`, `left`, `right`. Walk one side, then move that wall inward.

```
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
Why the two `if`s? After steps 1 and 2, the remaining area may be empty (single row or column). Without them, `{{1,2,3}}` would print `1 2 3 2 1`.

### 5f. All diagonals of a rectangular matrix

Cells on the same **anti-diagonal** share `i + j = d`, with `d` from `0` to `r + c - 2`. For each `d`, walk `i` from top to bottom and set `j = d - i`, skipping cells outside the matrix.

```
 d = i + j for the 4 x 3 example below:
        j=0 j=1 j=2
  i=0    0   1   2
  i=1    1   2   3
  i=2    2   3   4
  i=3    3   4   5      cells with the same d form one line of output
```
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
```
1 
2 4 
3 5 7 
6 8 10 
9 11 
12 
```
For the other direction (top-left to bottom-right), cells share `i - j`; use `j = i - d` with `d` from `-(c - 1)` to `r - 1`.

### 5g. Rotate a square matrix 90° clockwise (in place)

Clockwise = **transpose, then reverse each row**. (Anticlockwise = transpose, then reverse each column.)
```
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

### 5h. Search in a row- and column-sorted matrix (staircase)

Each row increases left to right, each column increases top to bottom. Start at the **top-right** corner:
- equal: found.
- current > target: everything below in this column is bigger, so move **left**.
- current < target: everything left in this row is smaller, so move **down**.

```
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
Each step removes a row or a column: **O(r + c)**, versus O(r * c) for checking everything. (Starting top-left doesn't work: both moves make the value bigger.)

## ⚠️ Exam & interview traps

- **Rows vs cols:** `mat.length` is rows, `mat[0].length` is columns. `new int[3][5]` has 3 rows of 5.
- **Transpose swapping twice:** looping `j` from `0` swaps every pair twice and changes nothing. Use `j = i + 1`.
- **Spiral without the `if` checks** repeats elements on single-row or single-column leftovers.
- **Multiplication dimensions:** `(r x k)(k x c)` only; and `p[i][j] +=` needs `p` to start at 0 (Java does this for you).
- **Printing:** `Arrays.toString(mat)` gives addresses; use `Arrays.deepToString(mat)` or loops.
- **Shallow copy:** `int[][] b = a.clone(); b[0][0] = 9;` changes `a[0][0]` too.

## 🔁 Same thing in C++

| Task | Java | C++ |
|---|---|---|
| Create r x c | `int[][] m = new int[r][c];` (zeroed) | `vector<vector<int>> m(r, vector<int>(c));` |
| Rows / cols | `m.length`, `m[0].length` | `m.size()`, `m[0].size()` |
| Jagged | `new int[r][]` then `m[i] = new int[len]` | `m[i].resize(len)` |
| Copy | per-row `clone()` (shallow otherwise) | `auto b = m;` is a deep copy |
| Pass to function | reference copy | use `vector<vector<int>>&` to avoid copying |
| Fixed size, fast | n/a | `int m[105][105];` global (zeroed) |

## 🏋️ Practice

**1. Is it symmetric?** A square matrix is symmetric if `m[i][j] == m[j][i]` for all i, j.
<details><summary>Solution</summary>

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
</details>

**2. Transpose of a non-square matrix** (returns a new C x R matrix).
<details><summary>Solution</summary>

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
</details>

**3. Rotate 90° anticlockwise** in place (square).
<details><summary>Solution</summary>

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
</details>

**4. Fill an n x n matrix with 1..n*n in spiral order.**
<details><summary>Solution</summary>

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
</details>

**5. Count negatives** in a matrix where rows and columns are sorted in **decreasing** order, in O(r + c).
<details><summary>Solution</summary>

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
</details>

## ✅ Checklist

- I can read an R x C matrix with Scanner and print it neatly.
- I can explain "array of arrays" with a diagram and handle jagged arrays.
- I can compute row/column/diagonal sums, transpose, add and multiply matrices.
- I can write spiral traversal with four pointers and explain the two `if` checks.
- I can rotate a square matrix 90° by transpose + reverse.
- I can do staircase search in O(r + c) and explain why it works.

Next: [09 · ArrayList & 2D ArrayList](09-arraylist.md)
