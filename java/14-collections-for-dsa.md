# 14 · Java Collections for DSA

**You'll be able to:** pick the right Java collection for any DSA problem the way you'd pick an STL container in C++, use `HashMap`, `TreeMap`, `PriorityQueue` and `ArrayDeque` fluently (including the Java answer to `lower_bound`), and dodge the boxing, ordering and modification traps that cost marks in exams and interviews.

You already know the STL. When a C++ problem says "count things", your hand types `unordered_map<int,int>` before your brain finishes reading. When it says "smallest so far", you write `priority_queue` with `greater<int>`. That reflex is worth a lot, and the goal of this lesson is to give you the same reflex in Java.

The good news: almost every STL container has a Java twin that does the same job at the same cost. The less good news: the twins have different names, different defaults (Java's heap is a *min*-heap!), no `[]` operator, and a layer of "boxed" objects underneath that creates traps C++ doesn't have. We'll go container by container. For each one you'll get a mental model, the C++ equivalent you already know, working code, the costs, and the traps. Lesson 09 covered `ArrayList` itself and lesson 10 showed the basics of `HashMap`; here we go much further, and we build the whole picture.

## 1. The map of the territory

Before any single container, it helps to see how Java organizes them, because the organization explains a lot of the syntax you'll see.

C++ has a flat list of containers: `vector`, `map`, `set`, `priority_queue`, and so on, unrelated to each other. Java instead has a small family of **interfaces** (descriptions of *what* a container can do) and several **classes** that implement them (descriptions of *how*). Here's the family tree for everything we'll use:

```
Collection<E>                       "a bunch of elements"
 ├── List<E>          ordered by position, duplicates allowed
 │     ├── ArrayList          (resizable array)
 │     └── LinkedList         (doubly linked list)
 ├── Set<E>           no duplicates
 │     ├── HashSet            (hash table, no order)
 │     ├── LinkedHashSet      (hash table + insertion order)
 │     └── TreeSet            (red-black tree, sorted)
 └── Queue<E>         take from the front
       ├── PriorityQueue      (binary heap, smallest first)
       └── Deque<E>   both ends
             ├── ArrayDeque   (circular array)
             └── LinkedList   (yes, again)

Map<K, V>            key -> value   (NOT a Collection)
       ├── HashMap            (hash table, no order)
       ├── LinkedHashMap      (hash table + insertion order)
       └── TreeMap            (red-black tree, sorted by key)
```

Why does this matter to you? Because of a line you'll see in almost every Java solution:

```java
List<Integer> list = new ArrayList<>();
Map<String, Integer> count = new HashMap<>();
Deque<Integer> stack = new ArrayDeque<>();
```

The left side names the **interface** (what you promise to use it for), the right side the **class** (the actual machinery). It reads as "I want a list; build me one backed by an array." The benefit is flexibility: if you later decide you want the keys sorted, you change `new HashMap<>()` to `new TreeMap<>()` and nothing else in the program changes. In exams, either style is accepted. One catch: if you declare `Map<Integer, Integer> m = new TreeMap<>();`, the variable only "knows" `Map` methods, so `m.floorKey(5)` won't compile. When you need the sorted-only methods, declare it as `TreeMap<Integer, Integer>` (or `NavigableMap`).

Here's how your STL knowledge maps over. This is the only table in the lesson; everything after it is explanation.

| C++ STL | Java | Cost of the main operations |
|---|---|---|
| `vector<int>` | `int[]` (fixed size) or `ArrayList<Integer>` | O(1) index, O(1) amortized append |
| `unordered_map<K,V>` / `unordered_set<T>` | `HashMap<K,V>` / `HashSet<T>` | O(1) average |
| `map<K,V>` / `set<T>` | `TreeMap<K,V>` / `TreeSet<T>` | O(log n) |
| `multiset<T>` | `TreeMap<T, Integer>` (value = count) | O(log n) |
| `priority_queue<int>` (max on top) | `PriorityQueue<Integer>` (**min** on top) | O(log n) push/pop, O(1) peek |
| `stack<int>` / `queue<int>` / `deque<int>` | `ArrayDeque<Integer>` for all three | O(1) at both ends |
| `pair<int,int>` | `int[]{a, b}` or `long` packing or a small class | |
| `sort`, `reverse`, `lower_bound` | `Arrays.sort`, `Collections.reverse`, `TreeSet.ceiling` / `Arrays.binarySearch` | |

### Guide: choosing a collection in five questions

When you read a problem, ask these in order. The first "yes" usually decides it.

1. **Do I need the elements sorted, or "the nearest value ≥ x"?** → `TreeMap` / `TreeSet`.
2. **Do I only need "the smallest (or largest) right now", over and over?** → `PriorityQueue`.
3. **Am I adding and removing only at the ends (stack, queue, BFS, sliding window)?** → `ArrayDeque`.
4. **Do I need "have I seen this?" or "how many of this?"** → `HashSet` / `HashMap` (or a plain `int[]` if keys are small integers).
5. **Otherwise, a sequence I index into** → `int[]` if the size is known, else `ArrayList`.

Keep that list in mind; every section below is one of those answers in detail.

> **In one sentence:** almost every STL container has a Java twin with the same cost; what changes is the name, the defaults (min-heap!), the missing `[]`, and the boxed objects underneath.

## 2. ArrayList vs LinkedList

You met `ArrayList` in lesson 09: an array plus a size, which grows by copying into a bigger array when full. It's C++'s `vector`. `LinkedList` is C++'s `std::list`: every element sits in its own little node object with pointers to the previous and next nodes.

On paper, `LinkedList` looks attractive. Inserting at the front is O(1) instead of O(n)! So why does nearly every Java programmer use `ArrayList` for everything list-shaped? Let's think about what each one costs.

```
ArrayList:   [ 7 | 3 | 9 | 4 | _ | _ ]        one block of memory
             get(2): jump straight to slot 2  -> O(1)

LinkedList:  (7) <-> (3) <-> (9) <-> (4)      four separate objects
             get(2): start at (7), walk 2 steps -> O(n)
```

`get(i)` is the killer. A loop like `for (int i = 0; i < list.size(); i++) sum += list.get(i);` is O(n) on an `ArrayList` and **O(n²)** on a `LinkedList`, because each `get(i)` walks from an end. Even when the big-O is equal, the array wins in practice: its elements sit next to each other in memory, which the CPU cache loves, while linked nodes are scattered around the heap.

And the famous O(1) insertion? It's only O(1) if you're *already standing* at the spot (with an iterator). Finding the middle costs O(n) first. For the cases where you truly need fast insertion at the front, `ArrayDeque` (section 7) does it better.

So the rule of thumb is: **use `ArrayList` for lists, `ArrayDeque` for stacks and queues, and forget `LinkedList` exists** unless an exam question asks you to implement or analyse one. Interviewers sometimes ask "when would you use a LinkedList?", and the honest answer ("almost never in Java; ArrayDeque or ArrayList beat it") is a good answer if you can explain the cache and `get(i)` reasons.

## 3. HashMap and HashSet: the workhorses

### The mental model

A `HashMap` is a row of buckets. To store a key, Java computes the key's `hashCode()`, turns it into a bucket number, and drops the (key, value) pair there. To find a key, it computes the same bucket and looks only there. As long as keys spread out evenly, each bucket holds about one entry, so put, get and remove are **O(1) on average**. It's `unordered_map` with a different name, and like `unordered_map` it keeps **no useful order**: iterating a `HashMap` gives keys in an order you must not rely on.

The biggest difference from C++ is that there's no `[]`. In C++, `cnt[x]++` creates a missing key with value 0 and increments it. In Java, `map.get(x)` on a missing key returns `null`, and `null` can't be incremented. Every C++ idiom therefore turns into a named method. Let's learn the ones that matter.

### Counting: three ways to say `cnt[x]++`

```java
Map<Integer, Integer> cnt = new HashMap<>();
for (int x : arr) {
    cnt.put(x, cnt.getOrDefault(x, 0) + 1);      // way 1: read with a default, write back
}
for (int x : arr) {
    cnt.merge(x, 1, Integer::sum);               // way 2: "merge 1 into whatever's there"
}
```

`getOrDefault(k, d)` returns the value or `d` if the key is missing. It's the safe replacement for `get` whenever you're about to do arithmetic. `merge(k, 1, Integer::sum)` reads as: "if `k` is missing, store 1; otherwise store `Integer.sum(old, 1)`." Both are O(1) average. Use whichever you can write without thinking; `getOrDefault` is easier to read in an exam, `merge` is shorter.

Why not `cnt.put(x, cnt.get(x) + 1)`? Because the first time `x` appears, `cnt.get(x)` is `null`, and `null + 1` forces Java to unbox `null` into an `int`. That throws a `NullPointerException`. It's the single most common Java DSA crash.

> **Watch out:** `map.get(k)` on a missing key returns `null`, and doing arithmetic on it (or storing it in an `int`) throws `NullPointerException`. Use `getOrDefault(k, 0)` or `merge(k, 1, Integer::sum)`.

### `putIfAbsent` and `computeIfAbsent`: building lists inside a map

Graph problems often give edges as pairs with arbitrary labels, and you want an adjacency list: node → list of neighbours. In C++, `adj[u].push_back(v)` creates the empty vector on first use. Java's version is `computeIfAbsent`:

```java
Map<Integer, List<Integer>> adj = new HashMap<>();
int[][] edges = {{1, 2}, {1, 3}, {2, 3}};
for (int[] e : edges) {
    adj.computeIfAbsent(e[0], k -> new ArrayList<>()).add(e[1]);
    adj.computeIfAbsent(e[1], k -> new ArrayList<>()).add(e[0]);   // undirected
}
System.out.println(adj.get(1));     // [2, 3]
```

Read it as: "give me the list for `e[0]`; if there isn't one, create it with this lambda, store it, and give me that." It always returns the list that's in the map, so `.add` lands in the right place. The lambda parameter `k` is the key; we don't need it, but the syntax requires a name.

You may be tempted to write `adj.putIfAbsent(u, new ArrayList<>()).add(v);`. It looks equivalent, and it crashes on the first edge. `putIfAbsent` returns the **previous** value, which for a new key is `null`. So the very first `.add` is called on `null`. Use `putIfAbsent` only for plain values ("store 0 if missing"), and `computeIfAbsent` whenever you'll keep working with what's stored.

When nodes are numbered `0..n-1`, which is the usual case in uni exams, skip the map entirely and use a list of lists, which is faster and simpler:

```java
List<List<Integer>> g = new ArrayList<>();
for (int i = 0; i < n; i++) g.add(new ArrayList<>());   // one NEW list per node
g.get(u).add(v);
```

### Iterating: `entrySet`, `keySet`, `values`

```java
for (Map.Entry<Integer, Integer> e : cnt.entrySet()) {
    System.out.println(e.getKey() + " appears " + e.getValue() + " times");
}
for (int key : cnt.keySet()) { /* keys only */ }
for (int c : cnt.values()) { /* values only */ }
```

`entrySet()` is the equivalent of `for (auto& [k, v] : m)`. You can also loop over `keySet()` and call `get(key)` inside, but that does a second lookup per key for no reason; `entrySet()` hands you both at once. (`var e : cnt.entrySet()` also works from Java 10 on, if your exam allows it.)

### HashSet: a map without values

`HashSet<T>` is `unordered_set`. The methods you'll use are `add`, `contains`, `remove`, `size`. One detail is worth knowing: `add` returns `true` if the element was new and `false` if it was already there. That turns "find the first duplicate" into one line:

```java
Set<Integer> seen = new HashSet<>();
for (int x : arr) {
    if (!seen.add(x)) { System.out.println("first repeat: " + x); break; }
}
```

### Worked example: Two Sum, the C++ way and the Java way

Given `nums` and `target`, return indices `i != j` with `nums[i] + nums[j] == target`. The brute force checks every pair, O(n²). The better idea: walk left to right, and for each `x` ask "have I already seen `target - x`, and where?". A map from value to index answers that in O(1).

```cpp
unordered_map<int, int> pos;
for (int i = 0; i < n; i++) {
    if (pos.count(target - nums[i])) return {pos[target - nums[i]], i};
    pos[nums[i]] = i;
}
```

```java
Map<Integer, Integer> pos = new HashMap<>();
for (int i = 0; i < nums.length; i++) {
    Integer j = pos.get(target - nums[i]);       // Integer, not int: may be null
    if (j != null) return new int[]{j, i};
    pos.put(nums[i], i);
}
return new int[]{-1, -1};
```

Notice the `Integer j`. Declaring it as `int j` would crash whenever the complement is missing, because of the null unboxing we just discussed. Storing into an `Integer` and checking `!= null` does one lookup instead of the two that `containsKey` + `get` would cost. O(n) time, O(n) space.

### Keys that look equal but aren't

A `HashMap` decides "same key" with `equals` and `hashCode`. `String`, `Integer`, `Long` and `List` define these by *content*, so they're safe keys. Arrays don't: an `int[]` uses its identity, so two different arrays holding `{1, 2}` are different keys. `map.put(new int[]{1, 2}, 5); map.get(new int[]{1, 2})` gives `null`. When you need a pair as a key (a grid cell, say), encode it: `r * cols + c` as an `int`, `(long) a * BIG + b` as a `long`, `a + "," + b` as a `String` (slowest), or `List.of(a, b)`.

## 4. LinkedHashMap: a HashMap that remembers order

Sometimes you need hashing speed *and* a predictable order. "Return the first character that appears exactly once" is a classic: you count with a map, then want to walk the characters in the order they first appeared. A `HashMap` scrambles that order. A `LinkedHashMap` is a `HashMap` with a doubly linked list threaded through its entries, so iteration follows **insertion order**, at the same O(1) average cost. Its sibling `LinkedHashSet` does the same for sets. C++ has no direct equivalent; you'd keep a `vector` of keys next to an `unordered_map`.

```java
Map<Character, Integer> cnt = new LinkedHashMap<>();
for (char c : "swiss".toCharArray()) cnt.merge(c, 1, Integer::sum);
System.out.println(cnt);                       // {s=3, w=1, i=1}
for (Map.Entry<Character, Integer> e : cnt.entrySet()) {
    if (e.getValue() == 1) { System.out.println(e.getKey()); break; }    // w
}
```

Updating an existing key's value doesn't move it: `s` stays first even though it was counted again later.

### LRU cache in a dozen lines

Here's where `LinkedHashMap` shines in interviews. "Design an LRU (least recently used) cache" with O(1) `get` and `put` is one of the most asked design questions. The textbook answer builds a hash map plus a hand-written doubly linked list. Java has that structure built in, with two extra features:

- The constructor `new LinkedHashMap<>(initialCapacity, loadFactor, true)` switches it to **access order**: every `get` or `put` of a key moves that key to the end. So the front of the list is always the least recently used entry.
- A method `removeEldestEntry` is called after every insertion. If you override it to return `true`, the map deletes its eldest (front) entry.

```java
import java.util.*;

class LRUCache {
    private final int cap;
    private final LinkedHashMap<Integer, Integer> map;

    LRUCache(int capacity) {
        cap = capacity;
        map = new LinkedHashMap<Integer, Integer>(16, 0.75f, true) {   // true = access order
            @Override
            protected boolean removeEldestEntry(Map.Entry<Integer, Integer> eldest) {
                return size() > cap;          // too big after an insert? drop the LRU entry
            }
        };
    }

    int get(int key) {
        Integer v = map.get(key);             // a hit also moves key to "most recent"
        return v == null ? -1 : v;
    }

    void put(int key, int value) {
        map.put(key, value);                  // insert or update, then maybe evict
    }
}
```

Let's trace it with capacity 2, because a trace is the only way to trust code like this:

```
call         order inside (LRU ... MRU)   returns
put(1,1)     1
put(2,2)     1 2
get(1)       2 1                          1     (1 moved to the end)
put(3,3)     2 1 3 -> size 3 > 2, evict 2
             1 3
get(2)       1 3                          -1    (2 was evicted)
```

In an interview, it's fine to show this version and then say "if you want, I can also write the hash map plus doubly linked list version." Some interviewers want the manual one; offering both shows you understand what's inside.

## 5. TreeMap and TreeSet: Java's answer to `lower_bound`

### The mental model

`TreeMap` and `TreeSet` are C++'s `map` and `set`: a balanced binary search tree (a red-black tree) that keeps keys **sorted**, with O(log n) insert, lookup and remove. Iterating gives keys in increasing order. That part you know.

What's different is how you ask "where would x go?". In C++ you use iterators: `s.lower_bound(x)` gives a position, `prev(...)` steps back, and you compare with `s.end()`. Java has no iterators of that kind. Instead, a `TreeSet` answers four questions directly and hands you the **value** (or `null` if there's none):

```
set = {10, 20, 30, 40}            x = 25        x = 20

floor(x)    largest  <= x            20            20
lower(x)    largest  <  x            20            10
ceiling(x)  smallest >= x            30            20
higher(x)   smallest >  x            30            30
```

A way to remember them: **floor** and **ceiling** include `x` itself (like the floor and ceiling of a number: floor(3) is 3), while **lower** and **higher** are strict. In C++ terms:

- `ceiling(x)` is `*s.lower_bound(x)`
- `higher(x)` is `*s.upper_bound(x)`
- `floor(x)` is `*prev(s.upper_bound(x))`
- `lower(x)` is `*prev(s.lower_bound(x))`

with `null` playing the role of "fell off the end". A `TreeMap` has the same four for keys: `floorKey`, `ceilingKey`, `lowerKey`, `higherKey`, plus `floorEntry` and friends when you also want the value.

```java
TreeSet<Integer> s = new TreeSet<>(List.of(40, 10, 30, 20));
System.out.println(s);                    // [10, 20, 30, 40]
System.out.println(s.floor(25) + " " + s.ceiling(25));    // 20 30
System.out.println(s.lower(20) + " " + s.higher(20));     // 10 30
System.out.println(s.floor(5));           // null
System.out.println(s.first() + " " + s.last());           // 10 40
System.out.println(s.headSet(30) + " " + s.tailSet(30));  // [10, 20] [30, 40]
```

### Ends, polling and ranges

- `first()` / `last()` (set) and `firstKey()` / `lastKey()` (map) return the smallest and largest. On an **empty** collection they throw `NoSuchElementException`.
- `pollFirst()` / `pollLast()` (set) and `pollFirstEntry()` / `pollLastEntry()` (map) **remove and return** the smallest or largest, or `null` if empty. A `TreeSet` with `pollFirst` works as a priority queue that also supports removing any element in O(log n), which a `PriorityQueue` can't do.
- `headSet(x)` / `headMap(x)` is everything **strictly less** than `x`; `tailSet(x)` / `tailMap(x)` is everything **≥ x**; `subSet(a, b)` / `subMap(a, b)` is `[a, b)`. These are **views**, not copies: they're O(log n) to create, and they reflect the original. `headMap(x).size()` looks handy for "how many keys are below x", but `size()` on a view walks the elements, so it's O(answer), not O(log n).
- `descendingSet()` / `descendingMap()` give a reversed view, handy for iterating from largest to smallest.

### No multiset? Count with a TreeMap

Java has no `multiset`. The standard replacement is a `TreeMap<Integer, Integer>` from value to how many copies you have:

```java
TreeMap<Integer, Integer> ms = new TreeMap<>();

static void add(TreeMap<Integer, Integer> ms, int x) {
    ms.merge(x, 1, Integer::sum);
}
static void removeOne(TreeMap<Integer, Integer> ms, int x) {
    int c = ms.get(x);                      // caller guarantees x is present
    if (c == 1) ms.remove(x);               // last copy: delete the key entirely
    else ms.put(x, c - 1);
}
```

Now `ms.firstKey()` is the minimum, `ms.lastKey()` the maximum, and `ms.ceilingKey(x)` the smallest value ≥ x, all O(log n), with duplicates handled. Removing the key when its count hits zero is essential: otherwise `firstKey()` would keep returning a value you no longer have. This is how you write "sliding window minimum and maximum together" or "match each request to the smallest free item ≥ its size" in Java.

### Traps specific to trees

**Unboxing `null`.** `int f = s.floor(x);` crashes when nothing is ≤ x. Store into `Integer` and check `!= null` first, exactly like `HashMap.get`.

**The comparator defines equality.** A `TreeSet` decides duplicates with `compare(a, b) == 0`, not with `equals`. If you write `new TreeSet<int[]>((a, b) -> Integer.compare(a[0], b[0]))` and add `{5, 1}` and `{5, 2}`, the second one is silently dropped because the comparator calls them equal. Break ties on every field you care about: `.thenComparingInt(a -> a[1])` (section 6 shows how).

## 6. PriorityQueue: the heap, upside down

### The mental model

`PriorityQueue` is a binary heap in an array, exactly the structure from i11: peek at the top in O(1), insert and remove the top in O(log n). There's one difference you must burn into memory:

> **Remember:** C++ `priority_queue<int>` keeps the **largest** on top. Java `PriorityQueue<Integer>` keeps the **smallest** on top.

The methods are `offer(x)` (or `add(x)`) to insert, `peek()` to look at the top, `poll()` to remove and return the top. Unlike C++'s `pop()`, `poll()` returns the element, and on an empty queue `peek()` and `poll()` return `null` instead of crashing (their siblings `element()` and `remove()` throw).

```java
PriorityQueue<Integer> minPq = new PriorityQueue<>();
PriorityQueue<Integer> maxPq = new PriorityQueue<>(Collections.reverseOrder());
for (int x : new int[]{5, 1, 8, 3}) { minPq.offer(x); maxPq.offer(x); }
System.out.println(minPq.poll() + " " + minPq.poll());   // 1 3
System.out.println(maxPq.poll() + " " + maxPq.poll());   // 8 5
```

For a max-heap, pass a comparator that flips the order: `Collections.reverseOrder()` or `Comparator.reverseOrder()` (same thing). You'll also see `(a, b) -> b - a`, which has a hidden bug we'll get to in a moment.

### Custom orders: heaps of pairs

C++ lets you push `pair<int,int>` and compares by `.first`. Java has no `pair`, so the usual trick is an `int[]` (or `long[]`) with a comparator saying which slot to compare:

```java
// smallest distance first: entries are {dist, node}
PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));

// the same, written with a key extractor
PriorityQueue<int[]> pq2 = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));

// by a[0], ties broken by a[1]
PriorityQueue<int[]> pq3 = new PriorityQueue<>(
    Comparator.comparingInt((int[] a) -> a[0]).thenComparingInt(a -> a[1]));
```

Look closely at the third one: `(int[] a) -> a[0]` names the type. Why? When you chain `.thenComparingInt(...)` onto `comparingInt(...)`, Java has to type the first lambda before it knows what the chain will be assigned to, and on its own it can't guess that `a` is an `int[]`. Without the type you get a confusing compile error about `Object`. The rule of thumb: **in a chain, give the first lambda an explicit type.**

### The `(a, b) -> a - b` trap

A comparator must return negative, zero or positive. `a - b` seems to do exactly that, and for small numbers it does. But subtraction can overflow. Take `a = 2_000_000_000` and `b = -2_000_000_000`. Since `a > b`, the answer should be positive. The true difference is 4·10⁹, which doesn't fit in an `int`, so it wraps around to `-294967296`, a negative number. The comparator now claims `a < b`, the heap's ordering breaks, and you get wrong answers with no error anywhere.

`Integer.compare(a, b)` never overflows, and `Comparator.comparingInt` uses it internally. Make `Integer.compare` (or `Long.compare`) your default and you'll never meet this bug.

> **Interview angle:** writing `Integer.compare(a, b)` instead of `a - b`, and saying in one sentence that subtraction can overflow, is a small but clear signal that you know the language well.

### What a PriorityQueue can't do

- **It isn't sorted inside.** `System.out.println(pq)` and `for (int x : pq)` show the internal heap array, not sorted order. After offering 3, 1, 2 the print shows `[1, 3, 2]`. Only repeated `poll()` gives sorted order.
- **No fast removal of an arbitrary element.** `pq.remove(x)` exists, but it searches the array: O(n). For Dijkstra, the standard trick is lazy deletion: push a new `{dist, node}` whenever a distance improves, and when you poll an entry whose `dist` is bigger than the best known distance for that node, skip it. If you truly need "remove anything in O(log n)", use a `TreeSet` or the `TreeMap` multiset.

### Top-K in Java

The i11 trick carries over directly: to find the Kth largest, keep a **min-heap of size K**, and in Java that's the default heap, so there's nothing to flip.

```java
static int kthLargest(int[] nums, int k) {
    PriorityQueue<Integer> pq = new PriorityQueue<>();    // min-heap: weakest of the best on top
    for (int x : nums) {
        pq.offer(x);
        if (pq.size() > k) pq.poll();                    // evict the smallest
    }
    return pq.peek();
}
// kthLargest(new int[]{3, 2, 1, 5, 6, 4}, 2) returns 5
```

O(n log k) time, O(k) space.

## 7. ArrayDeque: your stack, your queue, your deque

### The mental model

`ArrayDeque` is a circular array: a block of memory with a "head" and a "tail" index that wrap around. Adding or removing at either end moves one index, so it's **O(1) at both ends** (amortized, since the array occasionally doubles). It replaces C++'s `stack`, `queue` and `deque` all at once. What it doesn't do is index: there's no `get(i)`.

The one confusing part is the method names, because `ArrayDeque` speaks three dialects. Here's the whole story in one picture:

```
              FRONT (first)                         BACK (last)
                  |                                     |
   push(x)  ----> [  a  ,  b  ,  c  ,  d  ] <----  offer(x)  / offerLast(x)
   pop()    <---- poll()       peek()        pollLast() ---->  peekLast()
   offerFirst / pollFirst / peekFirst                           
```

- **As a stack** use `push`, `pop`, `peek`. They all work at the **front**.
- **As a queue** use `offer` (adds at the **back**), `poll` (removes from the **front**), `peek` (looks at the front).
- **As a deque** use the explicit names: `offerFirst`, `offerLast`, `pollFirst`, `pollLast`, `peekFirst`, `peekLast`.

```java
Deque<Integer> stack = new ArrayDeque<>();
stack.push(1); stack.push(2); stack.push(3);
System.out.println(stack.pop() + " " + stack.peek());    // 3 2

Deque<Integer> queue = new ArrayDeque<>();
queue.offer(1); queue.offer(2); queue.offer(3);
System.out.println(queue.poll() + " " + queue.peek());   // 1 2
```

On an empty deque, `peek`/`poll` return `null` while `pop` throws `NoSuchElementException`. In BFS you normally loop `while (!queue.isEmpty())`, so either is fine.

The trap to avoid: **don't mix the stack and queue dialects on one deque.** `push` adds at the front and `offer` adds at the back, so a deque you `push` into and `poll` from behaves like a stack, while one you `offer` into and `pop` from behaves like a queue. If you need both ends on purpose (a sliding-window deque, 0-1 BFS), use the `First`/`Last` names so the code says exactly which end.

### Why not `Stack` or `LinkedList`?

Java has a class literally called `Stack`, and old textbooks use it. It's a leftover from Java 1.0: it extends `Vector`, so every method is synchronized (paying for thread safety you don't need), and because it's secretly a list, printing or iterating it goes from **bottom to top**, the opposite of an `ArrayDeque` used as a stack. Java's own documentation recommends `Deque` instead. If your exam's syllabus uses `Stack`, writing it is fine and its `push`/`pop`/`peek` behave as you'd expect; for everything else, prefer `ArrayDeque`.

`LinkedList` also implements `Deque`, and you'll see `Queue<Integer> q = new LinkedList<>();` in many tutorials. It works, but it allocates a node object per element, so it's slower and uses more memory. One more difference: `ArrayDeque` refuses `null` (it throws), since it uses `null` internally to mean "empty slot"; that's rarely a problem in DSA.

### Worked example: sliding window maximum

This classic uses both ends, so it's a good test of the deque dialect. For each window of size `k`, report the maximum. The idea (from the monotonic-queue pattern): keep indices in the deque whose values are **decreasing** from front to back. A new element kicks out every smaller element at the back, since those can never be a maximum again while the new one is in the window. The front is then always the window's maximum, and it leaves when it slides out of the window.

```java
static int[] maxSlidingWindow(int[] a, int k) {
    int[] res = new int[a.length - k + 1];
    Deque<Integer> dq = new ArrayDeque<>();                  // indices; values decreasing
    for (int i = 0; i < a.length; i++) {
        if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();    // out of window
        while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast(); // can't win anymore
        dq.offerLast(i);
        if (i >= k - 1) res[i - k + 1] = a[dq.peekFirst()];
    }
    return res;
}
// a = {1, 3, -1, -3, 5, 3, 6, 7}, k = 3  ->  [3, 3, 5, 5, 6, 7]
```

Each index enters and leaves the deque at most once, so the whole thing is O(n). The C++ version is identical with `deque<int>`, `front()`, `back()`, `pop_front()`, `pop_back()`, `push_back()`.

## 8. Comparable vs Comparator

Sorting objects and ordering trees and heaps all need an answer to "which of these two comes first?". Java has two places to put that answer, and knowing which is which saves a lot of confusion.

**`Comparable`** is the object's *own*, natural order, written inside the class. It's like defining `operator<` for a C++ struct. `Integer`, `String` and `Long` are all `Comparable`, which is why `Collections.sort(list)` and `new TreeSet<String>()` work with no extra arguments.

```java
class Student implements Comparable<Student> {
    String name; int grade;
    Student(String name, int grade) { this.name = name; this.grade = grade; }

    @Override
    public int compareTo(Student other) {
        return Integer.compare(this.grade, other.grade);     // natural order: by grade, ascending
    }
}
```

**`Comparator`** is an order written *outside* the class and passed in, like a comparison lambda you pass to C++'s `sort`. Use it when you want a different order than the natural one, or when the class isn't yours (`int[]`, for example, has no natural order at all).

```java
List<Student> list = new ArrayList<>();
list.add(new Student("Ana", 90)); list.add(new Student("Bo", 85)); list.add(new Student("Cy", 90));

Collections.sort(list);                                  // uses compareTo: Bo, Ana, Cy
list.sort(Comparator.comparingInt((Student s) -> s.grade).reversed()
                    .thenComparing(s -> s.name));        // grade desc, then name asc
for (Student s : list) System.out.print(s.name + " ");   // Ana Cy Bo
```

Two details in that chain. `.reversed()` reverses **everything before it** in the chain, so put it right after the part you want descending and before the tie-breakers. And `Collections.sort` (like every object sort in Java) is **stable**: elements that compare equal keep their original order. In the first sort, Ana and Cy both have 90, and Ana stays before Cy because she came first.

Here's how they line up:

- `Collections.sort(list)`, `new TreeSet<>()`, `new PriorityQueue<>()` use **Comparable** (natural order).
- `list.sort(cmp)`, `Collections.sort(list, cmp)`, `Arrays.sort(objArray, cmp)`, `new TreeSet<>(cmp)`, `new PriorityQueue<>(cmp)` use the **Comparator** you pass.

If you put objects that aren't `Comparable` into a `TreeSet` or `PriorityQueue` without a comparator, it compiles and then throws `ClassCastException` at run time on insert. A good habit: whenever the element type is your own class or an array, pass a comparator.

## 9. The utility belt: `Collections` and `Arrays`

Two classes full of static helpers do the jobs of `<algorithm>`. `Arrays` works on arrays, `Collections` on lists and other collections.

```java
int[] a = {5, 2, 9, 1};
Arrays.sort(a);                                  // [1, 2, 5, 9]
System.out.println(Arrays.toString(a));          // printing an array needs this
System.out.println(Arrays.binarySearch(a, 5));   // 2
System.out.println(Arrays.binarySearch(a, 4));   // -3

int[] dp = new int[5];
Arrays.fill(dp, -1);                             // [-1, -1, -1, -1, -1]

List<Integer> list = new ArrayList<>(List.of(3, 1, 2));
Collections.sort(list);                          // [1, 2, 3]
Collections.reverse(list);                       // [3, 2, 1]
System.out.println(Collections.max(list) + " " + Collections.min(list));   // 3 1
Collections.swap(list, 0, 2);                    // [1, 2, 3]
```

**`binarySearch`'s strange negative answer.** When the key is present, you get its index (if it appears several times, *some* matching index, not necessarily the first). When it's absent, you get `-(insertionPoint) - 1`, where the insertion point is where the key would go, which is exactly C++'s `lower_bound` position. For 4 in `[1, 2, 5, 9]` the insertion point is 2, so the result is `-3`. Recover it with `-(result) - 1`. The `- 1` exists so that "absent, would go at index 0" (-1) can't be confused with "found at index 0" (0). The array must already be sorted, or the result means nothing. For the first occurrence among duplicates, or for "first element > x", write your own binary search; it's a five-line loop you already know.

**`Arrays.fill` on 2D arrays.** `Arrays.fill(dp, -1)` on an `int[][]` doesn't fill the cells. It tries to store `-1` in place of each *row*, which fails at run time with an `ArrayStoreException`. Fill row by row: `for (int[] row : dp) Arrays.fill(row, -1);`.

**`Arrays.asList` and `List.of`: lists you can't grow.** Both make a list from values in one line, and both come with strings attached:

- `Arrays.asList(3, 1, 2)` is a **fixed-size** view of an array. `set` and `Collections.sort` work, but `add` and `remove` throw `UnsupportedOperationException`. And `Arrays.asList(intArray)` with an `int[]` doesn't give a `List<Integer>` at all: it gives a list with **one** element, the array itself (lesson 09).
- `List.of(3, 1, 2)` (Java 9+) is fully **immutable**: `add`, `remove`, `set` and sorting all throw `UnsupportedOperationException`, and it refuses `null` elements.

The fix for both is the same: copy into a real list, `new ArrayList<>(List.of(3, 1, 2))`, as in the code above. That pattern is worth typing on autopilot.

## 10. Boxing: the price of putting `int`s in collections

Collections only hold objects, so every `int` you add gets wrapped in an `Integer` object (autoboxing), and unwrapped when you take it out (unboxing). Lesson 09 introduced this; here's what it means for DSA.

### `==` on boxed values

`==` between two `Integer` objects compares **references** (are these the same object?), not values. Java caches `Integer` objects for −128 to 127, so small values happen to share objects and `==` appears to work. Beyond 127, each boxing can produce a new object, and `==` returns `false` for equal values.

```java
Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println(a == b);          // true   (same cached object)
System.out.println(c == d);          // false  (two different objects)
System.out.println(c.equals(d));     // true
```

This bites in real code like `if (map.get(x) == map.get(y))` or `if (stack.peek() == list.get(i))`, which pass every small test and fail on the big hidden ones. Compare with `.equals`, or unbox first: `int p = map.get(x); int q = map.get(y); if (p == q)`. Comparing an `Integer` with an `int` (`map.get(x) == 5`) is safe, because Java unboxes when one side is primitive.

### `Long` keys and `int` lookups

A cousin of the same trap: `Map<Long, Integer> m` with `m.put(5L, 1)`, then `m.get(5)`. The `5` is boxed to an `Integer`, and an `Integer` is never `equals` to a `Long`, even with the same value. The lookup returns `null`. When keys are `Long`, look them up with `long` values: `m.get(5L)` or `m.get((long) x)`.

### What boxing costs

An `int` in an `int[]` takes 4 bytes. An `Integer` in an `ArrayList<Integer>` is a separate object of roughly 16 bytes plus a reference to it, scattered around memory, and every box and unbox is extra work. A `HashMap` entry costs more again. For 10⁶ elements this is the difference between a few megabytes and tens of megabytes, and it's often a 2–5× slowdown. Practical rules:

- If the size is known, use `int[]` / `long[]`, not `ArrayList<Integer>`.
- If keys are small non-negative integers (values up to 10⁶, letters `'a'..'z'`), a counting array `int[] cnt = new int[26]` beats a `HashMap` by a lot.
- Keep running totals in primitive `int`/`long` variables, not in `Integer`.

### Removing by index vs by value

`List` has two `remove` methods: `remove(int index)` and `remove(Object value)`. With `List<Integer>`, `list.remove(3)` picks the `int` version and removes **index 3**. To remove the value 3, make the argument an object: `list.remove(Integer.valueOf(3))`. Sets and maps have no index version, so `set.remove(3)` removes the value 3 as you'd expect.

### Removing while iterating: `ConcurrentModificationException`

A for-each loop runs on a hidden `Iterator`. If you change the collection's structure (add or remove) *through the collection* while that iterator is walking, the iterator notices on its next step and throws `ConcurrentModificationException`. This applies to lists, sets and maps alike.

```java
for (int x : list) if (x % 2 == 0) list.remove(Integer.valueOf(x));   // usually throws
```

The fix is to remove **through the iterator itself**, which knows how to stay consistent:

```java
Iterator<Integer> it = list.iterator();
while (it.hasNext()) {
    if (it.next() % 2 == 0) it.remove();      // removes the element next() just returned
}
```

Or, shorter, let the collection do it: `list.removeIf(x -> x % 2 == 0);`. For maps: `map.entrySet().removeIf(e -> e.getValue() == 0);` removes every key whose count is zero. In C++ the same mistake is undefined behaviour with an invalidated iterator; Java at least tells you.

## 11. Fast input for contests

Lesson 10 showed `BufferedReader` + `StringTokenizer` for reading a known number of values per line. For contests, it's handy to wrap them into a reader that doesn't care how the numbers are split across lines, so you can read like `cin >> x`:

```java
import java.io.*;
import java.util.*;

public class Main {
    static BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
    static StringTokenizer st;

    static String next() throws IOException {
        while (st == null || !st.hasMoreTokens()) st = new StringTokenizer(br.readLine());
        return st.nextToken();
    }
    static int nextInt() throws IOException { return Integer.parseInt(next()); }
    static long nextLong() throws IOException { return Long.parseLong(next()); }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long sum = 0;
        for (int i = 0; i < n; i++) sum += nextLong();
        PrintWriter out = new PrintWriter(new BufferedWriter(new OutputStreamWriter(System.out)));
        out.println(sum);
        out.flush();                           // without this, nothing is printed
    }
}
```

The `while` loop in `next()` is the clever part: whenever the current line runs out of tokens, it reads the next line, so blank lines and line breaks in odd places don't matter. If the input ends, `readLine()` returns `null` and the tokenizer throws, so only call `next()` as many times as the input promises.

When do you need this? `Scanner` is fine for uni exams and small inputs. Switch to this reader when the input has around 10⁵ numbers or more, which is most Codeforces problems and some timed labs. For output, collect lines in a `PrintWriter` (or one `StringBuilder`) and flush once.

## 12. Guide: translating a C++ STL solution to Java collections

You'll often know a C++ solution (from the Path's i-lessons, an editorial, or your own) and need it in Java. Lesson 13 gave a general method for whole programs; this guide zooms in on the containers, which is where most translation bugs live. Work through it in order.

1. **List every container in the C++ code.** Write them down with their purpose: "`unordered_map<int,int> cnt` counts values", "`priority_queue<pair<int,int>, vector<...>, greater<...>>` gives the smallest distance".
2. **Pick the Java twin for each** using the table in section 1. Fixed-size `vector`s become arrays; `map`/`set` become `TreeMap`/`TreeSet`; `multiset` becomes a `TreeMap` of counts; `stack`/`queue`/`deque` all become `ArrayDeque`.
3. **Flip every heap's direction.** A plain `priority_queue<T>` (max on top) becomes `new PriorityQueue<>(Collections.reverseOrder())`. A `greater<>` heap (min on top) becomes a plain `new PriorityQueue<>()`. This is the step people forget most.
4. **Replace `pair` and `tuple`.** Use `int[]` / `long[]` with a comparator on the right slot (`Comparator.comparingInt(p -> p[0])`), or pack two small ints into one `long`. If the C++ relied on pairs comparing by first then second, add `.thenComparingInt(p -> p[1])`.
5. **Translate every `[]` on a map.** `m[k]++` → `m.merge(k, 1, Integer::sum)`. Reading `m[k]` → `m.getOrDefault(k, 0)`. `adj[u].push_back(v)` on a map → `adj.computeIfAbsent(u, x -> new ArrayList<>()).add(v)`. `m.count(k)` → `m.containsKey(k)`.
6. **Translate every iterator.** `s.lower_bound(x)` → `s.ceiling(x)`; `upper_bound` → `higher`; `prev(lower_bound)` → `lower`; `prev(upper_bound)` → `floor`; `*s.begin()` → `s.first()`; `*s.rbegin()` → `s.last()`. Every comparison with `end()` becomes a `null` check, so the receiving variable is `Integer`, not `int`.
7. **Check every `==` between values taken out of collections.** Make it `.equals`, or unbox into `int` locals first.
8. **Check erasure inside loops.** If the C++ erases while iterating (`it = s.erase(it)`), use `Iterator.remove()` or `removeIf` in Java.
9. **Test on the sample, then on one large-value case** (values above 127 for the `==` trap, values near 10⁹ for overflow in comparators and sums).

### Worked translation: Top K Frequent Elements

You know this one from i11: count frequencies, then keep a min-heap of size k ordered by frequency. Here's the C++:

```cpp
vector<int> topKFrequent(vector<int>& nums, int k) {
    unordered_map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;  // {freq, value}
    for (auto [v, f] : cnt) {
        pq.push({f, v});
        if ((int)pq.size() > k) pq.pop();
    }
    vector<int> res;
    while (!pq.empty()) { res.push_back(pq.top().second); pq.pop(); }
    reverse(res.begin(), res.end());
    return res;
}
```

Now walk the guide. Step 1–2: `cnt` is a counting `unordered_map` → `HashMap<Integer, Integer>`; `pq` is a heap of pairs; `res` is a growing vector, but we know its final size is k, so an `int[]`. Step 3: the C++ heap is a `greater` (min) heap, so the Java heap stays a plain min-heap, no flipping. Step 4: the pair `{freq, value}` becomes `int[]{freq, value}`, compared by slot 0. Step 5: `cnt[x]++` becomes `merge`. Step 6: the structured-binding loop becomes `entrySet()`. Step 7: no `==` on boxed values here.

```java
public int[] topKFrequent(int[] nums, int k) {
    Map<Integer, Integer> cnt = new HashMap<>();
    for (int x : nums) cnt.merge(x, 1, Integer::sum);

    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
    for (Map.Entry<Integer, Integer> e : cnt.entrySet()) {
        pq.offer(new int[]{e.getValue(), e.getKey()});      // {freq, value}
        if (pq.size() > k) pq.poll();                       // evict the least frequent
    }

    int[] res = new int[k];
    for (int i = k - 1; i >= 0; i--) res[i] = pq.poll()[1];   // fill from the back: most frequent first
    return res;
}
// nums = {1, 1, 1, 2, 2, 3}, k = 2  ->  [1, 2]
```

Filling `res` from the back replaces C++'s `reverse`: the min-heap hands out the least frequent first, so it goes in the last slot. Complexity is the same as in C++: O(n log k).

## 13. Common traps (and how to dodge them)

- **Expecting a max-heap.** You port `priority_queue<int>` as `new PriorityQueue<>()` and every answer comes out "smallest" instead of "largest". Java's default is a min-heap; pass `Collections.reverseOrder()` when you want the largest on top.
- **`int x = map.get(k)` on a missing key.** `get` returns `null`, unboxing it throws `NullPointerException`. The same goes for `TreeSet.floor`, `ceiling`, `higher`, `lower`, and `PriorityQueue.peek` on an empty heap. Use `getOrDefault`, or receive into `Integer` and check for `null`.
- **`==` on two `Integer`s.** Works up to 127 because of caching, then silently returns `false`. Use `.equals` or unbox into `int` first.
- **`(a, b) -> a - b` comparators.** Overflow flips the sign for values far apart, and the sort or heap goes wrong without any error. Write `Integer.compare(a, b)` or `Comparator.comparingInt`.
- **`putIfAbsent(k, new ArrayList<>()).add(v)`.** Returns the *old* value, `null` the first time, so `.add` crashes. Use `computeIfAbsent`.
- **Mixing `push` and `offer` on one `ArrayDeque`.** They add at opposite ends. Pick the stack dialect or the queue dialect, or use the explicit `First`/`Last` names.
- **Modifying a collection inside its own for-each.** Throws `ConcurrentModificationException` (or skips elements). Use `Iterator.remove()` or `removeIf`.
- **`Arrays.asList` / `List.of` and then `add`.** Both throw `UnsupportedOperationException`. Wrap in `new ArrayList<>(...)`.
- **A `TreeSet` with a comparator that ignores some fields.** Elements that compare as 0 are treated as duplicates and dropped. Break ties on every field.

## 14. Exam and interview questions

Try each one before opening the answer. The predict-the-output questions use only behaviour covered above, and each answer explains the *why*.

**Q1 (predict the output).**

```java
TreeSet<Integer> s = new TreeSet<>(List.of(5, 15, 25, 35));
System.out.println(s.ceiling(15) + " " + s.higher(15));
System.out.println(s.floor(30) + " " + s.lower(5));
System.out.println(s.headSet(25) + " " + s.pollLast() + " " + s);
```

<details><summary>Answer</summary>

```
15 25
25 null
[5, 15] 35 [5, 15, 25]
```

`ceiling(15)` includes 15 itself; `higher(15)` is strictly greater, so 25. `floor(30)` is the largest ≤ 30, which is 25. `lower(5)` asks for something strictly less than the smallest element, so `null`, and string concatenation prints `null` without crashing (it would crash only if you stored it in an `int`). `headSet(25)` is strictly less than 25. Java evaluates the `+` operands left to right, so the head set is printed before `pollLast()` removes 35, and the final `s` no longer contains 35.
</details>

**Q2 (predict the output).**

```java
Deque<Integer> d = new ArrayDeque<>();
d.push(1); d.push(2); d.offer(3); d.offerFirst(4);
System.out.println(d);
System.out.println(d.pop() + " " + d.poll() + " " + d.pollLast());
System.out.println(d);
```

<details><summary>Answer</summary>

```
[4, 2, 1, 3]
4 2 3
[1]
```

`push(1)` → `[1]`. `push(2)` adds at the front → `[2, 1]`. `offer(3)` adds at the **back** → `[2, 1, 3]`. `offerFirst(4)` → `[4, 2, 1, 3]`. An `ArrayDeque` prints from front to back. `pop()` and `poll()` both remove from the front (4, then 2), and `pollLast()` removes 3 from the back, leaving `[1]`. The lesson: `push` and `offer` work at different ends.
</details>

**Q3 (predict the output).**

```java
Map<Long, Integer> m = new HashMap<>();
m.put(7L, 1);
int x = 7;
System.out.println(m.get(x) + " " + m.get((long) x) + " " + m.containsKey(7L));
Integer p = 1000, q = 1000;
System.out.println((p == q) + " " + p.equals(q) + " " + (p == 1000));
```

<details><summary>Answer</summary>

```
null 1 true
false true true
```

`m.get(x)` boxes the `int` 7 into an `Integer`, and an `Integer` never equals a `Long`, so the lookup misses and returns `null`. Casting to `long` first boxes into a `Long`, which matches. In the second line, `p == q` compares two different `Integer` objects (1000 is outside the −128..127 cache), so it's `false`; `equals` compares values; and `p == 1000` compares an `Integer` with an `int`, which unboxes `p`, so it's a value comparison and `true`.
</details>

**Q4 (predict the output, or the crash).**

```java
List<Integer> a = Arrays.asList(3, 1, 2);
Collections.sort(a);
System.out.println(a);
a.set(0, 9);
System.out.println(a);
a.add(4);
System.out.println(a);
```

<details><summary>Answer</summary>

```
[1, 2, 3]
[9, 2, 3]
```

and then an `UnsupportedOperationException` on `a.add(4)`, so the last line never prints. `Arrays.asList` gives a fixed-size list backed by an array: sorting and `set` only rearrange or overwrite existing slots, which is allowed, but `add` would need to change the size. Fix: `List<Integer> a = new ArrayList<>(Arrays.asList(3, 1, 2));`. (With `List.of(3, 1, 2)` instead, even the `sort` would throw, because `List.of` is fully immutable.)
</details>

**Q5 (find the bug).** This max-heap passes the samples but fails on hidden tests whose values range over the whole `int` range. Why, and what's the fix?

```java
PriorityQueue<Integer> pq = new PriorityQueue<>((a, b) -> b - a);
```

<details><summary>Answer</summary>

`b - a` overflows when `a` and `b` are far apart. With `b = 2_000_000_000` and `a = -2_000_000_000`, the true difference 4·10⁹ wraps to a negative `int`, so the comparator says the opposite of the truth and the heap's order breaks. Since the comparator is the only thing a heap trusts, the wrong element ends up on top and nothing throws an error. Fix: `new PriorityQueue<>((a, b) -> Integer.compare(b, a))`, or `new PriorityQueue<>(Collections.reverseOrder())`.
</details>

**Q6 (write the code).** Given a `List<Integer>` and a value `x`, remove **every** occurrence of `x` in one pass, without `removeIf`, and without risking `ConcurrentModificationException`. Then explain why `list.remove(x)` alone is wrong twice over.

<details><summary>Answer</summary>

Removing through the iterator keeps it consistent with the list:

```java
static void removeAll(List<Integer> list, int x) {
    Iterator<Integer> it = list.iterator();
    while (it.hasNext()) {
        if (it.next() == x) it.remove();     // Integer == int: unboxes, so a value comparison
    }
}
```

`list.remove(x)` with an `int x` calls `remove(int index)`, so it removes the element **at position x** (or throws if x is out of range), not the value x. And even `list.remove(Integer.valueOf(x))` removes only the **first** occurrence. Calling it in a loop until it returns `false` works but costs O(n) per call, O(n²) total. (Strictly speaking, `it.remove()` on an `ArrayList` also shifts elements, so this loop is O(n²) in the worst case on an `ArrayList`; `list.removeIf(v -> v == x)` is the true O(n) one, because it compacts the array in one pass. In an exam, either answer with that remark is excellent.)
</details>

**Q7 (write the code).** Count the distinct elements in every window of size `k`. For `a = {1, 2, 1, 3, 4, 2, 3}` and `k = 4`, the answer is `[3, 4, 4, 3]`. Aim for O(n).

<details><summary>Answer</summary>

Recomputing each window from scratch costs O(n·k). Instead, keep a count map of the current window: when an element enters, add 1; when one leaves, subtract 1, and **remove the key when its count hits 0**. Then the map's `size()` is the number of distinct values. Without the removal, a value that left the window would still be counted.

```java
static List<Integer> distinctInWindows(int[] a, int k) {
    Map<Integer, Integer> cnt = new HashMap<>();
    List<Integer> res = new ArrayList<>();
    for (int i = 0; i < a.length; i++) {
        cnt.merge(a[i], 1, Integer::sum);                  // a[i] enters
        if (i >= k) {
            int out = a[i - k];                            // a[i-k] leaves
            if (cnt.get(out) == 1) cnt.remove(out);
            else cnt.put(out, cnt.get(out) - 1);
        }
        if (i >= k - 1) res.add(cnt.size());
    }
    return res;
}
```

`cnt.get(out) == 1` compares an `Integer` with an `int`, so it unboxes and is safe. Note `cnt.remove(out)` on a `Map` removes the key (maps have no index version). Windows: `{1,2,1,3}` → 3, `{2,1,3,4}` → 4, `{1,3,4,2}` → 4, `{3,4,2,3}` → 3. O(n) average time, O(k) space.
</details>

**Q8 (interview design).** Implement `MyCalendar` with `boolean book(int start, int end)`: book the half-open interval `[start, end)` if it doesn't overlap any existing booking, and return whether it was booked. Example: `book(10, 20)` → true, `book(15, 25)` → false, `book(20, 30)` → true. Aim for O(log n) per call.

<details><summary>Answer</summary>

Checking every existing booking is O(n) per call. But only two bookings can possibly clash with a new one: the one that starts at or just before `start`, and the one that starts at or just after it. Everything further away is blocked by those two, since existing bookings don't overlap each other. A `TreeMap` from start to end finds both neighbours in O(log n): `floorEntry(start)` and `ceilingKey(start)`.

```java
class MyCalendar {
    private final TreeMap<Integer, Integer> cal = new TreeMap<>();   // start -> end

    public boolean book(int start, int end) {
        Map.Entry<Integer, Integer> prev = cal.floorEntry(start);   // starts at or before
        Integer next = cal.ceilingKey(start);                       // starts at or after
        if (prev != null && prev.getValue() > start) return false;  // prev runs into us
        if (next != null && next < end) return false;               // we run into next
        cal.put(start, end);
        return true;
    }
}
```

Trace the example. `book(10, 20)`: empty map, booked. `book(15, 25)`: `floorEntry(15)` is `10 → 20`, and 20 > 15, so it overlaps: false. `book(20, 30)`: `floorEntry(20)` is `10 → 20`, and 20 > 20 is false, so no clash on the left; `ceilingKey(20)` is `null`; booked. This is exactly the C++ `map::lower_bound` solution, with `null` checks replacing comparisons to `end()`.
</details>

## 15. Checklist

Before you call yourself fluent, check that you can do each of these without looking:

- I can draw the interface family (List / Set / Queue / Deque / Map) and name the class I'd use for each STL container.
- I can count with `getOrDefault` or `merge`, build an adjacency map with `computeIfAbsent`, and iterate with `entrySet`.
- I can explain when `LinkedHashMap` helps and write an LRU cache with `removeEldestEntry`.
- I can answer "nearest value ≥ x / > x / ≤ x / < x" with `ceiling`, `higher`, `floor`, `lower`, and handle the `null`.
- I can make a min-heap, a max-heap and a heap of `int[]` with `comparingInt(...).thenComparingInt(...)`, and I never write `a - b` in a comparator.
- I can use `ArrayDeque` as a stack, a queue and a deque without mixing up the ends.
- I can explain `Comparable` vs `Comparator` and how `.reversed()` affects a chain.
- I know the traps: `Integer ==` above 127, `remove(int)` vs `remove(Object)`, `ConcurrentModificationException`, `Arrays.asList` / `List.of` immutability, `Long` keys looked up with `int`.
- I can translate a C++ STL solution to Java using the nine-step guide.

## Where this leads

With this lesson you have the full Java toolbox. The best way to make it stick is to go back to the interview lessons you've done in C++ (hashing, heaps, stacks and queues, intervals) and re-solve a few of them in Java, the same way lesson 13 did for the syllabus. Within a week, `computeIfAbsent` and `Integer.compare` will come out of your fingers as automatically as `m[k]++` and `greater<int>` do now.

This is the last Java lesson. When your exam gets close, move on to **e01 · Uni DSA exam revision sprint (Java)**: a week-long plan that walks back through the whole syllabus with the Java template for each topic, exam-style questions and the traps that cost the most marks.
