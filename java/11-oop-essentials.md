# 11 · OOP Essentials

**You'll be able to:** write small classes with constructors, encapsulation, inheritance and polymorphism, and answer the standard OOP interview questions.

So far every Java program you've written has been one `Main` class with a `main` method and maybe a few `static` helpers. That's enough for algorithms, and it's how you'll solve most exam problems. But almost every uni Java exam also has an OOP question ("write a class `BankAccount` with…", "what does this inheritance code print?"), and almost every internship interview asks at least one of "what's polymorphism?" or "abstract class vs interface?". This lesson gives you the vocabulary and, more importantly, the *picture in your head* that makes those questions easy.

The good news: OOP in Java is a small set of ideas that all grow out of one question, "how do I bundle some data with the code that works on it?". Let's build it up from there.

## 1. Class vs object

Imagine you're writing a program about students. Each student has a name and some marks. Without classes, you'd keep two parallel arrays, `String[] names` and `int[] marks`, and remember that `names[3]` goes with `marks[3]`. It works, but it's fragile: sort one array and forget the other, and every student now has someone else's marks.

A **class** fixes this by letting you invent a new type that keeps the pieces together. Think of it as a blueprint, or a form with blank fields. It says *what data* each student has (the **fields**) and *what a student can do* (the **methods**). An **object** is one filled-in copy of that form: a concrete student with their own values.

```
class Student (blueprint)        objects (instances)
+---------------+                +---------------+   +---------------+
| name          |    new --->    | name = "Ana"  |   | name = "Raj"  |
| marks         |                | marks = 91    |   | marks = 78    |
| printInfo()   |                +---------------+   +---------------+
+---------------+
```

One blueprint, as many objects as you like, each with its own values. Here's the code:

```java
class Student {
    String name;        // fields: every object has its own copy
    int marks;

    void printInfo() {  // method: uses THIS object's fields
        System.out.println(name + " scored " + marks);
    }
}

public class Main {
    public static void main(String[] args) {
        Student s1 = new Student();
        s1.name = "Ana"; s1.marks = 91;
        Student s2 = new Student();
        s2.name = "Raj"; s2.marks = 78;
        s1.printInfo();    // Ana scored 91
        s2.printInfo();    // Raj scored 78
    }
}
```

Notice that `printInfo` doesn't take the name as a parameter. When you call `s1.printInfo()`, the method runs "inside" `s1`, so `name` means `s1`'s name. Call it on `s2` and the same code prints Raj. That's the whole trick of methods: the object you call them on is an invisible extra input.

Two practical rules that trip people up on exams:

- **A file can hold only one `public` class, and its name must match the file name.** That's why `Main` is `public` (it lives in `Main.java`) and the helper classes in this lesson have no `public` in front. Put them above `Main` in the same file.
- **Fields get default values, local variables don't.** A field you never set is `0` for numbers, `false` for `boolean`, and `null` for objects such as `String`. A local variable inside a method has no default: reading it before assigning is a compile error. Java is generous with fields because an object is created all at once and its memory is zeroed; local variables are expected to be set by you.

## 2. Constructors and `this`

Setting `s1.name = ...; s1.marks = ...;` line by line is tedious, and worse, it's easy to forget one, leaving a half-built student with `name == null`. What we want is a way to say "you can't create a student *without* giving me a name and marks". That's a **constructor**: a special method that runs automatically when you write `new`.

A constructor has the same name as the class and **no return type** (not even `void`). If you accidentally write `void Student(...)`, Java treats it as an ordinary method that happens to share the class name, and your "constructor" never runs. Sneaky.

```java
class Student {
    String name;
    int marks;

    Student() { this("Unknown", 0); }  // no-arg: delegates to the other constructor

    Student(String name, int marks) {  // parameterized constructor
        this.name = name;              // field = parameter
        this.marks = marks;
    }
}

public class Main {
    public static void main(String[] args) {
        Student a = new Student("Ana", 91);
        Student b = new Student();
        System.out.println(a.name + " " + a.marks);   // Ana 91
        System.out.println(b.name + " " + b.marks);   // Unknown 0
    }
}
```

Look at the line `this.name = name;`. The parameter is called `name`, and so is the field. Inside the constructor, the plain word `name` means the *parameter* (the closest declaration wins, the same "shadowing" rule as in C++). So how do you reach the field? Through **`this`**, which means "the object currently being built" (or, in a normal method, "the object this method was called on"). `this.name` is the field; `name` is the parameter.

What happens if you forget `this` and write `name = name;`? It compiles without a word of complaint. It assigns the parameter to itself, which does nothing, and the field stays `null`. You'll stare at the output `null 0` wondering where Ana went. This is the single most common OOP bug on exams.

> **Watch out:** `name = name;` compiles silently and does nothing. Whenever a parameter shares a field's name, write `this.`.

`this(...)` (with parentheses) is a different use of the same keyword: it calls *another constructor of the same class*. The no-arg constructor above says "a student with no details is the same as `Student("Unknown", 0)`", so the real setup code lives in one place.

There's one more rule, and it explains a classic exam question. **If you write no constructor at all, Java quietly gives you a free no-argument one** that does nothing. That's why `new Student()` worked in section 1. **But the moment you write any constructor yourself, the free one disappears.** Java's reasoning: if you wrote `Student(String name, int marks)`, you're telling it a student needs those values, so it shouldn't invent a way around that. If you still want `new Student()` to work, write the no-arg constructor yourself, as above.

## 3. References: what a variable really holds

This section is the one that makes the rest of Java make sense, so take it slowly.

When you write `int x = 5;`, the variable `x` holds the number 5 directly. But when you write `Student a = new Student("Ana", 91);`, the variable `a` does **not** hold the student. `new` builds the object somewhere in memory (on the **heap**), and `a` holds a **reference** to it: think of it as an arrow, or a note with the object's address on it.

Why does that matter? Watch what assignment does:

```
Student a = new Student("Ana", 91);
Student b = a;                  // copies the ARROW, not the object

 a ---+
      +--->  [ name="Ana", marks=91 ]
 b ---+
```

`b = a` copied the note, not the house. There's still only one student, with two arrows pointing at it. So a change made through `b` is visible through `a`:

```java
// (Student class from section 2)
Student a = new Student("Ana", 91);
Student b = a;
b.marks = 50;                        // changes the one shared object
System.out.println(a.marks);         // 50
Student c = new Student("Ana", 50);
System.out.println(a == b);          // true:  same object
System.out.println(a == c);          // false: different objects, same values
```

The last two lines show what `==` means on objects: "do these two arrows point at the *same* object?". `a` and `c` hold identical values, but they're two separate objects built by two separate `new`s, so `a == c` is `false`. This is exactly why you compare strings with `.equals` and not `==` (lesson 6): `String` is a class, and `.equals` is the method that compares contents.

What happens to an object when no arrow points at it anymore? Java's **garbage collector** notices and frees the memory for you. There's no `delete` in Java, and you never free anything by hand.

### Is Java pass-by-reference, then?

This is a favourite interview trick question, and the honest answer is **no: Java is always pass-by-value**. The twist is *what* gets copied. For a primitive, the number is copied. For an object, the **reference** (the arrow) is copied. So a method gets its own arrow pointing at *your* object: it can change the object's fields, but it can't make your variable point somewhere else.

```java
static void raise(Student s) { s.marks += 5; }               // follows the arrow: changes the real object
static void replace(Student s) { s = new Student("Zed", 0); } // repoints the LOCAL arrow only

// in main:
Student a = new Student("Ana", 91);
raise(a);
replace(a);
System.out.println(a.name + " " + a.marks);   // Ana 96
```

`raise` worked because it followed the copied arrow to the shared object. `replace` pointed its *own copy* of the arrow at a new student, which `main` never sees. If you can explain this example out loud, you understand Java references.

> **Remember:** a Java object variable holds an arrow, not the object. `=` copies the arrow, `==` compares arrows, and methods receive a copy of the arrow.

## 4. `static` vs instance members

So far every field has belonged to an object: each student has *their own* name. But some data belongs to the class as a whole. Suppose you want to count how many students have been created. Where would that counter live? Not in each student (then each would have its own count, all equal to 1). It needs to be **one shared variable** for the whole class. That's what `static` means.

- An **instance** field or method belongs to each object: `s1.name`, `s1.printInfo()`.
- A **`static`** field or method belongs to the **class** itself, with exactly one copy shared by everyone: `Student.count`, `Student.getCount()`.

```java
class Student {
    static int count = 0;    // one copy for the whole class
    String name;             // one copy per object

    Student(String name) { this.name = name; count++; }   // every new student bumps the shared counter
    static int getCount() { return count; }
}

public class Main {
    public static void main(String[] args) {
        new Student("Ana"); new Student("Raj"); new Student("Li");
        System.out.println(Student.getCount());   // 3
    }
}
```

Now the puzzle that confuses every beginner: why can't `main` call an instance method like `printInfo();` directly? Ask yourself *whose* info it would print. A static method runs without any particular object, so it has no `this`. An instance method needs a `this` to know whose fields to use. Calling it from `static main` with no object is like asking "print the name" without saying whose name. The fix is to supply an object: `s.printInfo();`. (This is also why, back in lesson 5, every helper you called from `main` had to be `static`.)

The reverse direction is fine: an instance method may freely use static fields, because there's always exactly one of them to use.

## 5. Access modifiers, encapsulation, `toString`

Right now anyone can write `s.marks = -500;` and Java will happily store it. In a tiny program that's fine, but imagine a large codebase where a hundred places touch `marks`. If one of them sets a nonsense value, good luck finding which. Encapsulation is the cure: make the field impossible to touch from outside, and force every change through one method that checks it.

Java controls visibility with **access modifiers**:

- `private`: visible only inside the same class.
- `public`: visible everywhere.
- (No keyword, called "default" or package-private: visible within the same package. `protected`: same package plus subclasses. For exam programs in one file, these two behave almost like `public`; just know the definitions.)

**Encapsulation** means keeping fields `private` and allowing access only through methods. A **getter** reads a field; a **setter** changes it and can **validate** first. Now there's exactly one door into `marks`, and it has a guard.

```java
class Student {
    private String name;
    private int marks;

    public Student(String name, int marks) { this.name = name; setMarks(marks); }  // reuse the guard

    public String getName() { return name; }        // getter
    public int getMarks() { return marks; }

    public void setMarks(int marks) {               // setter with validation
        if (marks < 0 || marks > 100) {
            System.out.println("Invalid marks: " + marks);
            return;                                 // reject: field unchanged
        }
        this.marks = marks;
    }

    @Override
    public String toString() { return "Student{" + name + ", " + marks + "}"; }  // used by println
}

public class Main {
    public static void main(String[] args) {
        Student s = new Student("Ana", 91);
        s.setMarks(150);                 // rejected
        // s.marks = 150;                // compile error: marks is private
        System.out.println(s.getName() + " " + s.getMarks());
        System.out.println(s);           // calls toString()
    }
}
```

Output:
```
Invalid marks: 150
Ana 91
Student{Ana, 91}
```

Notice the constructor calls `setMarks(marks)` instead of assigning directly. That way even `new Student("Ana", 150)` goes through the guard. One rule, enforced in one place.

The last method, **`toString()`**, deserves a word. When you `println` an object or glue it to a string with `+`, Java calls that object's `toString()` to get text. Every class inherits a default version, which prints the class name and a hash code, something like `Student@1b6d3586`: technically an answer, practically useless. Writing your own `toString()` (with `@Override`, explained in the next section) makes your objects print nicely, which is also a lifesaver for debugging.

## 6. Inheritance, overriding, polymorphism

Suppose your program has dogs and cats. Both have a name, both can speak, but they speak differently. You could write two unrelated classes and copy the shared parts into both, but copy-paste code drifts apart over time. Inheritance lets you write the shared part once.

A subclass **inherits** the fields and methods of its parent with `extends`. Use it only for an **"is-a"** relationship: a Dog *is an* Animal, so `Dog extends Animal` makes sense. A Car is *not* an Engine; a car *has* an engine, so give `Car` a field of type `Engine` instead (that's called **composition**, and "is-a vs has-a" is itself a common interview question). A Java class has exactly **one** parent; you can't extend two classes.

Three tools come with inheritance:

- **`super(...)`** calls the parent's constructor. A Dog is an Animal first, so the Animal part must be built before the Dog part, and that's why `super(...)` must be the **first line** of the subclass constructor. (That's the rule on every Java version up to 24, so assume it for the exam; Java 25 relaxed it slightly.) If you don't write `super(...)`, Java inserts `super()` for you, which fails to compile if the parent has no no-arg constructor. Separately, `super.speak()` calls the parent's version of a method.
- **Overriding**: the subclass redefines a parent method with the **same signature** (same name, same parameter types). Put **`@Override`** above it. It's optional, but it asks the compiler to check that you really are overriding something. Without it, a typo like `speek()` silently creates a brand-new method and the parent's version keeps running.
- **Polymorphism** (Greek for "many forms"): a variable of the parent type can hold a child object, and when you call a method, the version that runs is chosen by the **actual object**, at runtime.

```java
class Animal {
    protected String name;
    Animal(String name) { this.name = name; }
    void speak() { System.out.println(name + " makes a sound"); }
}

class Dog extends Animal {
    Dog(String name) { super(name); }               // build the Animal part first
    @Override void speak() { System.out.println(name + " says Woof"); }
    void fetch() { System.out.println(name + " fetches"); }
}
class Cat extends Animal {
    Cat(String name) { super(name); }
    @Override void speak() { System.out.println(name + " says Meow"); }
}

public class Main {
    public static void main(String[] args) {
        Dog d = new Dog("Rex");
        d.fetch();                      // Dog's own method

        Animal a = new Dog("Bo");       // variable type Animal, object Dog
        a.speak();                      // Dog's version runs
        // a.fetch();                   // compile error: Animal has no fetch()

        Animal[] zoo = { new Cat("Tom"), new Animal("Generic"), a };
        for (Animal x : zoo) x.speak(); // one loop, different behaviour
    }
}
```

Output:
```
Rex fetches
Bo says Woof
Tom says Meow
Generic makes a sound
Bo says Woof
```

The two lines around `a` are the heart of polymorphism, and they look contradictory at first. `a.speak()` runs **Dog's** version, but `a.fetch()` **doesn't compile**, even though the object really is a Dog. How can both be true?

Here's the mental model. There are two different questions, answered at two different times:

1. **At compile time, the compiler asks: "is this call allowed?"** It only knows the variable's declared type, `Animal`. Animals have `speak()` but not `fetch()`, so `a.fetch()` is rejected. The compiler doesn't trust that `a` will always hold a Dog; you could reassign it to a Cat a line later.
2. **At runtime, the JVM asks: "which version runs?"** Now it looks at the real object on the heap, sees a Dog, and runs Dog's `speak()`.

The variable's type decides *what you may call*; the object's type decides *what actually happens*.

> **In one sentence:** the declared type is checked at compile time to decide what you may call; the real object is checked at runtime to decide which version runs. The zoo loop shows why this is worth having: one line, `x.speak()`, does the right thing for every kind of animal, including kinds you'll add next year. You never write `if (x is a Dog) ... else if (x is a Cat) ...`.

One more detail worth knowing for "what does this print?" questions: constructors run **parent first**. `new Dog("Bo")` enters Dog's constructor, whose first act is `super(name)`, which runs Animal's constructor to completion; only then does the rest of Dog's constructor run. If both constructors printed a line, Animal's line would appear first.

**Overriding vs overloading** is a favourite interview question because the names are so similar:

- **Overriding**: *same* signature, in a *subclass*. Chosen at **runtime** by the actual object (that's polymorphism).
- **Overloading**: same *name*, *different parameters*, usually in the same class, like `add(int, int)` and `add(double, double)`. Chosen at **compile time** by looking at the argument types.

A memory hook: over*riding* rides over (replaces) the parent's version; over*loading* loads more versions of one name side by side.

## 7. Abstract classes vs interfaces

Look back at `Animal`. Does `new Animal("Generic")` make sense? Arguably not: there's no such thing as a generic animal in the real world, and "makes a sound" was a placeholder. Sometimes a parent class exists only to be extended, and some of its methods have no sensible default body. Java has two tools for this.

An **abstract class** is a class you're not allowed to instantiate. It can have everything a normal class has (fields, constructors, ordinary methods with code), plus **abstract methods**: declarations with no body, which every concrete subclass *must* implement. It says "all shapes have an area, and I can't compute it, but each kind of shape can".

An **interface** goes one step further: it's a pure *contract*, "anything that implements me promises to have these methods", with no fields (other than constants) and no constructors. A class can **implement many interfaces** while extending only one class. (Since Java 8, an interface may also contain `default` methods with a body; the classic exam answer still treats it as a pure contract.)

```java
abstract class Shape {
    abstract double area();                    // no body: subclasses must fill it in
    void describe() { System.out.println("Area = " + area()); }   // shared code
}

class Square extends Shape {
    private double side;
    Square(double side) { this.side = side; }
    @Override double area() { return side * side; }
}

interface Payable {
    double amountDue();                        // automatically public and abstract
}

class Invoice implements Payable {
    private double total;
    Invoice(double total) { this.total = total; }
    @Override public double amountDue() { return total; }   // must be public
}

public class Main {
    public static void main(String[] args) {
        Shape s = new Square(3);               // new Shape() would not compile
        s.describe();                          // Area = 9.0
        Payable p = new Invoice(250.5);
        System.out.println(p.amountDue());     // 250.5
    }
}
```

Look at `describe()`: it's written once, in `Shape`, and it calls `area()`, which `Shape` doesn't even implement. At runtime the call goes to `Square`'s `area()`. That's polymorphism again, and it's why abstract classes are handy: shared code in the parent, specific details in the children.

Also notice `amountDue()` in `Invoice` is marked `public`. Interface methods are automatically public, and when you implement one you can't make it *less* visible. Forgetting `public` there is a compile error, and a very common one.

So when do you pick which? Ask whether the classes are *the same kind of thing* or merely *share an ability*:

| | abstract class | interface |
|---|---|---|
| keyword | `extends` (only one) | `implements` (many) |
| fields | any | only constants (`static final`) |
| constructors | yes | no |
| use when | related classes share code | unrelated classes share an ability |

Squares and circles are both shapes and share code: abstract class. An invoice, a salary and a tax bill have nothing in common except that they can be paid: interface.

## 8. The four pillars (interview answers)

Interviewers love "what are the four pillars of OOP?". You've now seen all four in action, so here they are with one sentence of meaning and one example each. Say them in your own words; a recited definition sounds worse than a real example.

- **Encapsulation**: keep an object's data private and let the outside world change it only through methods that can check the change. *Example:* `private int marks` with a `setMarks` that rejects 150.
- **Abstraction**: expose *what* an object does and hide *how* it does it, so users depend on a simple contract. *Example:* code that takes a `Payable` only knows `amountDue()`, not how an invoice computes it.
- **Inheritance**: a class reuses and extends another's fields and methods, modelling an "is-a" relationship. *Example:* `Dog extends Animal` gets `name` for free.
- **Polymorphism**: one call, many behaviours, chosen by the actual object. *Runtime:* overriding (`Animal a = new Dog(); a.speak();` barks). *Compile time:* overloading (`add(int, int)` vs `add(double, double)`).

> **Interview angle:** give one concrete example per pillar from code you've written (the `BankAccount` guard, the `Payable` contract, `Dog extends Animal`, the zoo loop). Examples beat definitions every time.

If an interviewer follows up with "why does any of this matter?", the honest answer is *change*: encapsulation localizes bugs, abstraction and polymorphism let you add a new kind of thing without editing the code that uses it.

## 9. Full mini example: BankAccount

Exam OOP questions usually look like this: a class with private state, a constructor, a few methods with validation, a static counter and a `toString`. Read this one slowly and check you can explain every line.

```java
class BankAccount {
    private static int accountsOpened = 0;   // shared by all accounts
    private final String owner;              // final: set once in the constructor, never changed
    private double balance;

    public BankAccount(String owner, double initial) {
        this.owner = owner;
        this.balance = Math.max(0, initial); // no negative opening balance
        accountsOpened++;
    }

    public boolean deposit(double amt) {
        if (amt <= 0) return false;          // validation
        balance += amt;
        return true;
    }
    public boolean withdraw(double amt) {
        if (amt <= 0 || amt > balance) return false;
        balance -= amt;
        return true;
    }
    public double getBalance() { return balance; }
    public static int getAccountsOpened() { return accountsOpened; }

    @Override
    public String toString() { return owner + ": " + balance; }
}

public class Main {
    public static void main(String[] args) {
        BankAccount a = new BankAccount("Ana", 100);
        BankAccount b = new BankAccount("Raj", 50);
        a.deposit(40);
        System.out.println(a.withdraw(500));   // false: not enough money
        System.out.println(b.withdraw(20));    // true
        System.out.println(a + " | " + b);     // Ana: 140.0 | Raj: 30.0
        System.out.println(BankAccount.getAccountsOpened());   // 2
    }
}
```

Let's trace it. Ana opens with 100, Raj with 50, and the shared counter reaches 2. Ana deposits 40 (now 140). Ana tries to withdraw 500: the guard `amt > balance` fires, `false` is returned, and her balance is untouched. Raj withdraws 20 (now 30) and gets `true`. Printing `a + " | " + b` calls each object's `toString()`; balances are `double`, so they print as `140.0` and `30.0`.

A few design choices worth noticing, because exam markers look for them:

- **Methods return `boolean` instead of printing errors.** The caller decides what to do about a failed withdrawal. That keeps the class reusable.
- **`owner` is `final`.** Once an account is opened, its owner can't change. A `final` field must be assigned exactly once, in the constructor (or at its declaration).
- **There's no `setBalance`.** Not every field needs a setter. Money changes only through `deposit` and `withdraw`, which is the whole point of encapsulation.
- **`accountsOpened` is `private static` with a `public static` getter.** Outsiders can read the count but not fake it.

## ⚠️ Exam & interview traps

- **The self-assignment.** You write `name = name;` in a constructor because the parameter and field share a name. It compiles, assigns the parameter to itself, and leaves the field `null`. Write `this.name = name;` whenever the names match.
- **The vanishing default constructor.** You add `Student(String n)` and suddenly `new Student()` elsewhere stops compiling. Writing any constructor removes the free no-arg one. Add `Student() {...}` yourself if you still need it.
- **`super` in the wrong place.** You print a message and then call `super(name)`. The compiler rejects it: `super(...)` must be the first statement, because the parent part of the object is built before anything else.
- **Instance call from `static main`.** You call `printInfo();` straight from `main` and get "non-static method cannot be referenced from a static context". `main` has no `this`. Create an object and call `obj.printInfo()`, or make the helper `static` if it doesn't need an object.
- **Calling a child-only method through a parent variable.** `Animal a = new Dog(); a.fetch();` doesn't compile, because the compiler only checks the declared type. Use a `Dog` variable if you need `fetch()`.
- **`==` on objects.** Two `Student`s with equal fields are still `!=`, because `==` asks "same object?". Compare fields (or use `.equals` for strings).
- **A missing `public` on an interface method.** You implement `double amountDue()` without `public` and get a compile error about weaker access. Interface methods are public, so implementations must be too.

## 🔁 Same thing in C++

The ideas carry over directly; the syntax and the memory model differ. Here's the map, with the reason behind each difference.

| Java | C++ |
|---|---|
| `Student s = new Student("Ana", 91);` (heap, reference) | `Student s("Ana", 91);` (stack object) |
| garbage collector | freed at end of scope (`delete` for `new`) |
| `class Dog extends Animal` | `class Dog : public Animal` |
| `super(name)` | `Dog(string n) : Animal(n) {}` |
| methods can be overridden by default | base method must be `virtual` |
| `@Override` / `abstract double area();` | `override` / `virtual double area() = 0;` |
| `interface` | a class with only pure virtual functions |

The deepest difference is the first row. In Java, an object variable is *always* a reference, so polymorphism works through any variable. In C++, `Student s(...)` *is* the object itself, sitting in the variable's memory. That's why C++ needs `virtual` (you opt in to runtime dispatch, because C++ never charges for what you don't use) and why `Animal a = Dog();` **slices** the object: the variable only has room for an Animal, so the Dog-specific parts get cut off and you get a plain Animal. Polymorphism in C++ needs a pointer or reference: `Animal* a = new Dog();` or `Animal& a = d;`.

## 🏋️ Practice

Put the classes above `public class Main` in one file. Try each one before opening the solution, and say out loud which pillar each exercise is practising.

**1. Rectangle.** Write `Rectangle` with private `width` and `height`, a constructor, `area()`, `perimeter()` and `toString()`. For 4 × 5, print `Rectangle 4.0 x 5.0` then `20.0 18.0`.

<details><summary>Solution</summary>

The fields are `double` (so `4` prints as `4.0`) and private (encapsulation). `toString` builds the text, so `println(r)` prints it. When we print `r.area() + " " + r.perimeter()`, the `+` with a string in the middle turns both doubles into text.

```java
class Rectangle {
    private double width, height;
    Rectangle(double width, double height) { this.width = width; this.height = height; }
    double area() { return width * height; }
    double perimeter() { return 2 * (width + height); }
    @Override
    public String toString() { return "Rectangle " + width + " x " + height; }
}
// in main:
Rectangle r = new Rectangle(4, 5);
System.out.println(r);
System.out.println(r.area() + " " + r.perimeter());
```
</details>

**2. Counter with a static count.** Each `Counter` has its own `value` and an `increment()` method. A static `totalIncrements` counts increments across all counters. Two increments on `a` and one on `b` should print `2 1 3`.

<details><summary>Solution</summary>

Ask "does this number belong to one counter or to all of them?". `value` is per-counter, so it's an instance field. The total is shared, so it's `static`. `increment()` bumps both: its own `value` and the single shared total.

```java
class Counter {
    private int value = 0;
    private static int totalIncrements = 0;
    void increment() { value++; totalIncrements++; }
    int getValue() { return value; }
    static int getTotal() { return totalIncrements; }
}
// in main:
Counter a = new Counter(), b = new Counter();
a.increment(); a.increment(); b.increment();
System.out.println(a.getValue() + " " + b.getValue() + " " + Counter.getTotal());
```
</details>

**3. BankAccount with validation.** Add `transfer(BankAccount to, double amt)` to the section 9 class. It succeeds only if the withdrawal succeeds. With `a` = 100 and `b` = 10, `a.transfer(b, 30)` is `true`, `a.transfer(b, 500)` is `false`, and the balances end at `70.0` and `40.0`.

<details><summary>Solution</summary>

A transfer is "withdraw from me, deposit to them", so build it from the methods you already have rather than touching `balance` directly. If the withdrawal fails, stop before depositing anything, or money would appear from nowhere. Guarding against `null` and against transferring to yourself is a nice extra that markers notice.

```java
public boolean transfer(BankAccount to, double amt) {
    if (to == null || to == this || !withdraw(amt)) return false;
    to.deposit(amt);
    return true;
}
```
Reusing `withdraw` keeps the validation in one place. Notice that `transfer` can call `withdraw` on itself without writing `this.`: inside an instance method, calls go to the current object by default.
</details>

**4. Shape hierarchy.** Abstract `Shape` with `abstract double area()`, and subclasses `Circle` and `Rect`. Put a circle of radius 1, a 2 × 3 rect and a 1 × 1 rect in a `Shape[]` and print the total area to 2 decimals: `10.14`.

<details><summary>Solution</summary>

Each shape knows its own area formula, and the summing loop shouldn't care which shape it's looking at. That's polymorphism: one call, `s.area()`, dispatched to the right subclass. Check the total: π + 6 + 1 ≈ 10.1416, which `%.2f` rounds to `10.14`.

```java
abstract class Shape { abstract double area(); }
class Circle extends Shape {
    private double r;
    Circle(double r) { this.r = r; }
    @Override double area() { return Math.PI * r * r; }
}
class Rect extends Shape {
    private double w, h;
    Rect(double w, double h) { this.w = w; this.h = h; }
    @Override double area() { return w * h; }
}
// in main:
Shape[] shapes = { new Circle(1), new Rect(2, 3), new Rect(1, 1) };
double total = 0;
for (Shape s : shapes) total += s.area();    // polymorphism
System.out.printf("%.2f%n", total);
```
</details>

**5. Interface and a list.** Interface `Speaker { String speak(); }`, implemented by `Dog` ("Woof") and `Robot` ("Beep"). Store both in an `ArrayList<Speaker>` and print what each says.

<details><summary>Solution</summary>

A dog and a robot aren't the same kind of thing, so there's no sensible common parent class, but they share an ability. That's the textbook case for an interface. The list's element type is the interface, so it can hold any `Speaker`.

```java
interface Speaker { String speak(); }
class Dog implements Speaker { public String speak() { return "Woof"; } }
class Robot implements Speaker { public String speak() { return "Beep"; } }
// in main (import java.util.ArrayList;):
ArrayList<Speaker> list = new ArrayList<>();
list.add(new Dog());
list.add(new Robot());
for (Speaker s : list) System.out.println(s.speak());
```
Interface methods are public, so the implementations must be `public` too.
</details>

**6. Predict the output.** Without running it, what does this print? Then explain each line using the "two questions" model from section 6.

```java
class A {
    A() { System.out.println("A built"); }
    void hello() { System.out.println("hello from A"); }
}
class B extends A {
    B() { System.out.println("B built"); }
    @Override void hello() { System.out.println("hello from B"); }
}
// in main:
A x = new B();
x.hello();
```

<details><summary>Solution</summary>

```
A built
B built
hello from B
```

`B()` has no explicit `super(...)`, so Java inserts `super()` as its first line: A's constructor runs and finishes before B's body prints. Then `x.hello()` passes the compile-time check (A has `hello()`), and at runtime the object is a B, so B's override runs.
</details>

## ✅ Checklist

- I can write a class with private fields, constructors using `this`, getters/setters and `toString`, and explain why each piece is there.
- I can draw the arrow picture for `b = a` and explain why it doesn't copy the object, and why Java is still pass-by-value.
- I can decide whether a field should be `static` by asking "does it belong to one object or to the class?".
- I can use `extends`, `super` and `@Override`, and explain runtime polymorphism with the "what may I call vs what actually runs" model.
- I can explain abstract class vs interface, and the four pillars with one example each.

## Where this leads
OOP is the foundation for the Java Collections you'll use in DSA code (`ArrayList`, `HashMap` and friends are all classes and interfaces), and for the object-design questions that internship interviews ask. Next, the cheatsheet lines up everything Java against C++ so the two languages stop interfering with each other.

Next: [12 · Java vs C++ cheatsheet](12-java-vs-cpp-cheatsheet.md)
