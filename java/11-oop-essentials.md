# 11 · OOP Essentials

**You'll be able to:** write small classes with constructors, encapsulation, inheritance and polymorphism, and answer the standard OOP interview questions.

## 1. Class vs object

- A **class** is a blueprint: what data (**fields**) and behaviour (**methods**) something has.
- An **object** is one concrete thing built from that blueprint, with its own values.

```
class Student (blueprint)        objects (instances)
+---------------+                +---------------+   +---------------+
| name          |    new --->    | name = "Ana"  |   | name = "Raj"  |
| marks         |                | marks = 91    |   | marks = 78    |
| printInfo()   |                +---------------+   +---------------+
+---------------+
```

A file can hold only **one public class**, and its name must match the file name. In these examples, helper classes are written without `public` in the same file as `Main`.

```java
class Student {
    String name;        // fields: every object has its own copy
    int marks;

    void printInfo() {  // method: uses this object's fields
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

Fields you don't set get default values: `0` for numbers, `false` for `boolean`, `null` for objects such as `String`.

## 2. Constructors and `this`

A **constructor** runs when you write `new`. It has the class's name and **no return type**.

- If you write no constructor, Java gives you a free **default constructor** with no parameters.
- Once you write **any** constructor, the free one disappears.
- `this` means "the current object", so `this.name = name` copies the parameter into the field.

```java
class Student {
    String name;
    int marks;

    Student() { this("Unknown", 0); }  // no-arg: calls the other constructor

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

Without `this`, `name = name;` assigns the parameter to itself and the field stays `null`.

## 3. References: what a variable really holds

An object variable holds a **reference** (an arrow) to the object, not the object itself. Objects live on the **heap**.

```
Student a = new Student("Ana", 91);
Student b = a;                  // copies the ARROW, not the object

 a ---+
      +--->  [ name="Ana", marks=91 ]
 b ---+
```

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

`==` on objects means "same object". Unused objects are freed automatically by the **garbage collector**. Java has no `delete`.

## 4. `static` vs instance members

- An **instance** field or method belongs to each object (`s1.name`).
- A **`static`** field or method belongs to the **class** and is shared by all objects (`Student.count`).
- A static method has no `this`, so it can't use instance fields directly. That's why the static `main` can't call a non-static method without an object.

```java
class Student {
    static int count = 0;    // one copy for the whole class
    String name;             // one copy per object

    Student(String name) { this.name = name; count++; }
    static int getCount() { return count; }
}

public class Main {
    public static void main(String[] args) {
        new Student("Ana"); new Student("Raj"); new Student("Li");
        System.out.println(Student.getCount());   // 3
    }
}
```

## 5. Access modifiers, encapsulation, `toString`

- `private`: visible only inside the same class. `public`: visible everywhere.
- (No keyword, "default": same package only. `protected`: same package plus subclasses.)

**Encapsulation** means keeping fields `private` and allowing access only through methods that can **validate**. Then nobody can set `marks = -500`.

```java
class Student {
    private String name;
    private int marks;

    public Student(String name, int marks) { this.name = name; setMarks(marks); }

    public String getName() { return name; }        // getter
    public int getMarks() { return marks; }

    public void setMarks(int marks) {               // setter with validation
        if (marks < 0 || marks > 100) {
            System.out.println("Invalid marks: " + marks);
            return;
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

Without `toString()`, `println(s)` prints something like `Student@1b6d3586`.

## 6. Inheritance, overriding, polymorphism

A subclass **inherits** the fields and methods of its parent: an "is-a" relationship (a Dog **is an** Animal). A Java class has only **one** parent.

- `super(...)` calls the parent's constructor, and must be the **first line** (the rule on every Java version up to 24, so assume it for the exam; Java 25 relaxed it slightly). If you don't write `super(...)`, Java inserts `super()` for you, which fails to compile if the parent has no no-arg constructor. `super.speak()` calls the parent's version of a method.
- **Overriding**: the subclass redefines a parent method with the **same signature**. Add `@Override` so the compiler catches typos like `speek()`.
- **Polymorphism**: a parent-type variable can refer to a child object, and the method that runs depends on the **actual object**, decided at runtime.

```java
class Animal {
    protected String name;
    Animal(String name) { this.name = name; }
    void speak() { System.out.println(name + " makes a sound"); }
}

class Dog extends Animal {
    Dog(String name) { super(name); }               // run Animal's constructor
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

**Overriding vs overloading** (a favourite interview question): overriding is the same signature in a subclass, chosen at **runtime**. Overloading is the same name with **different parameters** in one class (`add(int, int)` and `add(double, double)`), chosen at **compile time**.

## 7. Abstract classes vs interfaces

An **abstract class** can't be instantiated. It can have fields, constructors and normal methods, plus **abstract** methods (no body) that subclasses must implement. An **interface** is a contract: "anything that implements me has these methods". A class can implement **many** interfaces. (Since Java 8 an interface may also contain `default` methods with a body; the classic exam answer still treats it as a pure contract.)

```java
abstract class Shape {
    abstract double area();                    // no body: subclasses fill it in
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
    @Override public double amountDue() { return total; }
}
public class Main {
    public static void main(String[] args) {
        Shape s = new Square(3);       // new Shape() would not compile
        s.describe();                          // Area = 9.0
        Payable p = new Invoice(250.5);
        System.out.println(p.amountDue());     // 250.5
    }
}
```

| | abstract class | interface |
|---|---|---|
| keyword | `extends` (only one) | `implements` (many) |
| fields | any | only constants (`static final`) |
| constructors | yes | no |
| use when | related classes share code | unrelated classes share an ability |

## 8. The four pillars (interview answers)

- **Encapsulation**: hide data in `private` fields and expose controlled methods (getters, setters with validation).
- **Abstraction**: show *what* an object does and hide *how*, using abstract classes and interfaces.
- **Inheritance**: one class reuses and extends another (`extends`), an "is-a" relationship.
- **Polymorphism**: one interface, many forms. Runtime: overriding (`Animal a = new Dog(); a.speak();`). Compile time: overloading.

## 9. Full mini example: BankAccount

```java
class BankAccount {
    private static int accountsOpened = 0;
    private final String owner;          // final: set once, never changed
    private double balance;

    public BankAccount(String owner, double initial) {
        this.owner = owner;
        this.balance = Math.max(0, initial);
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

## ⚠️ Exam & interview traps

- `name = name;` in a constructor does nothing. Write `this.name = name;`.
- Writing `Student(String n)` removes the free default constructor, so `new Student()` stops compiling.
- `super(...)` must be the first statement in the subclass constructor.
- Calling an instance method from `static main` without an object (`printInfo();`) fails. Use `obj.printInfo()`.
- `Animal a = new Dog(); a.fetch();` doesn't compile: only `Animal`'s methods are visible through `a`.
- `s1 == s2` compares references. Two objects with equal fields are still `!=`.

## 🔁 Same thing in C++

| Java | C++ |
|---|---|
| `Student s = new Student("Ana", 91);` (heap, reference) | `Student s("Ana", 91);` (stack object) |
| garbage collector | freed at end of scope (`delete` for `new`) |
| `class Dog extends Animal` | `class Dog : public Animal` |
| `super(name)` | `Dog(string n) : Animal(n) {}` |
| methods can be overridden by default | base method must be `virtual` |
| `@Override` / `abstract double area();` | `override` / `virtual double area() = 0;` |
| `interface` | a class with only pure virtual functions |

In C++, `Animal a = Dog();` **slices** the object into a plain Animal. Polymorphism needs a pointer or reference: `Animal* a = new Dog();`.

## 🏋️ Practice

Put the classes above `public class Main` in one file.

**1. Rectangle.** Write `Rectangle` with private `width` and `height`, a constructor, `area()`, `perimeter()` and `toString()`. For 4 × 5, print `Rectangle 4.0 x 5.0` then `20.0 18.0`.

<details><summary>Solution</summary>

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

```java
public boolean transfer(BankAccount to, double amt) {
    if (to == null || to == this || !withdraw(amt)) return false;
    to.deposit(amt);
    return true;
}
```
Reusing `withdraw` keeps the validation in one place.
</details>

**4. Shape hierarchy.** Abstract `Shape` with `abstract double area()`, and subclasses `Circle` and `Rect`. Put a circle of radius 1, a 2 × 3 rect and a 1 × 1 rect in a `Shape[]` and print the total area to 2 decimals: `10.14`.

<details><summary>Solution</summary>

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

## ✅ Checklist

- I can write a class with private fields, constructors using `this`, getters/setters and `toString`.
- I can explain what a reference is and why `b = a` doesn't copy the object.
- I can choose between `static` and instance members.
- I can use `extends`, `super` and `@Override`, and explain runtime polymorphism.
- I can explain abstract class vs interface, and the four pillars in one sentence each.

Next: [12 · Java vs C++ cheatsheet](12-java-vs-cpp-cheatsheet.md)
