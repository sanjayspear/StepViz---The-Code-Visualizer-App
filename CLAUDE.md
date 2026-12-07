# StepViz

## The spec is the PDF

`StepViz_Build_Spec.pdf` (project root) is the source of truth. Its screenshots define
layout, copy, colors and spacing; section 5 has the exact design tokens; section 6 has
the exact sample trace and copy; section 9 is the acceptance checklist. Read the
relevant pages before changing any screen. Do not redesign, rename or reword anything.

**Ask before adding anything that is not in the PDF.** If the PDF is unclear or
something is missing, ask; do not guess.

## Scope

Phase 1 is done. Phase 2: (g) Screen 3 and Bubble sort (done), (h) JavaScript exact
trace (done). (i) In-browser AI explanations are PAUSED (work saved on the branch
`wip/ai-explanations`). Next, in this order:

1. Rule-based explainer (E1, done): every tracer fills in `kind` (+ `detail`) on each
   step; `src/trace/explainer.ts` writes "What is happening" + "In real life" for live
   traces from the kind and what changed, with no per-language rules.
2. Java, C++ and C exact traces (start only when the product owner says so): tree-walking interpreters over tree-sitter, each in
   its own locked-down worker, same trace JSON, explained by the rule-based explainer.
   - J1 (done): shared recorder (`src/runner/recorder.ts`, also used by JavaScript),
     tree-sitter loader, Java interpreter (`src/runner/java/interpreter.ts`) for the
     basics, its own locked-down worker (`java.worker.ts`, lockdown in `lockdown.ts`).
     J2 (done): arrays (one dimension), list view (incl. temp-variable swaps),
     Scanner, printf/String.format, Arrays.toString/sort, parseInt/parseDouble,
     array/input crashes, the four Java examples; Java is selectable ("Java",
     strip "Java · exact trace" + "C++, C · coming soon").
   - C1 + C2 (done, one stage): C++ interpreter (`src/runner/cpp/interpreter.ts`,
     own worker `cpp.worker.ts`): main, functions (by value, by reference), globals,
     int/long/double/char/bool/string/auto, arrays and vector, cout (endl, fixed,
     setprecision, boolalpha), cin and getline, swap/sort/max/min/math/to_string/
     stoi; list view incl. swap(); four C++ examples (Factorial hand-written);
     C++ selectable ("C++", strip "C++ · exact trace").
   - C3 (done): C mode of the C++ interpreter (dialect 'c', tree-sitter-c grammar):
     printf/puts/putchar, scanf with &x, text in char arrays, strlen/strcmp,
     <stdio.h> <stdlib.h> <math.h> <string.h> <stdbool.h> <limits.h>; four C
     examples (Factorial hand-written); C selectable.
3. Later stages after C3:
   - S1 (done): switch in Java (statement form, incl. arrow cases and several
     labels; "switch as a value" stays unsupported), C++, C and JavaScript; new
     step kind switch-case (detail.caseLabel, absent when nothing matched).
   - L1 (done): Java ArrayList / List (generics with Integer, Double, String...),
     autoboxing, Collections, more String methods, Character methods.
   - T1 (done): try/catch in Java (with finally, throw, throws) and C++ (throw of
     exceptions and plain values, catch (...), throw;); new step kind catch.
   - T2 (done): the catch kind for Python (tracer.py: except headers get no step)
     and JavaScript (instrumenter rewrites try/catch/finally and throw); all five
     languages now show caught errors alike.
   - K1 (done): simple Java classes (fields, constructors, methods, this,
     private, toString, objects in arrays/lists).
   - C4 (done): C++ structs and classes, C structs (typedef, designated
     initializers), vectors/arrays of structs, range-for with &.
   - P1 (done): basic pointers (C and C++) and std::map.
   - Then, on the owner's "act like the senior developer and architect", my order:
     G1 tables (2-D arrays) in Java/C++/C and vector<vector<int>> (done), H1 Java
     HashMap/TreeMap/LinkedHashMap (done), P2 C/C++ pointer arithmetic + new/delete
     (done), K2 Java inheritance (done), C5 C++ inheritance (done). That list is
     finished. Then (2026-11-26, my order): try-line step removed in Python/JS
     (done), I1 Java interfaces + Comparable (done), S2 sets (done), ST1 Java
     static variables and constants (done), PY1 Python and JavaScript classes
     (done), SW2 Java switch values + var (done), L2 Java lambdas + Comparator
     (done), OP1 C++ operator overloading (done), ST2 C++ static members (done), ST3
     Java streams (done). The list of ideas is finished.

Phase 1 covers:

- Screen 1: Home (paste code, language select, example chips, "Visualize my code")
- Screen 2: Step-through (code panel, call stack, output, explanation, "In real life", controls)
- Screen 4: phone layout of Screen 2 (and Screen 1 at phone width), below 900 px
- Python only, exact trace, run fully in the browser (Pyodide in a Web Worker, `sys.settrace`). No backend.
- Built-in examples: Factorial (section 6 fixture), For loop, Fibonacci and (Phase 2)
  Bubble sort have hand-written explanations; pasted or edited code uses the generic
  "Line N runs: ..." explanation.

Phase 2 so far:

- Screen 3 (loops and arrays): shown when a list changes inside a loop (`listView`
  in the trace). Bubble sort is a hand-written fixture with kicker labels
  ("Pass 1, comparison 1"); pasted code gets "Step X of N" and plain variable names.

- JavaScript exact trace: Acorn instruments the code (`src/runner/js/`), which runs in
  a fresh locked-down worker per run (`js.worker.ts`: no network APIs, eval, string
  timers or Function constructors; `import()` rejected at parse time; strict mode).
  Same trace shape, caps, crash and list rules as Python. JavaScript versions of the
  four examples; only Factorial has hand-written explanations (section 6 texts
  adapted).
- Language select: Python, JavaScript, TypeScript, Java, C++, C — all exact traces; the
  strip shows a green "· exact trace" pill for each (no yellow pill left).

Not built: the items above, accounts ("Sign in" shows "Coming soon").
The UI reads only the trace JSON (section 7, `src/trace/types.ts`) so those can be added later.

## Stack

React + Vite + TypeScript, CodeMirror 6, plain CSS with tokens in `src/styles/tokens.css`,
Google Fonts (Space Grotesk, Inter, JetBrains Mono), Pyodide self-hosted from
`public/pyodide` (copied from `node_modules` by `scripts/copy-pyodide.mjs`),
Playwright tests. Static build for GitHub Pages.

## Rules that must not regress

- Pasted code never runs outside the Web Worker; the worker has no network access
  (APIs removed after Pyodide loads; `js`/`pyodide`/`os`/`importlib` imports blocked).
- Caps: 2,000 steps and 5 s, plus a main-thread watchdog. On a cap, stay on Home with
  "Your program ran for a very long time, so we stopped it. Check that every loop can end."
- Touch targets at least 44 px. Visible 2 px accent focus ring. Frame status always has
  a text label, never color alone.
- Do not store pasted code anywhere. (Only the Beginner mode and Quiz mode choices, the Ollama popup's "Do not show again" (stepviz.ollamaPrompt.dismissed = "1"), the code
  panel layout (stepviz.panel.*), the code areas' light / dark choice (stepviz.codeTheme), the AI explanations choice (stepviz.ai.v1: on or off, "Not now" to the setup card, the model), Learn course progress (stepviz.learnts.v1 for TypeScript, stepviz.learnpy.v1 for Python: lessons finished, modules marked complete, quiz scores; the test in progress in stepviz.learnts.session.v1 / stepviz.learnpy.session.v1) and the Practice progress (ticks, bookmarks, opened questions, the last question and its language), stepviz.practice.v1, are kept, in localStorage; a Practice answer and a quiz
  score are never stored.)

## Decisions agreed with the product owner

- Factorial plays the section 6 fixture only while the editor text is exactly the sample;
  edited code is traced live. Same for For loop and Fibonacci (their fixtures are checked
  against the live tracer in `tests/tracer.spec.ts`).
- Live traces show the state after each line runs, like section 6.
- Titles: factorial(3), "For loop: sum of 1 to 3", fibonacci(5), "Bubble sort", "Your code".
- Crashes: open the steps up to the crash; last step has the crashed line, the crashing
  frame with status "error" (#FDE8E3 / #B42318 / #8A1C12), a plain-words sentence, and the
  raw Python message in the Output box. A crash before any step stays on Home.
- Beginner mode works now (off hides "In real life"); remembered in localStorage.
- Phone: badge and Beginner mode in a top-bar menu; blank lines kept; output box shown
  once something is printed; frames leave out function values.
- Space toggles play only when focus is not on a button, link, select or text field.
- "Loading Python…" on the button while Pyodide loads; input() prompt:
  "Your program asks for input. Type one line per input() call."
- Screen 3: a swap line is shown before it runs (old list + curved arrow); the next
  step shows the swapped list. History chips: "start [...]", "swapped 5 and 2" per
  earlier swap, highlighted "now [...]" (+ " → swapping 5 and 2" on a swap step).
  Top bar: "Loops view" note, Share link, Beginner mode in a ⋮ menu. Speed control
  kept. Code panel about 55% / list 45% at desktop width. Phone: Skip to next pass
  under the list. Uncompared bars use #A5A0E8 (from the screenshot).
- JavaScript: switching language swaps an unchanged example for the same example in
  the other language; the student's own code is left alone (since CR1, 2026-12-07: after
  asking "Replace your code with the default program?", Keep my code / Replace). Loops report their header
  line at the start of each round, and the last body line is recorded before the
  loop's update runs (so `i` shows that round's value).
- Paused AI (branch `wip/ai-explanations`): free, open model in the browser (WebLLM,
  Qwen2.5-1.5B-Instruct, Apache-2.0; model program copy served from our site; model
  from Hugging Face only), no accounts, no daily limits, accuracy guard, CSP allows
  only self + huggingface.co + *.hf.co.
- Explainer rules: kinds are define, assign, input, print, branch-taken,
  branch-skipped, loop-start, loop-next, loop-end, call, return, swap,
  switch-case, catch, crash, other. switch: "day is 3, so the switch jumps to case 3.";
  empty cases join the next ("case 1 or 7"); "day is 4 and no case matches, so
  the default part runs." / "... so the whole switch is skipped."
  "b stays 1" when a value does not change; lists of more than 6 items and text over
  20 characters are summarised in sentences ("a list of 8 numbers", "a long piece of
  text"), frames keep real values. While loops: "Checking the condition again: total
  < 10 is still true." "In real life" lines are tagged by sub-kind ("swapping seats"
  only for swaps and simultaneous changes of existing boxes). Crash steps have no
  "In real life" line; unknown statements keep "Line N runs: ..." plus a generic one.
  No jargon ("iteration", "expression"). JavaScript records a loop-end step like
  Python. Hand-written fixtures keep their text. Only print/input/function words
  change per language.
- Java/C++/C decisions: tree-sitter (MIT) for all three, each grammar loaded only
  when chosen and served from our site. Bottom frame is main(); C++ gets a "Global"
  frame only when it has global variables. C++ stops with a plain-words crash for an
  out-of-range index and for a variable used before it has a value. Unsupported code
  stays on Home: "Line 7: StepViz can't run pointers in C++ yet." (feature name
  filled in). Input box for these languages: "Your program reads input. Type your
  input here, one value per line or separated by spaces." C++ reference parameters
  show as "a = 5 (same box as x)". Examples in these languages use the rule-based
  explainer, except Factorial and Bubble sort, which keep hand-written text if it
  carries over easily.
- Java J1 rules: problems Java's compiler would reject stay on Home with a line
  number ("x is an int box, so it can't hold 2.5.", "x is used before it was given a
  value.", "y is used but never declared."); unsupported code: "Line N: StepViz can't
  run <feature> in Java yet."; missing wrapper: "StepViz needs a public class Main
  with a main method." Doubles print like Java (2.0, 1.0E7); int wraps at 32 bits;
  a void method's return shows "returns nothing". Text compared with == is compared
  by its letters (real Java compares objects; .equals() is the right way). Java
  crash sentences: ArithmeticException "Java can't divide a whole number by zero.",
  StringIndexOutOfBounds "This position is outside the text.", NullPointerException
  "This box is empty (null), so it can't be used here."
- Java J2 rules: text compared with == asks "the same object?" exactly like Java
  (text written in the program, and joined only from such text, is shared; text
  built from variables or read from input is a new object); .equals compares the
  letters. Scanner follows Java (nextInt reads a word and leaves the rest of the
  line for nextLine). Printing an array shows Java's [I@... form; Arrays.toString
  shows [1, 2]. A swap through a temp variable (temp = a[x]; a[x] = a[y]; a[y] =
  temp) is one swap step before it runs. Input crashes: "Your program asked for
  more input than you typed.", "The input was not the kind of value the program
  expected.", "This text is not a number." Java Factorial keeps hand-written text
  (section 6 adapted); the other Java examples use the rule-based explainer.
- C++ rules: StepViz stops with a plain-words crash where real C++ would give
  garbage: unset variable/array item ("This box was used before it was given a
  value."), index outside a list or vector, incl. .at ("This position is outside
  the list."), whole-number / by zero ("C++ can't divide a whole number by zero.").
  cout prints like C++ (2, 3.5, 1e+07, bool as 1 unless boolalpha). vector and
  string are copied on assignment / by-value parameters; references share the box
  and show "5 (same box as x)" (call labels show the plain value). Global variables
  get a "Global" frame under main(); function frames list only their own
  variables. return 0 in main is a "main() is done and returns 0" step. Text +
  number needs to_string() (message on Home). Unsupported: pointers, new/delete,
  structs/classes, templates, maps, switch, try/catch, unsigned, other #includes.
- C rules: printf pattern that does not match its value is a crash ("The printf
  pattern does not match this value."); scanf without & stays on Home ("scanf
  needs &x to store a value in x."); char arrays show as text in frames ("Sam");
  & is allowed only as a scanf argument. A temp-variable swap is one swap step in
  C and C++ too. scanf/cin reading several values: "We read "Sam", 15 and 1.75
  with scanf and store them in name, age and h."
- Java L1 rules (ArrayList): lists show
  like arrays ([1, 2, 3]); list.remove(int) removes a position, remove(Integer/other
  value) removes the first equal item, like Java; Integer objects compared with ==
  ask "the same object?" (values -128..127 are shared, like Java's cache), .equals
  compares values; unboxing null is a NullPointerException. A for-each over a list
  follows Java's iterator (ConcurrentModificationException: "The list was changed
  while a for-each loop was going through it."). Index crash: "This position is
  outside the list." Arrays.asList / List.of only inside new ArrayList<>(...).
  Home messages: "An ArrayList holds objects, not int values: write
  ArrayList<Integer>.", "a holds Double values, so it can't hold 5.", "a is a list:
  use a.size() for how many items it has.", "x is an Integer box, so it can't hold
  2.5." Text sorts in Java order (by character codes: "B" before "a"; this also
  fixed Arrays.sort). String methods that change nothing return the same object
  (== shows it). Temp-variable swaps with get/set and Collections.swap are one
  swap step.
- try/catch rules (T1): the line that failed (or threw) is a catch step, shown
  after the error (frames already unwound), then the catch part's steps. Texts:
  "Java can't divide a whole number by zero. Instead of stopping, the program jumps
  to the catch part." / "The program throws an IllegalArgumentException with the
  message "...", and the catch part takes over." / C++ "The program throws the value
  7, ...". Not caught: "The program throws ..., and no catch part takes it, so the
  program stops."; with only a finally part: "... Nothing catches it here, so the
  finally part runs first." (the crash step stays on the line that failed). "In
  real life" lines: safety net / backup plan (catch), raising your hand / alarm
  cord (throw). Java follows its compiler: "Java needs this Exception to be
  handled: put this line inside a try/catch, or add throws Exception after the
  method name and brackets."; "ArithmeticException is already caught by the catch
  part above it (catch Exception)."; println(e) prints java.lang.X: message; frames
  show e as "ArithmeticException: / by zero". C++ follows real C++: only real
  exceptions can be caught (.at() and substr: out_of_range with g++'s what() text;
  stoi/stod: invalid_argument "stoi", crash sentence "This text is not a number.");
  v[i] outside the list, / by zero and unset variables are not exceptions and still
  stop; catch matching has no conversions (throw 1 is not caught by long; "text"
  is a const char*, not caught by string); catch (exception e) by value gives
  what() "std::exception". Unsupported: Java try-with-resources, exceptions with a
  cause, printStackTrace; C++ custom exception classes, throw; outside a catch.
  Python says "except part" and "raises" ("The program raises a ValueError with
  the message "neg", and the except part takes over."); the others say "catch
  part" and "throws". Python's except header lines get no step, and the try line
  itself gets no step in any language (since 2026-11-26), like Java/C++. JavaScript: names starting with __sv stay on Home ("Line 2: names
  starting with __sv are used by StepViz. Please choose another name.").
- Java classes (K1, decided by me on the owner's "you only review and continue"):
  objects show in the variables line as text, no new screen design: rex = Dog
  {name: "Rex", age: 3} (an object inside an object: Node {…}; frames still cut
  text at 40 characters). A constructor runs in a frame "new Dog("Rex", 3)" with
  this first (this = Dog {name: null, age: 0}, then the values); a method on an
  object: "rex.birthday()" with this first; static method of a class:
  "Node.pair(1, 2)"; toString when printing: "Dog.toString()". Texts: "We make a
  new Dog object. new Dog("Rex", 3) starts in a new box with name = "Rex", age =
  3." / "this.name changes from null to "Rex"." (any language: one field of an
  object text changed) / "The new Dog object is ready: ... " / "The new Dog object
  is stored in rex." / after any call that gives nothing back (all languages):
  "Back in main(): rex.birthday() has finished, so the program carries on."
  Java's rules: one public class per file ("Only one class in a file can be
  public: remove public from class Dog."), private ("name is private in Dog, so
  only code inside Dog can use it."), fields in static methods ("age belongs to
  each Dog object, so a static method can't use it on its own."), constructors
  ("Dog has no constructor that takes no values."). Unsupported: implements
  (interfaces), static variables, inner (non-static) classes, generic classes,
  anonymous classes, this(...), Object (so equals(Object) can't be written; ==
  and the default equals compare objects, as in Java).
- Java inheritance (K2): extends (one class above another, any depth), fields
  of all levels in the object text (top class first): Dog {name: "Rex", legs:
  4, breed: "Lab"}. Constructors in Java's order: super(...) (or the hidden
  super()) runs the class above in a frame "super("Rex")", then that class's
  field values, then the rest. Overriding: the object's own class decides
  (a.describe() on a Dog in an Animal box runs Dog's); calls without an object
  inside a method do too; super.describe() runs the class above ("super.describe()"
  frame). @Override, protected (like public: one file is one package), abstract
  classes and methods. A variable's box type is checked like Java's compiler:
  "a is an Animal box, and Animal has no field breed: cast it first, like ((Dog)
  a).breed." (same for methods). instanceof Dog; casts (Dog) a: a wrong one is a
  ClassCastException "class Dog cannot be cast to class Cat" ("This object can't
  be treated as that class: it was made as a different one."); a Dog in an
  Animal box prints as Dog@.... Rules: "Animal is abstract, so new Animal() is
  not allowed: make one of the classes that extend it."; "secret is private in A,
  so B can't use it (make it protected, or use a method of A)."; "Q must have its
  own area() method, because S only promises it (abstract)."; "A has no
  constructor that takes no values, so the constructor below it must start with
  super(...)." Unsupported: interfaces, a field with the same name as one above,
  instanceof Dog d (with a name), this(...).
- C++/C structs (C4, my call under the owner's delegation): same object text as
  Java (p = Point {x: 1, y: 2}; a member with no value yet shows ?). C++ objects
  are values: Point b = a copies, references show "(same box as a)", for (auto& q
  : pts) shows "q = ... (same box as pts[0])" (range-for with & now works for all
  vectors and arrays, not text). Constructor frame: "Dog::Dog("Rex", 3)" (not
  "new", which means something else in C++), this first; member lists (: name(n))
  run before the body. Methods: "d.birthday()"; inside a method without this->:
  "bark()". Rules like the compiler: "C++ can't compare two Point values with ==:
  compare their parts, like a.x == b.x."; "cout can't print a Point directly:
  print its parts, like a.x."; "Point has 2 members, not 3."; "age is private in
  Dog, so only code inside Dog can use it."; "getAge is a const method, so it
  can't change age."; "Dog has no constructor that takes no values."; "sort can't
  put Point values in order by itself." A member read before it has a value: the
  usual Uninitialized crash. Input into a member reads "We read 16 with scanf and
  store it in s.age." Unsupported: inheritance, virtual, operator overloading,
  static members, friends, destructors, protected, structs inside functions, ->
  except this->. A member value written in the struct may use members above
  it (int b = a + 1;).
- Java interfaces (I1): interface Shape { double area(); default String label()
  { ... } } (default, static and private methods with bodies; others are promises),
  interface A extends B, class C implements A, B (with extends too), interface
  types for variables, parameters and lists, instanceof / casts to interfaces
  (ClassCastException when the object does not implement it). A method runs from
  the object's class first, then an interface's default method. Comparable<T>:
  class Student implements Comparable<Student> with public int compareTo(Student
  o); Collections.sort / Arrays.sort / Collections.max call compareTo (each call
  is a step) in Java's own order for lists under 32 items (TimSort's binary
  insertion sort); longer lists use a stable merge sort (same result). Rules:
  "Shape is an interface, so new Shape() is not allowed: make an object of a
  class that implements it."; "Dot must have its own area() method, because
  Shape only promises it."; "area() must be public in Dot, because Shape makes it
  public (write public before it)."; "P objects can't be sorted by themselves:
  write class P implements Comparable<P> with a compareTo method." Unsupported:
  constants in interfaces, generic interfaces of the program, lambdas,
  Comparator, TreeMap/TreeSet with object keys.
- C++ operators (OP1): operator== != < > <= >= + - * / += -= as struct methods
  or free functions, and ostream& operator<<(ostream& os, const T& x) (cout << p
  runs it; os << ... inside prints). Each operator call is a frame labelled with
  the operands as written (a.operator+(b), operator<<(cout, c), operator<(a, b));
  os shows as cout. a != b uses operator== when there is no operator!= (C++20);
  a += b uses operator+= or falls back to a = a + b. sort(v.begin(), v.end()) on
  structs calls operator< in libstdc++'s insertion-sort order. Point{1, 2} works
  as a value. Without an operator the old messages stay; operator[], (), unary and
  others stay on Home ("the operator operator[]").
- C++ static members (ST2): static int count; (with int Dog::count = 0; after
  the class), static const / constexpr / inline members with a value in the
  class, static methods. They live in the "Global" frame as Dog::count (set up
  in program order with the global variables, before main()); used as count
  inside the class's code (and classes built on it), Dog::count anywhere; a
  static method's frame is "Dog::total()" with no this (also when called as
  d.total()). Changes read like other changes ("Dog::count changes from 1 to
  2."). Rules like the compiler: "Dog::count is static, so it also needs a line
  after the class that gives it its box, like int Dog::count = 0;"; "... can't
  get its value inside the class: write static inline int count = ...; or put a
  line after the class ..."; "A::MAX is const, so it can't be given a new
  value."; private / protected statics; "k belongs to each A object, so a
  static method can't use it on its own." (and "... can't call it on its
  own."); "this can't be used in a static method: it runs without an object.";
  "g() is not static, so it needs an object: call it like d.g()."; "A has no
  static member called m." A static variable inside a function now stays on
  Home ("static variables inside functions"); before, it was wrongly reset on
  every call. Unsupported: several statics in one line, static arrays written
  with [ ], static pointers.
- Practice section (owner's brief, 2026-11-26): built from docs/320-questions.pdf
  (layout guide: docs/mockups/practice-mockup .png; match our tokens, not the picture).
  Phases: P1a data (done), P1b screens, P2 starter code + tests (Python first),
  P3 hand-written walkthroughs (easy questions first). No AI inside the product (until AS1, 2026-12-07: the Ask panel);
  I may draft P2/P3 content, but every test set must pass against a reference
  solution in our test suite before it ships, hints / walkthroughs must be
  accurate, for beginners, with a real-life comparison; work topic by topic and
  stop after each topic for the owner's spot-check. Ticks are manual (after P2:
  a "Mark as solved?" prompt when all tests pass). The student's answer code is
  never stored. Navigation: Home and Practice only (Lessons later). Daily goal 3,
  reset at local midnight, one constant. Topic names exactly as in the PDF
  ("Basics & math"). Every question open at any time (no locking, no order);
  question list: search by number or title, difficulty filter, hide solved,
  "Surprise me" (a random unsolved one); question page: language picker (Python
  first, others "coming soon"); previous / next follow the current list (topic,
  filter or search). URLs #/practice/..., progress in localStorage
  (stepviz.practice.v1).
  P1a: scripts/build-questions.mjs (npm run questions; --check verifies) reads
  the PDF with pdfjs-dist (dev dependency, Apache-2.0) by position on the page
  and writes src/practice/questions.json ({ source, topics: [{ id, name, first,
  last }], questions: [{ id, topic, difficulty, title }] }); it stops unless
  there are 320 questions numbered 1-320 in order, 14 topics and an E/M/H on
  each; topics come from the heading above each question on the page and are
  checked against the heading's range (no mismatches: Q25 is drawn above "2.
  Strings", it only looks like it is under Strings in plain extracted text).
  No blanket text rules (they damaged "O surrounded by X" and "with . and *");
  the only cleanup is joining 12 wrapped questions. Hand-written content will
  live in separate files so re-running the script never overwrites it.
  P1b (src/screens/Practice, src/practice/{data,progress,route}.ts): Home's
  header has a "Practice" link (on phones "How it works", a Coming-soon
  placeholder, is hidden to make room; it stays from 900 px up); Practice
  screens have a header with Home | Practice tabs. Practice home: ring + "38
  of 320 solved" + "Today: 2 of 3 questions done" (goal reached: "... Goal
  reached!"), search (a number opens that question), "All 320 questions",
  Surprise me, topic cards (4, then "+ 10 more topics"). Question list (a
  topic or all): progress bar, search (number or every word of the title),
  topic select, Easy / Medium / Hard chips (several at once), Hide solved,
  Surprise me (random unsolved in the list; "Every question here is solved."),
  "Showing 5 of 320 questions", rows with a 52 px tick cell, Q number, title,
  difficulty pill (green / yellow / red with the word); phone rows put "Q7
  Easy" above the full-width title. Question page: "Basics & math · Q7" +
  pill, the title, a language picker (all "(coming soon)" until P2 marks a
  language ready: "Starter code and tests in Python are coming soon. You can
  already tick this question when you can solve it."), a "Mark as solved"
  tick ("Tick it only when you can solve it without help."), previous / next
  along the list it was opened from ("7 of 25 in Basics & math"; the URL
  carries from / q / d / hide), back to that list. Filters and typing update
  the URL in place (Back leaves the list). Daily count resets at local
  midnight (also while the page stays open); DAILY_GOAL in progress.ts.
  P2 (Java): done for all 320 questions. src/practice/javaHarness.ts runs in
  the Java worker (message 'check'): each test is one quiet run of the answer
  (RunOptions.quiet: no steps recorded, its own time limit; runJavaQuiet in
  the interpreter) with the answer's main() renamed and a generated main()
  added at the end of class Main, so line numbers stay the student's: the
  arguments are written as Java from the answer's own method header (int[],
  List<...>, char[][], ListNode / TreeNode / Node built node by node, Guesser /
  VersionChecker / Reader made with the test's value), the answer is kept in
  static variables and read back as values. Java starters (content/java/,
  helper javaStarter in java/shared.ts) are public class Main with static
  methods and placeholder returns; tests/practice-java.spec.ts also runs every
  starter's main() in the visualiser. Java-only differences: Q152's class is
  ArrayStack and Q216's MyLinkedList (java.util has Stack and LinkedList);
  Q214 uses easier sudoku puzzles (the interpreter took 11 s and 38 s on the
  hard ones against the 2 s limit); Q232 copies by interleaving and Q266 maps
  by value (no maps with node keys). Interpreter gaps worked around (not
  added): Arrays.copyOf, Arrays.fill, Arrays.equals, iterator(), lists of
  int[]. Fix found on the way: objects inside a list field show as Node {…}
  (cyclic graphs no longer stop the visualiser).
  P2 (JavaScript, owner 2026-11-26: "complete practice content for all
  programs", order JavaScript, Java, C++, C, then worked answers): done for
  all 320 questions. src/practice/jsHarness.ts is the twin of harness.py, run
  in the locked-down JavaScript worker (message 'check'): Acorn syntax
  messages, rules by tokens (text in quotes shows as "…" and regular
  expressions as /…/ to patterns, so "+ \"\"" and /x/ can be caught), one
  untraced run with a time check at every loop round and call, then each test
  with its own limit; undefined counts as null, a Map or object answer
  compares by its keys as text. Content in src/practice/content/javascript/
  <topic>.ts via fromPython(): tests are the Python ones with camelCase names;
  example, starter, rule and any hint that talks Python are JavaScript
  (tests/practice-js.spec.ts checks no Python words are left and every Python
  rule has a JavaScript version or null). Reference solutions in
  tests/practice/js/<topic>.solutions.ts. Linked list / tree starters carry a
  JavaScript ListNode / TreeNode with build / toList / buildTree helpers. Run
  tests and Visualize my code follow the language picker.
  P2 (C++): done for all 320 questions. src/practice/cppHarness.ts runs in the
  C++ worker (message 'check', with the dialect, so C can use it too): the
  answer's main() is renamed and a generated main() is added at the end of
  the file; arguments are written from the answer's own parameter types
  (vector<int>&, vector<vector<char>>, string...), lists / trees / random
  lists / graphs are built node by node (ListNode* n0 = new ListNode(1);
  n0->next = n1;) and read back by following pointers (shared nodes stay
  shared); answers are kept in globals. Content in src/practice/content/cpp/
  (cppStarter, PRINT_INTS / printLists helpers in main), reference solutions
  in tests/practice/cpp/, tests/practice-cpp.spec.ts (also runs every
  starter's main()). fromPython takes a null part for a question a language
  leaves out (CPP_LATER, empty now). C++-only differences: Q1 is swapValues;
  Q68 is unionOf (union is a C++ word); Q216's method is remove (delete is a
  C++ word); Q57 / Q30-31 give -1 / "" for Python's None; Q214 uses Java's
  easier sudoku boards; Q232 copies by interleaving and Q266 keeps copies in
  a vector<Node*> by value (no maps with pointer keys); the no-loop recursion
  questions carry no print helpers. Interpreter fixes found on the way (each
  with a test): vector == / < compare item by item (== was always false);
  sorting a vector<vector<int>>; stack / queue members of a class; string
  front() / back(); Dog d(n) / vector<int> v(n) / int x(k) / vector<bool>
  v(n, false) with variables (tree-sitter reads them as function
  declarations); vector<int> b(a) copies; LLONG_MAX / LLONG_MIN; return {i,
  j} and vector<int>{a, b}; linked structures: ListNode* next members (a
  struct may name itself; one holding a whole copy of itself stays on Home),
  functions and methods giving back pointers; inside an object a pointer to
  another object shows as points to ListNode {…} (like Java's Node {…}; this
  also fixed a hang on cyclic graphs through vector<Node*> members); the
  explainer tells member changes in objects made with new from the trace's
  detail.member ("head->next now points to the same ListNode as prev." / "...
  is set to nullptr: it points to nothing now." / "The new ListNode {val: 2,
  next: nullptr} is linked in: ..." / "head->val changes from 3 to 30.").
  Still unsupported: vector<int> v(g[1]) / v(f()) (other parse forms), {...}
  passed straight to a function or constructor, maps with pointer keys,
  queue<T*>, deque, templates, the comma operator.
  P2 (C): done for the 145 questions that fit C (owner, 2026-11-26:
  "Questions that fit C"): numbers, 1-D arrays and text in; a number, bool or
  char out; or an array changed in place; or printing. The other 175 give
  back lists or text (C has no malloc in StepViz), or need maps, classes or
  linked structures; they show "C (coming soon)" (each C topic file lists
  them). By topic: basics-math 19, strings 11, arrays-matrices 17, hash-maps-sets 15, two-pointers 15, sliding-window 16, stacks-queues 5, binary-search 14, recursion-backtracking 6, linked-lists 0, trees-bst 0, graphs 0, dynamic-programming 22, sorting-greedy-intervals 5. Same harness as C++ (dialect 'c'):
  int nums[], int n takes the length after an array (filled in for the
  tests), text is char s[] = "...", an empty list gets one unused place,
  arrays changed in place are read back from a global array. Content in
  src/practice/content/c/ (cStarter, printArray), fromPython(..., { partial:
  true }), reference solutions in tests/practice/c/, tests/practice-c.spec.ts
  (also: no C++ words in a starter). C has no built-in map, set, sort or
  stack, so C hints use counting arrays, loops, an insertion sort written
  by hand (StepViz can't run qsort, which needs void* pointers), or an
  array with a top position. C-only differences: Q84 drops "in O(n)";
  Q115 takes (a, m, b, n); Q319's task count is a parameter called count;
  Q57 gives -1 for Python's None. Interpreter fixes found on the way: C++
  library functions stay on Home in C ("C has no max(): compare the two
  values yourself, like a > b ? a : b." / "int(x) is C++: write (int) x in
  C." / "swap() is a C++ function: C does not have it."); '\0', \x41 and
  octal escapes (reading '\0' crashed); text in quotes can be given to a
  char s[] parameter.
  P3 worked answers (owner, 2026-11-27: "start p3"; the plan he agreed:
  easy questions first, topic by topic, stop after each topic for his
  spot-check). On the question page, below the tests: "Worked answer" with
  "Show worked answer" (closed by default, "Try it yourself first: the hint
  may be enough."); opening it never ticks the question. Seven parts: The
  idea (ends "Like ..."), The plan (3-6 steps), The answer in <language>,
  line by line (the starter with the answer's functions swapped in, so
  main() and helpers are the tested ones; comments explain key lines),
  a language note, Visualize this answer, Watch out for, How fast is it?.
  Idea, plan and traps are the same in every language; anything about one
  language is a note. Content in src/practice/answers/<topic>.ts
  (WorkedAnswer), program.ts swaps functions in; every answer is checked in
  tests/practice-answers.spec.ts: all tests pass in every language the
  question has, it runs in the visualiser (Java / C++ / C), no language
  names outside notes. Done for all 320 questions (2026-12-02). Owner
  (2026-12-02): Trees & BST, Graphs, Dynamic programming and Sorting, greedy
  & intervals (Q236-320) have worked answers in Python, JavaScript and Java
  only (WorkedAnswer.languages); in C++ and C those questions show no
  worked-answer panel. Q1-235 have them in every language the question has.
  Found on the way: Q21's starters called sumMultiples(1000), past the
  2,000-step cap for the visualiser; they now use the example (10).
  P2 (Python): done for all 320 questions, all 14 topics (owner on
  2026-11-26: "do for remaining all ... questions"; no per-topic stops). Content in
  src/practice/content/python/<topic>.ts (example, starter, tests, hint ending
  "Like ...", optional forbid rule from the question's "without X"), reference
  solutions only in tests/practice/<topic>.solutions.ts; tests/practice-python
  .spec.ts runs every reference solution and starter through the app's own
  harness (src/practice/harness.py, loaded in the same locked-down Python
  worker as tracer.py): all tests must pass for the solution, the starter must
  run and fail, no integer past 2^53 (JavaScript would round it; use text).
  Harness: strict compare (True is not 1, 2.0 is not 2, a tuple counts as a
  list and is shown as a tuple), forbid rules via Python's tokenizer (quotes
  and comments don't count), 2 s per test and 5 s in all, untraced. Question
  page: example line, a 360 px editor (Home keeps 250 px), Run tests / Visualize
  my code (the visualiser; "New code" comes back to the question) / Hint /
  Start over, a summary pill and each test as Passed / Failed with "should
  give X" and "It gave Y." (or the crash, timeout, missing function; in-place
  questions read "should change argument 1 to [...]" / "Argument 1 became
  [...]."), the
  rule message ("Line 2: This question asks you to find the answer without %.
  Your code uses %."), and "All tests passed. Mark as solved?" [Mark as solved]
  [Not yet] when not yet ticked. Answers live in memory only (a Map, never
  storage): kept while the app is open, gone on reload. Python shows "(coming
  soon)" for questions without content.
- Checked against real compilers (D1, 2026-11-26): tests/golden holds everyday
  Java / C++ / C programs whose expected output comes from real javac/java 21
  and clang (scripts/golden-refresh.sh rebuilds it; avoid library-specific
  orders). StepViz must print exactly the same (tests/golden-java-cpp.spec.ts).
  Wrong results it found and fixed: C/C++ printf / cout / to_string rounding
  is now exact on the binary value with ties to even (printf("%.1f", 0.25)
  is 0.2, %.0f of 2.5 is 2, fixed 0.125 to 2 places is 0.12; %g picks its
  form after rounding; src/runner/numfmt.ts); Java's String.format rounds the
  shortest decimal form half-up (%.1f of 0.15 is 0.2, %.3f of 1.0005 is
  1.001), and %o works; C round() takes halves away from zero (round(-2.5) is
  -3); Java a[i++] = a[i] * 10 works out the array and the position first,
  and a[i++] += 2 / a[i++]++ move i once. C/C++ float is now a real 32-bit
  float (9.99f, float arithmetic rounded like C; printf / cout print its exact
  value). Java byte, short and float stay on Home ("StepViz can't run byte
  numbers (use int) in Java yet.", "float numbers (use double)", "float
  numbers like 1.5f (use double: 1.5)") instead of being treated as int /
  double. Added: Java new String(...), Double.NaN / POSITIVE_INFINITY /
  MAX_VALUE / MIN_VALUE; C++ string find / rfind (string::npos prints
  18446744073709551615), insert, erase, replace, append, push_back, pop_back,
  clear, s[i] = 'x', string(...) / string(n, c); toupper / tolower and
  isdigit / isalpha / isalnum / isspace / isupper / islower / ispunct (glibc's
  answers: isdigit gives 2048, like g++ on Linux); vector insert / erase at
  v.begin() + k; C strcpy / strcat / strncpy (with a "does not fit" crash).
  D2 (second round, 19 more programs: classes, interfaces, switches,
  overflow, collections, printing, references, pointers): no wrong results;
  fixed an interpreter crash (thenComparing(Comparator.naturalOrder()) was
  taken as a key) and added: interfaces declared inside Main, Math.PI / E,
  String.hashCode(), new ClassCastException(...); C++ setw / setfill / left /
  right (setw for the next value only), noboolalpha, char(66) / int(x) /
  double(x), a + 2 and q < a + 5 with an array a, {new Circle(1.5), ...} into a
  vector<Shape*>.
  D3 (JavaScript against node 24): the traced program behaves like node in
  every case checked (closures, this, classes, getters, try/finally, labels,
  destructuring, side effects). console.log now prints exactly like node
  (src/runner/js/inspect.ts, a port of util.inspect / util.format, checked
  against node's own in tests/inspect-jstracer.spec.ts): [ 1, 2, 5, 8 ], { a:
  1, b: [ 1, 2 ] }, [ 1, 'x' ], Map(1) { 'x' => 1 }, long arrays in columns,
  [Object] below depth 2, %s %d %i %f %j %O %%. This replaces the earlier
  "like a beginner expects" form ([1, "x"]); frames keep their short form.
  Known differences on purpose: console.log of an Error prints only "Error:
  boom" (node adds the stack trace); top-level `this` is undefined (strict
  code, like a browser module; node's CommonJS gives {}). tests/golden/js holds
  the programs with node's output.
- C++ pair and unordered containers (C7, 2026-11-26): pair<A, B> (= {1, "a"},
  p(1, "a"), make_pair, p.first / p.second, vector<pair<...>> with {..},
  push_back({..}), emplace_back(a, b)); shown like map entries: pair {first:
  2, second: "b"}; ==, <, ... compare first, then second (and sort uses
  that); "A pair has two parts (first and second), not 3."; "cout can't print
  a pair directly: print its parts, like p.first." Structured bindings in
  range-for over pairs or structs: for (auto [a, b] : v) / for (auto& [a, b]
  : v) (b shows "(same box as v[0].second)"). unordered_map / unordered_set
  follow libstdc++'s hash table step for step, so the order shown in frames
  and walked by loops is g++'s: std::hash (whole numbers are their own hash,
  text through _Hash_bytes, checked against known values), 13 buckets after
  the first insert (an {...} list sizes it first), the prime growth (29, 59,
  127, 257, 541, 1109), and each new key goes first in its bucket or first of
  all. Unsupported: nested pairs, pairs as map values or keys, double or
  struct keys in unordered containers, bucket functions, custom hashes.
- C++ algorithms and containers (C6, 2026-11-26): every sort is libstdc++'s
  std::sort step for step (introsort with median-of-three, heap sort when too
  deep, final insertion sort), so a lambda or the program's operator< is
  called in g++'s order and equal items end up where g++ puts them. Fixed:
  text was sorted with the browser's alphabet ("a" before "B"); it is now by
  character codes like C++ ("B" before "a"). Ranges: v.begin(), v.end() /
  v.begin() + k / a, a + n (arrays). sort with a lambda ([](int a, int b) {
  ... }, also kept in an auto variable), greater<int>() or less<int>();
  reverse (lists and text), accumulate (the start value decides the type),
  count, find, max_element / min_element (*it is the item, it - v.begin() the
  position; the first largest / smallest, like libstdc++), v.begin() /
  v.end(). A lambda call is a small frame "lambda(1, 3)" like Java's. stack,
  queue, priority_queue (and with vector<T>, greater<T>) are shown as lists:
  a stack's top is its end, a queue's front is position 0, a priority_queue
  shows libstdc++'s heap ([4, 1, 3, 1], top first) using push_heap /
  pop_heap step for step. Empty pop / top / front: "The stack is empty, so
  there is nothing to take off its top." / "This is empty, so there is
  nothing to take or look at." Rules: "A queue has no top(): use front() for
  the next item and back() for the last one."; "A stack can't be read by
  position: use top()."; "A stack has no push_back(): it only has push, pop,
  top, size and empty."; "sort needs a lambda here, like [](int a, int b) {
  return a > b; }." Unsupported: pair, unordered_map (next), comparator
  structs, lambdas elsewhere, other algorithms, deque.
- Java collections (J3, 2026-11-26): StringBuilder / StringBuffer (shown as
  its text, sb = "ab3"; changes in place, shared by every variable holding it;
  append / insert / reverse / delete / deleteCharAt / setCharAt / replace /
  setLength are change steps, also chained; equals asks "the same object?";
  "s is a String box, and a StringBuilder is not a String: use .toString() to
  get its text."). Stack (push / pop / peek / empty / search, and all List
  methods), Queue / Deque boxes with LinkedList (a List too) or ArrayDeque
  (both ends; no positions: "An ArrayDeque has no get(...): use its ends
  ..."), PriorityQueue with Java's own heap (printing and for-each show the
  heap order, [1, 2, 3, 5]; a Comparator or compareTo is called in Java's
  order; reverseOrder, lambdas, new PriorityQueue<>(list) heapifies). Frames
  show them as lists, front first. Crash sentences: "The stack is empty, so
  there is nothing to take off its top." / "This is empty, so there is nothing
  to take or look at." (NoSuchElementException without a message; Scanner's
  have one). "Queue is an interface, so new Queue<>() is not allowed: write new
  LinkedList<>()." Lists of lists (List<List<Integer>>, one level) and maps
  with list values (Map<String, List<String>>): rows are shared, not copied;
  "1 is added to the end of g[0]."; m.get(k).add(x) / g.get(0).set(...) are
  change steps of m / g. Map merge / compute / computeIfAbsent /
  computeIfPresent. Any language: a value taken out of a list on the same line
  says so ("We make a box called top and put 2 in it. It is taken off the end
  of st."). Fixed: println of a list variable holding null. Unsupported:
  sets of lists, lists of arrays, deeper nesting, Iterator.
- Exact long numbers (N1, a correctness fix found 2026-11-26): Java long and
  C/C++ long / long long are exact 64-bit whole numbers that wrap like Java
  and g++ (21! in a long prints -4249290049419214848; 9007199254740993L stays
  exact; 1L << 40 is 1099511627776). Kept as plain numbers up to 2^53 and as
  bigints beyond, so nothing else changes. Also: int << long stays an int;
  (int) of a big double stops at the int limits (Java); (long) of a double
  too; Long.MAX_VALUE / MIN_VALUE, Long.parseLong; Math.abs/max/min of longs
  exact; Scanner.nextInt / nextLong of a number too big for the box is an
  InputMismatchException; C++ whole-number literals too big for an int are
  long (10000000000 needs no LL); cin / scanf read big numbers exactly;
  printf %lld, to_string, stol / stoll, abs of long long exact.
- Java streams (ST3): list.stream(), set.stream(), Arrays.stream(array),
  IntStream.range / rangeClosed / of, Stream.of; filter, map, mapToInt,
  mapToDouble, mapToObj, boxed, asDoubleStream, sorted() / sorted(cmp),
  distinct, limit, skip, peek; collect(Collectors.toList() / toSet() /
  joining(...)), toList() (read-only: changing it is an
  UnsupportedOperationException, "This list can only be read: a list from
  toList() can't be changed."), toArray (IntStream), forEach, count, sum,
  average, min, max, reduce, anyMatch / allMatch / noneMatch, findFirst /
  findAny; Optional / OptionalInt / OptionalDouble: get / getAsInt /
  getAsDouble / orElse / orElseThrow / isPresent / isEmpty / ifPresent;
  printed as Optional[3] / Optional.empty. Runs exactly like Java: nothing
  happens until the last call, then each item goes through every step before
  the next one (filter(5), filter(2), map(2), ...); sorted waits for all items
  (TimSort's comparison order); limit, anyMatch and findFirst stop early;
  count() does not run the steps when none of them can change how many items
  there are (Java 9+, so peek is skipped); DoubleStream sums use Java's
  compensated sum. No new screen design: every lambda call is the usual
  "lambda(...)" frame. Empty Optional: "There is no value to get here: the
  stream had no items to give an answer from." Method references of Java's
  own classes now work too: Integer::sum / max / min / compare / parseInt /
  intValue / valueOf, Double::sum / max / min / compare, String::length /
  toUpperCase / toLowerCase / trim / isEmpty / valueOf. Rules: "sum() works on
  a stream of numbers: use mapToInt(x -> x) first."; "An IntStream can't
  collect(...) directly: use boxed() first."; "An OptionalInt gives its value
  with getAsInt()."; "Collectors.joining joins text only: use
  map(String::valueOf) first." Unsupported: streams or Optionals kept in a
  variable, printing a stream, groupingBy and other Collectors, flatMap,
  parallel streams, Stream.iterate / generate.
- Java lambdas (L2): lambdas as values for methods and in Comparator<T>
  variables; method references System.out::println and Student::getScore (the
  program's classes). Uses: list.sort(cmp / null), Collections.sort(list, cmp),
  Arrays.sort(objects, cmp), Collections.max/min(list, cmp), list.forEach,
  removeIf, replaceAll, map.forEach((k, v) -> ...); Comparator.comparing /
  comparingInt / comparingDouble (key lambda or method reference), naturalOrder,
  reverseOrder, .reversed(), .thenComparing(...), cmp.compare(a, b). A lambda
  call is a small frame "lambda(...)" that lists only its own values (it still
  reads the variables around it); an expression lambda gives its value back as
  the return step. Sorting with a rule uses TimSort's order like Comparable.
  Rules: "total can't be changed inside a lambda: a lambda may only read the
  variables around it."; "Arrays.sort with a rule needs an array of objects (like
  String[]), not int[]."; var with a lambda, lambdas elsewhere, other method
  references, Function/Predicate/Runnable types and streams stay unsupported.
- Java switch values and var (SW2): int days = switch (m) { case 2 -> 28; case
  4, 6 -> 30; default -> { ...; yield 31; } }; and the old form (case 1: yield
  "a";). The line with the switch gets its step after the value is known; lines
  inside a block part (and the yield) get their own steps first. A switch that
  gives a value must have a default part ("A switch that gives a value needs a
  default part (default -> ...).") ; yield only inside one. var takes the type of
  its value (var n = 5 is an int box); "var needs a value here, so Java can tell
  its type (var x = ...;)."; "var can't start as null: write the type instead.";
  for (var x : list) works.
- Python and JavaScript classes (PY1): objects show their fields like Java/C++:
  rex = Dog {name: 'Rex', age: 0} (Python objects of the program's classes
  without their own __repr__; an object inside an object: Node {…}; values with
  no objects keep their usual repr). Python: no frame for a class body (the
  class line is a define step); the constructor frame is "Dog.__init__('Rex')"
  with self first (self = Dog {} then filling in); methods "rex.birthday()" (the
  caller's variable holding the object; Dog.birthday() if none). JavaScript: the
  constructor frame is "new Dog("Rex")" and methods "rex.birthday()", both with
  this as the first variable. Sentences: "self.name is set to 'Rex'." (a new
  field) / "self.age changes from 0 to 1." / "The new Dog object is ready: ..."
  / "rex now holds the new Dog object."; obj.field = ... targets the object.
- Java statics (ST1): static variables and constants of any class (static int
  count; static final int MAX = 3;) live in a bottom frame "static" (Main's by
  name, others as Dog.total), under main() like C++'s "Global"; a static written
  with a value shows ? until its line sets it (a step each, before main()
  starts); programs without statics keep main() at the bottom. Used by name in
  their class (and in classes inside Main for Main's), or as Dog.total. main()
  has no return step. Changes to a bottom-frame variable from any frame now read
  like other changes (also C++ globals changed inside functions). Rules: "MAX is
  final, so it can't be given a new value."; "MAX is final, so it needs a value
  here (final ... MAX = ...;)."; private statics; "fields in Main that are not
  static (write static before them)" stays unsupported. Unsupported: static {
  } blocks; statics of other classes are set before main() starts (Java sets them
  on first use; only visible if their value line prints something).
- Sets (S2): Java HashSet (printed in Java's HashMap order), TreeSet (sorted,
  first/last), LinkedHashSet (as added); Set<T> as the box type; add (true if it
  was new), remove, contains, size, isEmpty, clear, addAll / removeAll /
  retainAll / containsAll; new HashSet<>(list or List.of(...)), new
  ArrayList<>(set); for-each (changing the set inside it is a
  ConcurrentModificationException). C++ std::set<int/string/...> (sorted):
  insert, erase, count, contains, find(x) != end(), size, empty, clear,
  range-for. Frames: s = {"pear", "fig"} / {1, 3, 5}. Sentences (all languages,
  Python sets too): ""pear" is added to seen." / ""apple" is taken out of seen."
  / "s does not change: a set holds each value only once." Python's add,
  discard, update, setdefault, popitem now count as changes. Unsupported: sets
  of the program's objects or structs, unordered_set, Set.of.
- C++ inheritance (C5): class Dog : public Animal (one public base; struct bases
  are public by default). Members of all levels (base first): Dog {name: "Rex",
  breed: "Lab"}. The base part is made first, in a frame "Animal::Animal("Rex")"
  shown on the constructor's line: "Dog::Dog("Rex") first runs
  Animal::Animal("Rex") to set up the Animal part of the object." (: Animal(n) in
  the member list, or the base's constructor without values). virtual / override
  / pure virtual (= 0): through a pointer or reference (and inside methods) a
  virtual method uses the object's own class; otherwise the variable's type
  decides (a->plain() on a Dog in an Animal* runs Animal's plain()). Animal::x()
  calls the base version. Copying a Dog into an Animal keeps only the Animal part
  (slicing: copy = Base {a: 1}). protected works; empty destructors (virtual
  ~Animal() {}) are allowed. vector<Animal*> / vector<int*>, for (Animal* a :
  pets), delete through a base pointer. Rules: "Animal has a pure virtual method
  (sound() = 0), so you can't make an Animal itself: make one of the classes
  built on it."; "name is protected in Animal, so only code inside Animal and the
  classes built on it can use it."; "p is an A pointer, and A has no member y.";
  "A has no constructor that takes no values, so B's constructor must call
  A(...) in its member list."; "secret is private in A, so B can't use it (make it
  protected)." Unsupported: private/protected inheritance, several bases,
  destructors with code, a member with the same name as one in the base, {...}
  for a struct built on another, dynamic_cast.
- Pointers and maps (P1, my call): a pointer shows "p = points to x", "points to x
  in main()" when x is in another frame, "points to local in f() (gone)" after
  its block or function ended, "nullptr". Call labels show &x: "addOne(&x)".
  Crashes: "This pointer is nullptr, so it points to nothing." / "This pointer
  points to a box that no longer exists." (StepViz stops where real C++ gives
  garbage). cout << p prints a made-up address 0x7ffc.... Texts: "We make a
  pointer called p. It points to x." / "p now points to y instead of x." / "The
  box p points to, x in main(), changes from 1 to 2." / "Through the pointer pa,
  a changes from ... to ...". Rules: "p is a double* box, so it can't hold points
  to x."; "pa is a pointer: use -> to reach its member, like pa->x."
  P2: pointers into lists: int* p = a (a list used as a pointer: points to a[0];
  call labels sum(&a[0], 4)), p++, p += 2, *(p - 1), p[i], q - p, p < q; one past
  the end may be pointed to, reading there is "This position is outside the
  list." Moving a pointer to a plain variable stays unsupported. new / delete:
  boxes made with new have no name, so the text shows the value: "points to new
  int (5)", "points to new Point {x: 1, y: 2}", "points to item 0 of new int[3]
  [0, 0, 0]". delete: "The box q points to (new int) is deleted. q still points
  there, but the box no longer exists." / "The list arr points to (new int[3]) is
  deleted. ..."; use after delete = Dangling crash; "This box was already
  deleted, so it can't be deleted again."; "delete only works on a pointer that
  new gave back."; delete vs delete[] mismatch stays on Home ("a points to a list
  made with new[]: use delete[] a."). Through pointers: "The box q points to (new
  int) changes from 5 to 6." / "Through arr, item 1 of new int[3] changes from 0
  to 7." / "The box p points to, a[1], changes from 2 to 20." Unsupported:
  pointers to pointers, char* text, placement new, malloc/free, memory-leak
  warnings.
  std::map: m = {"Ali": 1, "Sam": 3} in key order; m[k] adds a missing key with
  0/""/empty struct like C++ (reading too); at() throws out_of_range ("map::at");
  find(k) != m.end() works, other iterator use does not; range-for with [k, v]
  (v "(same box as m["Ali"])" with &) or kv.first/kv.second (shown as pair
  {first: ..., second: ...}). Map and dictionary texts (C++ maps, Python dicts)
  read key by key: "m gets a new key "Sam" with the value 1." / "m["Sam"]
  changes from 1 to 3." / ""Ali" is taken out of m." / "m is emptied: it has no
  keys now." Python del d[k] / del a[i] now counts as a change. unordered_map
  stays on Home ("unordered_map (map works)").
- Tables (G1): a 2-D array is an array of rows, shown g = [[1, 2], [3, 4]] (C
  char tables as ["Sam", "Bo", ""]). Java: new int[2][3], new int[2][] (rows null),
  {{...}}, rows of different lengths, Arrays.deepToString; println of a missing
  row prints null. C/C++: int g[2][3] = {{1}, {4}} (missing items 0; no {...}:
  "no value yet"), every size after the first must be written, tables passed to
  functions (not copied), scanf("%s", names[2]). vector<vector<int>>, vector<int>
  v(n) / v(n, value), vector<int>(4, 0) as a value, push_back of rows (copied),
  resize. Texts: "g[1][2] changes from 0 to 9." / "Row 1 of g: position 2 was 0
  and is now 9." Unsupported: tables of structs (C/C++), sorting a list of lists.
- Java maps (H1): HashMap, TreeMap, LinkedHashMap (Map<K, V> as the box type,
  Map.Entry<K, V>). Printing follows Java exactly: HashMap in hash-bucket order
  (String.hashCode, (h ^ h>>>16) & (size-1), table 16 doubling past 3/4 full),
  TreeMap by key, LinkedHashMap as put in: {banana=2, apple=1, cherry=3}. Frames:
  m = {"banana": 2, "apple": 1} (same order), so the map sentences apply. put,
  get (null when missing: int n = m.get("x") is a NullPointerException, like
  Java), getOrDefault, containsKey, containsValue, remove, size, isEmpty, clear,
  putIfAbsent, keySet/values/entrySet (for-each; changing the map inside is a
  ConcurrentModificationException), getKey/getValue/setValue, firstKey/lastKey
  (TreeMap). Rules: "A Map holds objects, not int values: write Integer instead
  of int."; "A map can't be walked directly: use m.keySet(), .values() or
  .entrySet()." Unsupported: maps of lists, keys of the program's own classes,
  merge/compute (lambdas), HashSet.
- List changes read item by item in every language: "nums[0] changes from 5 to 2.",
  "3 is added to the end of squares.", "4 is taken off the end of squares.",
  "7 is put in at position 1 of xs.", "1 is taken out of xs at position 0.",
  "xs is emptied: it has no items now." List methods (append, push, pop, sort...)
  count as changes (assign kind).
- Maximize / minimize the code panel (PM1, 2026-12-02, owner's brief):
  icon-only controls (src/components/PanelIcons.tsx, inline SVG in
  currentColor): full screen (corner arrows out / in, bottom-right of the
  code area, see-through until hover or focus, tooltip "Full screen (f)" /
  "Exit full screen (f)") and a chevron in the panel header ("Minimize the
  code" / "Show the code"). 44 x 44 px (the spec's touch minimum, above the
  brief's 40). F toggles full screen when not typing (editor, fields), Esc
  exits. Remembered per screen (stepviz.panel.home / step / practice).
  Owner's choices: Home full screen = the whole editor card over the page
  (examples and Visualize my code stay at its bottom); Practice = the editor
  with Run tests, Visualize, hint and results; step view = code at full
  width, call stack / list hidden, explanation and controls stay; minimized
  = header bar only (step view: the call stack / list gets the full width;
  a quiz "Which line runs next?" opens the panel again). Phones: the step
  view gets a slim row with both icons (Screen 4 shows no CODE heading);
  full screen fits without overflow. The minimap and line numbers follow.
  Tests: tests/panel-app.spec.ts.
- Learn TypeScript (LT, owner's brief 2026-12-04; plan in docs/learn-typescript-plan.md,
  mockups docs/new-mockups/1-landing.png ... 5-mobile-lesson.png). A course of 12
  modules in 4 stages, then a Senior Interview Challenge (120 MCQs). Phased: stop
  after each phase for the owner's "continue". Hash routes #/learn/typescript/...
  (src/learn/ts/route.ts), its own lazy chunk (Home does not download it). Content
  only in src/learn/ts/ data files; every snippet and every claimed type is checked
  with the real TypeScript compiler in tests (tests/learnts/compiler.ts). Phase 1
  (done): nav item "Learn TypeScript" (now "Learn", see LP) + NEW badge between Examples and How it
  works (SiteHeader page 'learn-typescript'), landing page (hero, a still step card
  "Generics, step 4 of 5" whose types the compiler confirms: not interactive, as
  the Home preview was rejected; stats counted from the data and hidden while 0;
  the 4-stage path with the 12 modules, completed ones with a check; the dark
  interview panel), progress storage (src/learn/ts/progress.ts, versioned, every
  read and write in try/catch, last 50 results), unbuilt parts say "This part of
  the course is being written and arrives soon." Stage label colors are tokens
  --color-stage-1..4 (each at least 6:1). Owner's fix: the hero's two buttons
  side by side (the mockup stacks them), a closer learning path.
  Phase 2 (done): the lesson template (src/screens/Learn/Lesson.tsx, mockups 2
  and 5) and Module 1 (src/learn/ts/lessons/m01-foundations.ts: Setup, tsconfig,
  Basic types, any / unknown / never, Inference, null and undefined). Content model
  in src/learn/ts/types.ts (`backticks` mark code in any text). A lesson: module
  list (done = check, current = filled), breadcrumb, "Module 1: Foundations",
  lesson tabs, "In plain English", "Real-life comparison: ...", extra blocks
  (terminal / tsconfig.json), "Step through it" (the code with line numbers and the
  running line as a .code-area, "What happens:" with aria-live, boxes "name · type /
  value / printed", Back / Next step / Auto-play via usePlayback), "Mistakes people
  make" (Avoid / Better), Recap, "Interviewers love this topic" + "Take the
  Foundations quiz" (Phase 3), Previous / Next (lessons, then across written
  modules). Seeing every lesson of a module completes it. Phones: "Module 1 of 12 ·
  Foundations", "Lesson 5 of 6" bar, tabs scroll sideways, Up next, a fixed Back /
  Next step bar at the bottom. Checks (tests/learnts-content.spec.ts): the step
  code compiles (strict); type boxes equal the compiler's type for that name on
  that line; value and output boxes equal StepViz's own JavaScript tracer after the
  line runs (types blanked with ts-blank-space); each Avoid fails with its stated
  TS error code (or compiles when it is "a bad idea, not an error"); each Better
  compiles; tsconfig blocks are real options; a guard test shows a wrong type,
  value or error code is caught. The compiler helper caches the library files
  (a lesson check is about 7 ms). Tests: tests/learnts-content.spec.ts,
  tests/learnts-app.spec.ts, tests/learnts-lesson-app.spec.ts.
  Phase 3 (done): quiz engine src/learn/ts/quiz.ts (pure; seeded draws: mock = up to
  5 per module, mixed, 90 min for 60 in proportion (min 2); module quiz = 8 of the
  module; levels: 80%+ Strong, 50%+ Review, else Weak; verdict "Senior-ready" /
  "Almost senior-ready" (70%+) / "Not senior-ready yet" with the points still needed
  (80% of 60 is 48, so 47/60 is 1 point under: the mockup's "2 points" was off);
  study next = up to 3 weakest modules below 80%; retake weak topics = every bank
  question of those modules). Session (one at a time) in stepviz.learnts.session.v1,
  checked on load; finished tests add a score-only record to stepviz.learnts.v1.
  Screens (src/screens/Learn/Quiz.tsx, mockups 3 and 4): start page (Timed mock /
  Practice mode / One sample question, resume or discard a test in progress, recent
  results, a note while the bank is incomplete), #/learn/typescript/quiz/<slug> intro,
  #/learn/typescript/interview/new/<mock|practice|sample> (landing buttons; asks before
  replacing a test in progress), the question page with its own dark bar (Exit test,
  mode, Question n of N, timer: countdown in a mock, elapsed otherwise; time up
  finishes the test), tags, prompt, code, options as real radio inputs (A-D), Check
  answer (not in a mock), explanations for all four options, "Correct answer" / "Your
  answer" with icons, "Learn it" lesson link, Flag for review (aria-pressed), Skip,
  Next / Finish (unanswered: asked in the page, no browser dialog), navigator
  (answered = filled, flagged = ⚑, current = thick border + aria-current, labels say
  the state); results (ring, verdict, target pill, score by topic with Strong /
  Review / Weak words, study next, missed questions with You / Correct / why / why
  not, See all, Review all answers, Retake weak topics). Questions: model in
  src/learn/ts/types.ts (4 options, an explanation for each, the right one starts
  "Right.", lesson link, compiler checks); Module 1's 10 written
  (src/learn/ts/questions/m01-foundations.ts). tests/learnts-questions.spec.ts compiles
  every snippet (exact error codes) and every check (with Equal / Expect type tests and
  per-check options such as noUncheckedIndexedAccess), and keeps right answers spread
  across A-D. Tests: tests/learnts-quiz.spec.ts (engine), tests/learnts-quiz-app.spec.ts.
  Phase 4 (done): Modules 2-12 written, 6 lessons each (72 lessons in all), in
  src/learn/ts/lessons/m02-...m12-*.ts. Dev dependencies added for checking only, never
  bundled (owner's approval): zod, @types/express, @types/jest (React and Playwright
  types were already there). Content model additions: per-lesson `tsx`, `options`
  (compiler options in tsconfig form, e.g. jsx, lib ESNext for using, types jest,
  verbatimModuleSyntax, isolatedModules, erasableSyntaxOnly), `runs: false` for code the
  tracer cannot run (package imports, JSX, decorators, using: those steps show
  compiler-checked types only, never values); per-mistake `options`; extra blocks
  `ts` / `dts` (compiled; dts as a declaration file); box kinds `type-arg` (what T
  became at the call on that line, via getTypeArgumentsForResolvedSignature, or the
  made object's type arguments for new) and `param` (a parameter's instantiated type);
  type-box flags `expand` (show a type alias's definition) and `shape` (resolved
  properties of a mapped type such as Partial<Post>). Checks: soft assertions report
  every mismatch per module; `note` boxes are not allowed (every box is checked); no
  value may be cut short by the tracer ("…"); the compiler helper compiles inside the
  project (packages resolve) and includes declaration diagnostics when `declaration`
  is on. The checks caught real content errors while writing: wrong error codes
  (TS2820, TS2614, TS7053, TS1270...), `typeof Dog` vs `Dog`, a false claim about
  const type parameters with mutable constraints (TS 5.9 accepts it), a false claim
  about .d.ts emit of local classes; both replaced with true ones. Lesson page: steps
  may have no boxes; code wider than 44 characters is stacked above the explanation
  (desktop), so no lesson's code is cut off (a test opens all 72). Course chunk
  LearnTs: 255 kB JS (73 kB gzip) + 29 kB CSS, loaded only on #/learn/typescript.
  Phase 5 (done): the bank has 120 questions, 10 per module
  (src/learn/ts/questions/m01-...m12-*.ts): code reading, debugging, trade-offs and
  best practice at senior / staff level (Module 9's first is the mockup's payment
  question). Every snippet compiles with its exact error codes; every question except
  trade-offs (9 of them, documented behaviour with no compilable fact) has compiler
  checks that prove the right option, many also ruling out wrong ones; question checks
  may set compiler options, `tsx`, and `output` (run in StepViz's tracer, e.g. what
  JSON.stringify prints for private vs #private). The checks corrected several drafts:
  merged interface overloads keep declaration order here (so ReturnType gave number,
  not string), `out T` with a method-syntax setter is not an error (bivariant methods;
  the question now uses a function property and says so), TypeScript 5.8+ reports a
  conditional-return error once per ternary branch, and about ten error codes. Tests:
  every question compiles as stated; 120 in all, 10 per module, every kind, both
  levels, a full 60-question mock; right answers spread over A-D.
  Phase 6 (done): phones: the lesson's step-through comes first (mockup 5), so the fixed
  Back / Next bar controls what is on screen; its heading and step count stack; wide code
  scrolls inside its panel with a visible scrollbar and the running-line highlight
  spanning the line; the question navigator is a folded <details> "Question navigator ·
  N of 60 answered, F flagged"; long inline code may break (overflow-wrap) and the
  question column may shrink (min-width 0), so no question makes the page wider than
  390 px (a test opens all 120 on a phone). Fixed on the way (all sizes): inline code in
  quiz options was laid out as separate blocks. Accessibility audit in
  tests/learnts-a11y-app.spec.ts, no new dependency: on every course screen (landing,
  lessons incl. React, interview start, module quiz intro, a question before and after
  checking, results and all answers) at desktop and phone width, every visible text's
  contrast against its layered real background is at least 4.5:1 (3:1 large text),
  every button / link / field has a name, one h1, 44 px targets on phones; a guard test
  proves the audit catches faint text, a nameless button and a small target. Keyboard
  tests: a question answered, checked and left by keyboard with visible focus rings;
  lesson steps and tabs by keyboard, the heading takes focus on a new lesson.
- Learn Python and the course framework (LP, owner's brief 2026-12-04; plan in
  docs/learn-python-plan.md; mockups docs/new-mockups/py-1-hub.png ... py-4-interview-question.png,
  results and phones reuse docs/mockups/4-results.png and 5-mobile-lesson.png; docs/mockups holds
  the older designs). "Share, do not copy": one framework for every course. Phase 1 (done): the
  framework in src/learn/framework/ (types: CourseMeta + base lesson / question shapes; route:
  #/learn hub and #/learn/<course>/... for any course; progress: storage by key, every read and write
  in try/catch; quiz: the engine, with createQuiz(meta) for the parts that need a course's modules /
  session key; interview: INTERVIEW; course: defineCourse), src/learn/courses.ts (main bundle: the
  course list with meta only, parseLearnAddress), each course in src/learn/<course>/ (meta.ts,
  curriculum, content, LearnTsCourse.ts = its own download). The TypeScript files route.ts,
  progress.ts and quiz.ts are thin bindings, so its tests run unchanged. Shared screens moved to
  src/screens/Learn/ (Learn.tsx: hub, landing, router, course loader; Lesson.tsx; Quiz.tsx) and
  read the course from CourseContext; the hub downloads no course content. Nav: "Learn TypeScript"
  became "Learn" (NEW badge kept) to the hub #/learn, current on the hub and every course page.
  Hub (py-1-hub.png): "Learn", a card per course (title links to the course's landing page; badge
  New / In progress / Completed; text, code, chips, "N of 12 modules complete", "Start Module 1" /
  "Continue: Module 5, Generics" (first module not completed) / when all done "Senior Interview
  Challenge"; "Senior Interview Challenge →"), and "More courses are on the way" with "Suggest a
  course" (Coming soon, like Sign in). Python's curriculum (src/learn/py/curriculum.ts) uses the
  mockup's names (6 "Modules and the standard library", 7 "Iterators, generators, decorators");
  #/learn/python shows "being written" until Phase 2. Tests: tests/learn-framework.spec.ts,
  tests/learn-hub-app.spec.ts; the accessibility audit covers the hub.
  Phase 2 (done): Python landing (py-2-landing.png: "Learn Python the way it actually runs.", the
  Decorators card, values checked by real Python stopping at its running line) and Module 1, Python
  basics (src/learn/py/lessons/m01-python-basics.ts: Setup, Variables, Numbers, Strings, Input and
  output, Truthiness and None). Content model src/learn/py/types.ts: runnable lessons have no
  hand-written steps; `npm run learnpy` records each run with StepViz's own tracer (Pyodide) into
  src/learn/py/lessons/traces.json (a test fails when stale); src/learn/py/steps.ts turns it into
  steps (author `notes` per step, else the rule-based explainer; boxes = the running frame's new or
  changed variables, then what the step printed; no type label on boxes). `runs: false` lessons carry
  hand-written steps. Real CPython 3.12+ (tests/learnpy/python.ts + check.py, PYTHONHASHSEED=0, input()
  echoed like the tracer) runs every lesson (same output as StepViz), every mistake (Avoid raises /
  prints what it says, Better prints what it says) and the landing card; skipped locally without
  python3, required in CI (.github/workflows/learn-python.yml, Python 3.12). Headings use the module
  name like TypeScript (not the mockup's lesson name). Python's quiz and challenge pages say "being
  written" until it has questions. LearnPyCourse is its own chunk. Tests: tests/learnpy-content.spec.ts,
  tests/learnpy-app.spec.ts; the accessibility audit covers the Python landing and lessons.
  Phase 3 (done): the shared quiz screens with Python's bank. Question model in src/learn/py/types.ts
  (PyQuestion: kinds output-prediction / debugging / trade-off / performance / best-practice, senior /
  staff; the snippet's codeOutput / codeRaises (codeInputs for input()) and `checks` (code + output or
  raises) are run with real CPython 3.12+; only trade-offs may have no check; the right option's
  explanation starts "Right."). Module 1's 10 questions in src/learn/py/questions/m01-python-basics.ts
  (no version-dependent answers: sum() of floats changed in 3.12, so the float question uses a +=
  loop). Tests: tests/learnpy-questions.spec.ts (rules, engine with the Python bank, real Python, a
  guard), tests/learnpy-quiz-app.spec.ts (practice, mock, results, module quiz, storage apart from
  TypeScript's, blocked storage, every question on a phone); CI runs both content specs. Fixed in
  the framework on the way: switching course handed the previous course's content to the new
  course's screens for one render (a TypeScript test showed on Python's start page); the course
  screens now remount per course. With storage blocked a started test now works for the visit
  (kept in memory; before, the question page said "No test in progress").
  Phase 4 (done): Modules 2-12 written, 6 lessons each (72 in all), src/learn/py/lessons/m02-...m12-*.ts
  (Module 7 lesson 4 is the mockup's decorators lesson and mistakes). Runnable lessons are recorded
  from StepViz's tracer; threads, processes, asyncio, files, logging and third-party tools (pytest,
  Playwright, FastAPI, pandas, build, CI) are `runs: false` with hand-written steps, and real CPython
  runs their code in an empty temporary folder (tests/learnpy/check.py: one folder per job, logging
  reset between jobs) or compiles it when it needs a package (output ''). Every mistake runs with
  real Python except 3 marked `compileOnly` (Playwright, FastAPI, pandas code; allowed only in
  lessons that do not run). Content additions: `lineNotes` (words for the first step on a line),
  lesson-only clearer words for lines the explainer leaves generic (imports, decorator lines,
  match / case, comprehension rounds; src/learn/py/steps.ts lessonWords), boxes compared with the
  same frame's previous step (a call step shows all its new frame's values; functions and classes
  hidden when nothing changed), memory addresses dropped from recordings, Pyodide in the tests uses
  PYTHONHASHSEED=0 like the app's worker (hash values in recordings were changing between runs).
  The checks caught content errors while writing (fib(6) has 4 cache hits, not 5; 10 * 1.1 == 11.0
  is True; a set's order happened to match). Fixes found on the way, all with tests: the Python
  tracer no longer steps into Python 3.14's hidden __annotate__ functions (a dataclass lesson showed
  steps on line 1132); a call made by library code (contextlib running a generator) is shown on the
  program's own line; the explainer says "the class Dog" for class definitions (it said "the function
  Dog"); lesson tabs of lessons already seen widened the page on phones in both courses (their
  visually hidden "(seen)" escaped the tab strip; .lesson-tab is now position: relative). Course chunk
  LearnPyCourse 367 kB (90 kB gzip). Tests: every lesson of every module opens at desktop and phone
  width (tests/learnpy-app.spec.ts); the audit covers a decorators lesson and a hand-written one.
  Known: practice-c Q286 (coinChange) takes 1.6 s of its 2 s per-test limit, so it can time out when
  the full suite loads the CPU; it passes alone.
  Phase 5 (done): the bank has 120 questions, 10 per module (src/learn/py/questions/m01-...m12-*.ts):
  output prediction 38, debugging 35, best practice 24, trade-off 17, performance 6; senior 80, staff
  40; right answers A 33 / B 31 / C 28 / D 28. Classic senior topics covered: mutable defaults, late
  binding, scope, MRO and cooperative super, `__eq__` / `__hash__`, descriptors and lookup order,
  `__slots__`, generator exhaustion and laziness, copy semantics, hashing and equality (1 / True /
  1.0 keys, NaN in containers), import caching and cycles, the GIL, races, asyncio pitfalls
  (un-awaited coroutines, blocking calls, fire-and-forget tasks), security (SQL / shell / pickle /
  log injection, secrets, password hashing). Every snippet's stated output or exception and every
  check behind an answer runs with real CPython (snippets that import write their own module files
  into the temporary folder); only trade-offs may have no check (10 of 17 have none). Proven with
  the standard library where the topic is a package (unittest.mock for pytest-style questions,
  asyncio for FastAPI, sqlite3 for SQL). Version care: explanations that name versions say so
  (batched 3.12+, StrEnum 3.11+, asyncio.timeout / TaskGroup 3.11+, PEP 686 planned for 3.15); a
  check reading module `__annotations__` was replaced (3.14 makes them lazy). Fixed a wrong lint
  citation while checking (un-awaited coroutines: mypy unused-coroutine, not ruff RUF006). The mock
  is now a full 60 questions in 90 minutes. Tests: tests/learnpy-questions.spec.ts (full-bank test),
  tests/learnpy-quiz-app.spec.ts (every question at phone width, checked; module quizzes).
  Phase 6 (done): phone and accessibility pass. Phone review of the longest Python screens found and
  fixed (both courses, shared screens): the module quiz button cut off long module names ("Take the
  Iterators, generators, decorators quiz"; it now wraps inside the button); Avoid / Better and
  terminal / config blocks wrapped long lines, breaking Python's indentation, against the owner's
  long-lines rule (CL1), so they now never wrap, scroll sideways with a thin always-visible scrollbar,
  and are keyboard-focusable with a name ("Avoid: <title>", the block's label) so arrow keys scroll
  them. The audit helpers moved to tests/learn/audit.ts (shared); tests/learnpy-a11y-app.spec.ts
  audits, at desktop and phone width, the hub, the landing page, the last lesson of every module, the
  interview start, a module quiz intro, a question before and after checking, results, all answers
  and the clear-results dialog; keyboard tests answer a question and finish / unfinish a lesson with
  the keyboard (focus ring, announcement); tests prove code blocks never wrap and scroll by keyboard,
  and the quiz button fits. Learn Python is complete: 12 modules, 72 lessons, 120 questions.
- Progress you control (LPR, owner's bug report 2026-12-04: the hub showed Python "Completed, 12 of 12"
  with no module button, and TypeScript "0 of 12" with "Continue: Module 1"). Root cause, from the
  stored data: opening a lesson marked it seen, and opening every lesson of a module completed it, so
  clicking through Python's 72 lesson tabs completed all 12 modules; "started" counted any seen
  lesson or quiz result; the count added up every stored key without checking the course's own
  modules. Not a shared key, an empty list or test data. Now (src/learn/framework/progress.ts):
  completion only by the student: "Mark lesson as finished" / "Mark as not finished" on each lesson,
  "Mark module complete" / "Mark as not complete" on each module page and (for completed modules) in
  the landing page's path; a module is complete when every lesson is finished or it was marked.
  Opening a lesson marks nothing. Unmarking a module also unfinishes its lessons; unfinishing a lesson
  of a marked module removes the mark. Status (courseStatus, pure): counts only the course's modules
  with content (CourseMeta.lessonCounts, main bundle, checked against the content); modules without
  content show "Coming soon"; started = a lesson finished or a module complete (quiz results do not
  count); Completed only when every module has content and all are complete. Badges "Not started" /
  "In progress" / "Completed"; one primary button: "Start Module 1" / "Continue: Module X, <name>"
  (first unfinished) / "Review course" (Module 1), plus the challenge link. Bars have no fill at 0.
  Data: version 1 gains `finished`; old `completed` marks still count (no data loss; Python data made
  by the old rule stays until reset). Each course card: "Reset progress" opens a confirm dialog
  (src/screens/Learn/Confirm.tsx: native modal <dialog>, Tab cycles inside, Escape closes, focus
  returns to the opener, or the page heading if it is gone) "Reset all <course> progress? This cannot
  be undone." with "Keep my quiz history" (unchecked) and Cancel / Reset; reset clears that course's
  lessons and modules, and unless kept its results and test in progress. Results page: "Clear my
  results" (confirmed) deletes that course's saved attempts. Every view updates at once (an in-page
  event per key, plus the storage event for other tabs); with storage blocked progress is kept in
  memory. Each action is announced (visually hidden role=status: "TypeScript progress reset.").
  Tests: tests/learn-progress.spec.ts (rules), tests/learn-progress-app.spec.ts (screens), updated
  hub / lesson tests, the audit covers the new controls and the dialog. Also fixed a flaky TypeScript
  results test (it expected Foundations first under Study next; the one right answer can be in
  Foundations, so a 0/5 module comes first).
- Run (RN1, 2026-12-02, owner's brief): run the code for its output only, no
  steps. Home: a secondary "Run" button (outline, play icon) beside the main
  "Visualize my code"; worked answers: "Run this answer" beside "Visualize this
  answer" (also for answers too long to visualise). Ctrl+Enter / Cmd+Enter runs
  from the editor (CodeEditor onRun, before the default Mod-Enter); the
  tooltip says "Run: show only the output, no steps (Ctrl+Enter)". While it
  runs the button is "Stop" (ends the worker at once; Python's Pyodide worker
  then reloads in the background). Same sandbox, no second path: each worker
  got an "exec" message built on the untraced code Practice already uses for
  tests (Python execute() in harness.py with the tracer's _safe_builtins and
  lockdown; JavaScript execJs in jsHarness.ts with the time ticks, shadowed
  names and lockDown; Java runJavaQuiet / C++ and C runCppQuiet, now with the
  typed input); TypeScript type-checks first, then runs as JavaScript
  (src/runner/execute.ts). The 5-second limit and watchdog stay; the 2,000-step
  cap does not apply (nothing is recorded). Home's Run uses the same check and
  input box as Visualize (the box appears, "type it in the box below, then
  press Run again"). Output panel (src/components/RunOutput.tsx), directly under
  the code, a code area (light / dark): "Output" + Clear, what was printed
  (input prompts and typed lines too), "The program finished and printed
  nothing.", errors in an "Error" box (icon + the word, error colors) with
  "Line N: <the visualiser's plain-English sentence>" and the raw message;
  "Stopped after 5 seconds. Your program may be in an endless loop."; "Stopped:
  a function kept calling itself too many times. ..."; "Stopped." after Stop.
  Phones (owner's report: Run "keeps showing Running" on mobile): the first
  Python run waits for Pyodide (about 6.4 MB compressed: 15 s on an emulated
  phone, 4x slower CPU and 4 Mbit/s; then 0.07 s per run). While it loads the
  panel says "Loading Python… This happens once per visit; on a phone it can
  take up to a minute." with a seconds counter from 2 s ("Running… (3 s)"
  otherwise), Stop works, and waiting for the load has its own limit
  (MAX_LOAD_SECONDS = 120): "Python could not load on this device. Check the
  internet connection, then press Run again." (before, a load that never
  finished left Run waiting for ever). JavaScript 0.8 s, Java / C++ 1.8 s on
  the same emulated phone. Nothing stored or sent. No "Visualize this" link in the panel (optional in
  the brief; Visualize is right beside Run). Tests: tests/run-app.spec.ts (each
  of the six languages: print, syntax error with its line, endless loop; Run
  this answer in each; input, no step cap, crash text, Clear, Stop,
  Ctrl+Enter, theme, phone).
- Worked answers in the shared editor (WA1, 2026-12-02, owner's brief; replaces
  CL1's sideways scrolling for worked answers): the "The answer in <language>,
  line by line" block is the same CodeEditor as Home / Practice (no second
  copy), with new options readOnly (aria-readonly, typing changes nothing),
  wrap (EditorView.lineWrapping + a hanging indent: a wrapped line continues 2
  characters in from its own indent, and its number shows once) and corner
  (false: no corner icons). A slim bar at the top right of the block has the
  same CodeThemeIcon (one shared stepviz.codeTheme setting: switching in the
  answer switches the editors, and back) and MaximizeIcon ("Full screen (f)" /
  "Exit full screen (f)"). Full screen: the whole answer over the page, titled
  "Worked answer in Python", scrolling up and down only; Esc closes it; it is
  not remembered and F stays with "Your code" (usePanelMode('answer', {
  remember: false, fKey: false })). No sideways scrolling in answers at any
  width; CL1's 70-character comment split stays. The step view keeps CL1's
  sideways scrolling, the editors their gutter. Known cost: like every
  CodeMirror editor it puts only the lines near the screen into the page, so
  the browser's own find (Ctrl+F) misses answer lines far off screen until
  scrolled near (copying a selection still copies everything). Tests:
  tests/answer-editor-app.spec.ts, tests/answer-scroll-app.spec.ts.
- Long code lines (CL1, 2026-12-02, owner's report: Q2's worked-answer comment
  was cut off at "droppe"). The blocks already scrolled, but macOS hides
  scrollbars, so it looked clipped. Now: code lines are never wrapped;
  worked answers and the step view's code scroll sideways with an
  always-visible thin scrollbar (::-webkit-scrollbar, scrollbar-color in
  Firefox; also on the editor's .cm-scroller), a fade at the right edge
  while there is more (.code-scroll--more, src/hooks/useMoreRight.ts), room
  after the longest line, and line numbers that stay on the left (sticky;
  in the step view the running line's number keeps the highlight color and
  its 4 px bar, and the highlight spans the widest line). The editor already
  kept its gutter. Worked-answer comments longer than 70 characters
  (MAX_COMMENT) are cut over comment lines of their own at the same indent,
  above the code they explain (src/practice/answers/comments.ts, applied in
  answerCode; a finder that skips strings, template text and block
  comments): 123 of 1,633 answer programs. Only comments move: tests/
  answer-comments.spec.ts checks every program without comments is
  unchanged and every comment is at most 70 characters; the answers' own
  tests still run in tests/practice-answers.spec.ts. Tests:
  tests/answer-scroll-app.spec.ts (Q2 at desktop and phone width, the step
  view, the editor).
- Home live preview: TRIED AND REJECTED (2026-12-02). A small interactive
  Factorial preview (docs/new-mockups/"Home live preview@1x.png") replaced the
  three "What you will see" cards in e7796a9; the owner tested it and decided
  it confuses visitors because it looks like a second editor next to the real
  one. Reverted the same day; the spec's three text cards are back. Do not
  re-add a live / interactive preview on Home.
- Practice progress (PP1, 2026-12-02, owner's brief from docs/new-mockups/"Practice
  continue, backup, filters@1x.png"; "NEW" pills not built). stepviz.practice.v1
  now also holds bookmarks, opened questions and the last question + language
  (src/practice/progress.ts; old data with only ticks still loads). Answer code
  is still never stored (it never was), so the continue card says "Last used
  language: Java" without the mockup's "your code is saved". Practice home: a
  top row of the progress card and "Continue where you left off" (accent
  border: "Basics & math · Q3 · Easy", the title, "Last used language: Java",
  "Resume Q3 →" opening #/practice/q/3?lang=java; before any question is
  opened, "Pick a topic to start."). The progress card has the backup part
  (src/screens/Practice/BackupPanel.tsx, src/practice/backup.ts): "Export
  progress" saves stepviz-progress-YYYY-MM-DD.json ({app: "StepViz", kind:
  "practice-progress", version: 1, exported, solved {id: day}, bookmarks {id:
  true}, opened {id: true}, lastQuestion, lastLanguage}); "Import progress"
  checks the file (100 kB at most, valid JSON, app / kind / version 1, no other
  keys, ids 1-320 only, days as YYYY-MM-DD, true only, a known language) and
  shows "This file has 12 solved, 3 bookmarks: replace or merge?" with Replace
  / Merge / Cancel (merge keeps everything from both; a tick keeps this
  device's day; the last question stays this device's). A bad file: "This file
  is not a StepViz progress backup, or it is damaged. Nothing was changed."
  (also "... too big ..." and "... made by a newer StepViz ..."). Question
  lists: a Language select (Any language, Python, JavaScript, Java, C++, C, as
  the owner listed: C shows the 145 questions with C content; the others have
  all 320; TypeScript is not in the owner's list), "Bookmarked only" next to
  Hide solved (URL in=c / bm=1), a star at the end of each row ("Bookmark Q4" /
  "Remove bookmark Q4", outline off / filled on in #7A5B00, 44 x 44), and "In
  progress" after the title of a question opened but not ticked. Tests:
  tests/practice-progress-app.spec.ts.
- Shared header (HD1, 2026-12-02, owner's brief from docs/new-mockups/"Practice
  continue, backup, filters@1x.png"; its "NEW ·" pills are mockup notes, not
  built): one component, src/components/SiteHeader.tsx, on Home, How it works
  and every Practice screen (home, all questions, topic, question page). Logo
  + StepViz is a link to Home ("StepViz home"); then Practice, Examples, How
  it works and Sign in (still the "Coming soon" note, as before). The current
  page's link is purple, bold, with a 3 px underline and aria-current="page"
  (Home has none: the logo is its link). Examples is not a page: on Home it
  scrolls to the example chips and focuses the first one (as before); from
  another page it opens Home and goes to the chips. Phones (below 900 px):
  logo + a ⋮ "Menu" button (the step view's menu pattern) with the four
  items; Esc or a click outside closes it. Replaced: Practice's Home |
  Practice tabs, How it works' "Back to home screen" link, and Home's
  phone-only "How it works" link at the bottom (the menu has it now). The
  step views keep their own top bar (the spec's Screen 2-4 bar: New code,
  title, badge, Share link, Quiz, Beginner mode), so no site header there.
  Tests: tests/header-app.spec.ts.
- Light / dark code areas (CT1, 2026-12-02, owner's brief, narrowed by the owner to
  the code areas only): the page (top bar, cards, backgrounds, buttons, Practice
  text) keeps today's cream look and never changes; no top-bar toggle. A sun /
  moon icon (CodeThemeIcon in src/components/PanelIcons.tsx, 44 x 44, aria-label
  and tooltip "Switch editor to light theme" / "Switch editor to dark theme") sits
  in each code panel: the editor's bottom-right corner next to full screen (Home,
  Practice) and the step view's icon row next to minimize (also on phones).
  One choice for every code area: editors, the step-view code panel (Screens
  2-4) with its output box and loop cards, worked-answer code, the minimap.
  Default dark (today's look, exactly as before), whatever the system's
  prefers-color-scheme (the owner's "the default is today's dark editor" over
  the first brief's "follow prefers-color-scheme"). Stored as stepviz.codeTheme
  and put on <html data-code-theme="light"> before the first paint by
  public/code-theme.js (a plain script from our site, allowed by the CSP);
  src/hooks/useCodeTheme.ts keeps every icon in step. The light values are
  set in src/styles/code.css only under :root[data-code-theme='light']
  .code-area (class on .code-editor, .code-panel, .practice-answer__code),
  so nothing outside them can change. Owner accepted leaving the PDF's
  #17172B in the light theme only: background #F8F8FC (with a #C9C9DE edge),
  output box #ECECF6, text #1F1F33, line numbers #5F5F7A, running line
  #DCDCF5 with an #8A5A00 bar (still the 4 px bar shape plus aria-current),
  syntax keyword #8B1FA9, string #A31515, number #0F6B47, comment #4A5C4A,
  function #7A5A10, type #0B6A6A, operator #34548A, punctuation #4A4A63,
  property #0B5394: every text color AA on the background, the running line
  and the output box. The minimap reads its colors from itself and redraws
  on a switch (view box an accent tint in light). Tests:
  tests/code-theme-app.spec.ts (switching, remembered, both system
  schemes, token colors differ, the page and top bar unchanged, minimap,
  phone, screenshots of Home / step view / Practice in both themes).
- VS Code-like code areas (ED1, 2026-12-02, owner's brief; a change from the
  spec's plain-text code look). Syntax colors in every language (Python,
  JavaScript, TypeScript, Java, C++, C) from CodeMirror's own parsers:
  src/code/highlight.ts maps lezer tags to classes tok-keyword / string /
  number / comment (italic) / function / type / operator / punctuation /
  property, colors in tokens.css (--tok-*) and src/styles/code.css, each AA
  on #17172B and on the running line #34347A. The editor (Home, Practice)
  uses them through syntaxHighlighting; the step view (Screens 2-3) and
  worked answers tokenise once per program (highlightLines) and keep the
  running-line overlay. Line numbers: a CodeMirror gutter in the editor
  (cursor's line brighter; narrower on phones), the step view's numbers
  (running line #E8E8F4, others #9A9AB8), worked answers gain numbers; none
  can be selected or copied. Minimap (src/code/Minimap.tsx, a canvas, no
  library): editor only (the step view's code does not scroll on its own),
  72 px on the right, colored lines, the cursor's line marked, a shaded box
  for the part in view, click or drag to scroll; only when the code is
  longer than the editor, the editor is 560 px wide or more, and not on
  phones. The focus ring goes round the editor and its minimap. No new
  download: @lezer/highlight 1.2.5 (MIT) was already bundled by CodeMirror
  and is now listed. Main bundle 2,900.8 -> 2,917.2 kB (784.0 -> 788.9 kB
  gzip), CSS 38.6 -> 39.9 kB; a 1,283-step program opens in the same time.
  Tests: tests/editor-app.spec.ts (and ligatures-app.spec.ts).
- TypeScript (TS1, 2026-12-02; owner: "everywhere", "check types like tsc";
  not in the spec). Visualiser: "TypeScript" in the language select (after
  JavaScript), strip pill "TypeScript · exact trace", the four examples are
  the JavaScript ones with types on the same lines (Factorial keeps the
  JavaScript hand-written texts, "TypeScript reads the function ..."). The
  real TypeScript compiler (typescript 5.9.3, Apache-2.0, now a dependency)
  checks the program in its own worker (src/runner/ts.worker.ts, kept for the
  visit, loaded only when TypeScript is used, about 1 MB compressed; it never
  runs the program) with tsc --init's strict settings, the ES2023 library
  and only console as a global (no window, fetch, document). The first error
  stays on Home: plain words for common ones (src/runner/ts/compile.ts: "x is
  a number box, so it can't hold "hi".", "TypeScript needs to know what kind
  of value n is: write its type, like n: number.", "y is used but never
  declared.", "a is a const, so it can't be given a new value (use let if it
  changes).", "This value is a string, but the function expects a number
  here.", "This function takes 1 value, not 2.", "s might be null here: check
  it first, like if (s !== null).", "P has nothing called y." / "A number has
  nothing called size.", "This function promises to give back a number, but
  this gives back a string."), otherwise "TypeScript says: <its message>".
  Then ts-blank-space (0.9.0, Apache-2.0) replaces the types with spaces, so
  the JavaScript tracer runs it with every line and column kept; explanations
  quote the TypeScript text (instrument's textSource). Unsupported: "Line 1:
  StepViz can't run enums in TypeScript yet. Use an object or string values
  instead." (also namespaces, constructor parameters with public / private,
  <Type>x casts, import = require). Runtime errors read like JavaScript's.
  Share links carry lang=typescript. Tests: tests/tstracer.spec.ts,
  tests/typescript-app.spec.ts.
  TS2 (Practice, all 320): content/typescript/<topic>.ts = the JavaScript
  content (same tests, hints, rules; "JavaScript" in a hint reads
  "TypeScript") with a typed starter (types from the Java signatures, nodes
  as ListNode | null, a placeholder return like Java's so it type-checks
  and runs; class questions add "Declare each field you use, with its type
  (TypeScript needs this), like: items: number[] = [];"). Typed reference
  solutions in tests/practice/ts/ pass the strict check and every test
  (tests/practice-ts.spec.ts); a non-null ! carries a comment saying why.
  In the app, Run tests type-checks first (a type mistake shows like a
  syntax error), then runs the JavaScript harness on the blanked code.
  Q177's parameter is isBad (the JavaScript starter says is_bad); Q29
  returns a Map.
  TS3 (worked answers, all 320): the TypeScript code is the typed reference
  solution without the node class the starter has (src/practice/answers/
  code/typescript.ts, generated from tests/practice/ts/); the explanations
  are the shared ones; a key-line comment for JavaScript is for TypeScript
  too; a JavaScript note is shown for TypeScript with "JavaScript" read as
  "TypeScript" (noteFor). Q236-320 now list Python, JavaScript, TypeScript
  and Java. tests/practice-answers.spec.ts type-checks each whole answer
  program (starter + answer) and runs its tests.
- Predict the next step quiz (Q1, 2026-12-02; spec Phase 3, only named there).
  Owner's choices: a "Quiz mode: off/on" button on the step screen (desktop:
  between Share link and Beginner mode; loops view and phones: in the ⋮ menu),
  off by default, remembered (stepviz.quizMode). With it on, Next step, Play
  and → first ask about the next step (Play stops at it; Next and Play are
  disabled until it is answered; Back cancels it). src/quiz/questions.ts builds
  every question from the trace: when the next step changes a variable in the
  frame that runs on (not a call, return or crash), "What will total be?" with
  3-4 choices (the old value, the variable's values at nearby steps, n±1 / 2n /
  n+2, other variables; numbers small to big, text A-Z; values over 24
  characters, "function" and "?" are not used); with fewer than 2 wrong
  choices, or otherwise, "Which line runs next? Tap it in the code." (each line
  is a 44 px button). Feedback: "Right! total becomes 6." / "Not quite: total
  becomes 1 (you picked 0)." / "Right! Line 4 runs next." / "Not quite: line 2
  runs next (you picked line 3).", green / red with the words; the step then
  shows with its own explanation. Kicker "Predict the next step · 4 of 6 right"
  (this run only, never stored). Phones scroll the question into view. Tests:
  tests/quiz-questions.spec.ts, tests/quiz-app.spec.ts.
- How it works (Screen 5, HW1, 2026-12-02; spec page 15, "optional static
  page"): #/how-it-works, linked from Home's header (from 900 px up, as before;
  on phones the link stays hidden to make room for Practice). Owner's choice:
  the page 15 layout, but only the parts for students and only what is true
  of the app as built: "1 · The pipeline" (Explain: "Built-in rules add a
  plain-English reason ...", no AI), "2 · Exact trace in every language" (one
  green card, Python, JavaScript, Java, C++, C) and "3 · Safety and limits"
  (long programs are stopped, not trimmed). The reference's "Suggested tech",
  "Build order", the AI-explained card and "or we detect it" are left out.
  "Back to home screen" goes to Home. Phones: a "How it works" link at the
  bottom of Home (owner's choice). Tests: tests/how-app.spec.ts.
  Updated 2026-12-04 (owner: "How it works is outdated"): the exact-trace pill lists TypeScript
  (checked by the real compiler first); Safety and limits adds "Run (output only)" (no step cap, the
  5-second limit and Stop remain) and "Your data" (code never saved; a share link carries it after
  the #, which is not sent; progress stays in the browser); a new "4 · Practice and Learn" says
  answers are tested in the same sandbox and course content is checked with the real TypeScript
  compiler or real Python. README rewritten for the app as built.
- Share link (SH1, 2026-12-02; spec section 8: "code packed into the URL"):
  #/share?lang=python&step=12&code=...&input=... (src/share/shareLink.ts; code
  and input are deflate-raw + base64url, "z...", or plain base64url "u..." when
  shorter or when CompressionStream is missing). Nothing is stored or sent: the
  # part never reaches the website. Owner's choices: the link opens at the
  same step (the program runs again in the receiver's browser; a step past the
  end opens the last one); the button copies the link ("Link copied") on
  desktop and opens the phone's share menu below 900 px (copy when there is
  none; if copying is blocked the link goes into the address bar: "Copy the
  link from the address bar"); the typed input goes into the link. While it
  loads, Home shows the shared code (and input); if it can't run, Home shows
  the usual message; a damaged link: "This share link is not complete, so the
  program can't be shown. Ask for the link again." New code from a shared
  link leaves Home with the code and input, and a plain address. Practice's
  Visualize shares the answer as a plain program. Python now runs with
  PYTHONHASHSEED=0, so sets / dicts of text have one fixed order (real Python
  picks a random one per run) and a shared link shows the sender's run.
  Programs using random numbers or the time can still differ. Code put into
  the editor from outside (examples, share links) no longer counts as typing.
- AI explanations on main (AI1, owner 2026-12-06: "bring AI to main, opt-in"; reverses the 2026-11-25
  "AI stays off" only as an option the student turns on: the built-in explanations stay the default and
  the 1-in-6 accuracy caveat still applies, hence the "AI-explained (beta)" tag and the guard). Ported
  from wip/llama-ai onto today's main (src/ai/: config, settings, setup, aiClient, prompt with
  TypeScript, guard): Ollama on the student's own computer only, CSP connect-src 'self'
  http://localhost:11434 (nothing else; the code runners stay offline). Desktop step screens with live
  traces get a panel under the explanation card (outside its live region): "Explain with AI" checks
  Ollama (GET /api/tags); connected = "Connected to Ollama. AI explanations are on." (no card, no
  guide; remembered, so later visits check by themselves) with "AI explanations: on (<model>)... Turn
  off"; not found = the card "Get smarter explanations with Ollama (free, runs on your computer)" with
  "Show me how" and "Not now, use basic explanations" ("Not now" is stored and the card never shows
  again by itself; a small "Set up AI" link stays, which checks first and opens the guide if needed).
  No settings page exists, so that link is the setting. The guide (src/screens/Step/AiGuide.tsx, a
  native modal dialog: focus kept inside, Escape closes, focus returns): "Step n of N" + bar, step
  buttons with Done ticks (revisit any step), OS tabs with the detected OS first and selected (platform
  first, user-agent only as a fallback); 1 Install (macOS / Windows: a link to ollama.com/download;
  Linux: copy `curl -fsSL https://ollama.com/install.sh | sh`), 2 Download a model (choice:
  llama3.2:3b recommended, qwen2.5-coder:7b better at code but more memory; the command follows the
  choice, which is stored), 3 Allow StepViz (commands built from window.location.origin: macOS
  launchctl setenv OLLAMA_ORIGINS + reopen, Windows setx + reopen from the tray, Linux a systemd
  override written with printf | sudo tee, daemon-reload and restart; skipped on localhost, which Ollama
  allows already), 4 Check (Test connection, and a re-check every 3 s while the guide is open):
  Connected (+ models), Model not downloaded (+ the pull command), Blocked by browser settings (Ollama
  answers but not to this site: 403 or a hidden answer, found with a no-cors probe; "Go to step 3"),
  Not running (+ the local-network permission hint). Copy buttons announce "Copied". Phones: no panel;
  the ⋮ menu says "AI explanations need Ollama on a computer. Open StepViz on a desktop or laptop to
  set it up." (no address field: an https site cannot call http on another computer, and the network
  policy stays localhost-only). Turning AI off brings the built-in text back at once. Tests:
  tests/ai-guard.spec.ts (ported), tests/ai-setup.spec.ts (OS detection, commands with the real
  origin, the four results, stored choices), tests/ai-app.spec.ts (stand-in Ollama: nothing contacted
  until asked, connected skips the guide, guard rejects invented facts, Not now remembered, the app
  fully usable dismissed, the guide's steps / OS / model / Done / copy, each Test connection result,
  the automatic re-check, keyboard and the audit, phone), tests/ai-origin-app.spec.ts (the app opened
  as http://stepviz.test:4317: step 3 with that origin per OS; preview.allowedHosts allows that name
  for the local preview server only).
- AI explanations that teach (AT1, owner's brief 2026-12-06: "sound like a real teacher for any pasted
  program"; no special cases). Phases 1-6, one commit each. Facts (src/ai/facts.ts, stepFactsOf): stepType
  (assign / condition / loop-check / loop-enter / loop-exit / call / return / swap / increment / print /
  other), the line and each operator in words, values now, changes (before / after), the list and the
  index variables pointing into it, condition parts in evaluation order with values (JavaScript /
  TypeScript: a side-effect-free evaluator that must reproduce the recorded result; Python: tracer.py
  records `parts` on branch and loop steps, used only when they agree with the real result), loop
  "left (0) < right (6) -> true", round, break exits, and what runs next and why. Prompt (src/ai/prompt.ts):
  facts only, six teaching rules, "Step by step" reading of the condition (incl. "the ! flips true to
  false"), five worked examples from programs not in the tests. Validation (src/ai/validate.ts): 1-4
  whole sentences, no code blocks, every number / quoted value / code name is in the facts, at least 2
  real names or values, true / false never contradicts a part, the whole condition or a ! flip, the
  condition's own answer is said, comparisons are between the sides the code compares (not the items
  they point at), "x is 5" matches x now, nothing is described as changing on a step where nothing
  changes. A failed reply is retried once with the reasons (temperature 0.7); a second failure keeps the
  built-in text and no AI tag. "In real life" is never written by the model: src/ai/analogy.ts picks
  swap / two-pointer (hallway) / recursion / accumulator / counter loop / condition, else no box. List
  view: pointer markers under items, columns shrink to fit, "Show facts" under the explanation. Tests:
  ai-facts, ai-prompt, ai-validate, ai-analogy, ai-pipeline (8 programs through a mocked model; a live
  check with STEPVIZ_AI_LIVE=1), list-pointers-app. Measured with llama3.2:3b on reverseString steps 6-7:
  about half of the steps pass on the first or second try; the rest fall back to the built-in text.
- Ask about this (AK1, owner's brief 2026-12-06; works for any program, with or without Ollama). Step
  view: the code is a listbox (click a line or its number, or Up / Down / Home / End + Enter / Space;
  click again drops it): the picked line is teal (--color-selected-line / --color-selected-bar, both code
  themes) with a 4 px bar where the code starts (the running line's yellow bar is at the left edge) and
  "(Selected)" for screen readers; an "Explain this line" chip beside it (named "... (line 7)"). The pick
  stays while stepping; Restart and a new program clear it; off while the quiz asks "Which line runs
  next?". Ask panel (src/screens/Step/AskPanel.tsx) under the explanation card, above the controls: box
  "Ask about this line or any concept, e.g. what is a closure?", quick buttons Explain this line / Why was
  this line skipped? (only with a pick) / What does this symbol mean?, cards newest first (last 10, Clear,
  older ones scroll in the panel), a live region. src/ask/intent.ts: "this" questions use the picked line
  ("Click a line in the code first." when none; "line 12" names one), concepts by alias or symbol, near
  misses only suggested ("closer": Did you mean Closure?). src/ask/lineFacts.ts: the line in plain words,
  operators / calls / syntax, runs so far and in all, up to 3 runs with values, the current step, and what
  controls an unrun line (if, the conditions before an else, loop, uncalled function). src/ask/glossary.ts:
  82 concepts (meaning, example, real-life line, "seen in your program"); examples run in the tests and a
  comment on a print line must be what it prints. Unknown + no AI: "I don't have a built-in explanation for
  that. Turn on AI explanations to ask anything." + setup link (phones: the Ollama note). AI (desktop,
  connected): built-in answer at once, then the model gets only fixed instructions + facts (src/ask/ai.ts;
  an open question sends its topic); checked (sentences, numbers / quoted values / names in the facts, run
  claims and condition answers as the trace says), retried once, else the built-in stays. Badges "AI-written,
  checked against your run" / "Built-in explanation". New question, new pick or Clear cancels; cache per
  (line, step, question). Phones: a bottom sheet from an "Ask" button above the controls (plus the chip when
  a line is picked), above the on-screen keyboard, Escape / x closes. Tests: ask-glossary, ask-ai (mocked
  model; STEPVIZ_AI_LIVE=1 for the real one), ask-app. Known: the desktop chip can cover the end of a long
  picked line.
- Ask answers ANY question (AK2, owner 2026-12-06; replaces AK1's "only about this program"). Routing by intent
  (src/ask/intent.ts routeQuestion), in order: (a) about the program: "this" (the picked line, else "Click a
  line in the code first."), "line N", "step N" / "this step", a variable or function name of the program
  (whole word, case kept; not a / I), the output, "my code / the program" with what / why / how; answered
  built-in from the trace (src/ask/programFacts.ts for steps, variables, output, the whole program) and, with
  Ollama, checked against the facts (now also: no invented names, incl. "counter is 3" and camelCase /
  snake_case words); badge "AI-written, checked against your run" or "Built-in answer". Asking for a change
  (improve, fix, faster, rewrite...) is never (a). A concept lookup only when the WHOLE question is one ("what
  is a closure?", "array vs list"); general words (number, loop, function, variable...) only when asked as a
  concept ("what is a number in programming?"): the glossary card at once, then the model's answer above it
  ("From the built-in glossary: ..."). Code requests ("write program to ..."): the model writes a whole
  program in the program's language (no input; Java public class Main); StepViz checks and runs it in the Run
  sandbox (checkSource + startRun); one retry with the error; a code card with "Load into StepViz" (Home with
  the code and language) and "Copy"; "Program · ran in StepViz without errors" or "Could not verify, may
  contain errors" with the error. Everything else (b / c): the model with the question, the program as
  background and the last 3 questions and answers (plain text, no JSON); told to say "I'm not sure" when
  unsure, no refusals; it tags [P] / [G] for "AI-written, not checked against your run" / "AI-written, general
  answer"; footer "General answer from a small local model. It can be wrong, so double-check important
  facts." + Regenerate; "Answered by <model>" on every AI answer. AI off: (a) built-in as before; others "I need
  AI turned on to answer this." + setup link (+ "Did you mean" for near misses). AI settings dialog (AI panel
  footer and the Ask panel): models from /api/tags, one for explanations and answers (recommended
  llama3.2:3b), one for code (recommended qwen2.5-coder:7b; llama is used when it is not installed); stored in
  stepviz.ai.v1 (model, codeModel; any well-formed model name). Still: only the question, the program and
  recent Q&A go to the local Ollama; a new question cancels; last 10 answers.
- Code requests in the right language (AK3, owner 2026-12-06: "using java prgram" gave TypeScript, with raw
  [P] tags). src/ask/codegen.ts: the language named in the question wins (typos and case: javva, pyhton, JS;
  short names like c / go / rust / swift / ruby only with "in / using / ... program / code"), else the
  editor's; the prompt says "Write the program in <language>. Do not use any other language." and leaves the
  student's own program out unless the request is about it (its language had leaked into answers). The reply
  must look like that language (fence tag + signs, e.g. Java's class / public static void main); otherwise one
  stricter retry, then "May not be in the requested language" (not run). Runnable = StepViz's six languages
  (Python, JavaScript, TypeScript, Java, C++, C: the owner's brief said only TypeScript / JavaScript / Python,
  but StepViz runs Java, C++ and C too, so they keep running); anything else (C#, Go, Rust, Kotlin, Swift, PHP,
  Ruby, SQL, Bash) is shown as "C#, not runnable in StepViz" with Copy, badge "AI-written, not run", never run,
  plus "Convert to <editor language> to visualize" (translated, then checked and loadable). Every AI answer is
  cleaned of leaked tags ([P], [/P], [BR], [CODE]...; never inside code fences); sentences naming another
  language are dropped from a program's explanation. Tests: tests/ask-codegen.spec.ts, ask-app.
- Step page polish (PL1, owner 2026-12-06). Controls card sticky at the bottom of the content column on desktop
  (phones keep the fixed bar), top shadow, safe-area padding. Answers render safe lightweight markdown
  (src/ask/markdown.ts: paragraphs, lists incl. "- a - b" crammed on one line, **bold**, `code`, fenced code;
  never HTML; links keep only their text). Small text 13px+ in --color-text-small #3d3d52; AI answer footer is
  one line "<model> · Small local model, can be wrong. Regenerate" (model named once). "Explain this line" /
  "What does this symbol mean?" aria-disabled with "Click a line in the code first" until a line is picked
  ("Explain line N" then); "Explain this step" always. "can you explain this program" / "what does this code
  do" / "what is the output" / "explain this step" are program questions; whole-program facts include the calls,
  what each gave back and the end values (factorial(3): calls 3, 2, 1, 0; gives 6). AI line in the Ask header;
  output box 5-12 lines then scrolls; call stack fits its frames (min 2, about 6 then scrolls; replaces the
  spec's 360 px); only the newest answer open, older ones fold to one line. Tests: tests/step-polish-app.spec.ts,
  tests/ask-markdown.spec.ts.
- Install Ollama popup (OP1, owner 2026-12-06): src/components/OllamaPrompt.tsx, mounted once beside App
  (every route). Desktop only (900 px+ and pointer: fine), once per page load, after load, unless the student
  has typed or a program is showing; first GET /api/tags with a 2 s limit (src/ai/startupPrompt.ts): not shown
  when Ollama answers with at least one model, nor after "Do not show again" + Close / Set up later / Escape
  (stepviz.ollamaPrompt.dismissed = "1"; sessionStorage, then memory, when storage is blocked). Windows | macOS
  | Linux tabs (the user's preselected, arrows work), the owner's steps with Copy on every command and the
  real window.location.origin; Test connection reuses the guide's results, Connected adds "All set" and turns
  AI on. AI settings: "Show the install popup on startup" (on clears the flag) and "Show the Ollama setup
  guide again". This reverses "nothing is contacted until asked" for desktop visitors: the startup check calls
  localhost on load (on the https site Chrome may ask about local network access). Automation
  (navigator.webdriver) sees the popup only with window.__stepvizOllamaPromptTest = true, so the other tests
  are unaffected. Tests: tests/ollama-prompt-app.spec.ts.
- Editor toolbar: Open, Save, Copy, Reset (CR1, owner 2026-12-07, three briefs the same day): one
  toolbar row under the code, inside the editor's frame, right-aligned, never over code text
  (role=toolbar "Your code: tools"): Open (folder), Save (floppy), Copy, Reset, light / dark, full
  screen. Drawn at 32 px (the owner's 28-32 px) with a 44 px hit area from ::before (the spec's touch
  minimum; acceptance item 14 measures the hit area), full opacity in --color-code-muted, brighter
  with a background on hover / focus. Home has all six; Practice has no Open (its language follows
  the question); the read-only worked answer has none of the four. Files: src/code/files.ts.
  Copy: navigator.clipboard.writeText, else document.execCommand('copy'); "Copied ✓" for 2 s; when
  both fail the code is selected. The Run Output panel has a Copy button beside Clear ("Copied ✓").
  Reset: Home = DEFAULT_PROGRAMS[language] (src/examples: Factorial per language), Practice = the
  starter; when the code differs, a confirm dialog "Replace your code with the default program?"
  (Cancel / Replace; src/components/EditorDialog.tsx, native modal <dialog>, acts on the click, Escape
  = cancel); it clears the Output panel, messages and input (Practice: the test results). Then a toast
  "Code reset. Undo" at the bottom centre of the editor card ([data-editor-card], laid over the card,
  outside the editor frame, so nothing moves; dark pill #1F1F33, 13 px, Undo an underlined text
  button), role=status aria-live=polite; it goes after 5 s, on any edit, or on Undo, which restores
  the exact code, cursor and language from before. Save: window.showSaveFilePicker (any folder,
  suggested program.py / .js / .ts / .java / .cpp / .c), UTF-8; without it a Blob download with the
  same name; AbortError = nothing; other errors: toast "Couldn't save the file. Try again."; success:
  toast "Saved ✓" for 2 s; Ctrl/Cmd+S anywhere on the page saves (preventDefault). Saving is the
  student's own action: StepViz still stores no code. Open: showOpenFilePicker, else a hidden <input
  type="file">; the extension picks the language (.py .js .mjs .cjs .ts .mts .java .cpp .cc .cxx .hpp
  .c .h; .txt keeps the current one); files over 1 MB are refused ("This file is too big to open
  (more than 1 MB)."); with unsaved edits (code differs from what was last loaded, reset, opened or
  saved) it asks "Replace your code?" first (Cancel / Choose a file). Load and language (replaces
  "the student's own code is left alone"): every load and refresh shows Python's default program
  (share links still fill in their code). Switching language: an unchanged example becomes the same
  example in the new language (Factorial = the default program); the student's own code asks
  "Replace your code with the default program?" with Keep my code / Replace (owner's choice: pasting
  Java and then choosing Java must not lose the code); Keep or Escape only switches the language.
  Tests: tests/editor-copy-reset-app.spec.ts (the browser's file dialogs stood in for by functions
  with the same API; the download fallback and the file input are real).
- One Ask panel and one code toolbar everywhere (AS1, owner 2026-12-07, two briefs; his choices asked and given):
  <AskAI /> (src/components/AskAI.tsx, was src/screens/Step/AskPanel.tsx; the same AI client src/ai/aiClient.ts
  and settings stepviz.ai.v1, no second client) on Home, the step view and Practice. Props: chatKey, code,
  language, output, error, context, run (trace, step, picked line: the step view only), layout 'step' | 'side'.
  Home: in the right column above "What you will see", sticky on wide screens (scrolls inside itself), folded
  under the editor below 900 px; Practice: beside the question from 1200 px (main widens to 1380 px), sticky,
  under it below. The side header is a toggle ("Ask about this", aria-expanded, a count when folded): opening
  focuses the box, Esc folds it and returns focus. Each question sends the code as it is at that moment (with
  line numbers when there is no run), the latest Run output / error (Home) or test summary and the question
  (Practice); "Code updated: your next question uses the new version." shows when the code changed since the
  last question. Never covers, locks or blurs the editor; typing never clears the chat. Conversations live in
  memory only (src/ask/chatStore.ts; owner chose memory over sessionStorage, so no code is stored): 'main' for
  Home and the step view (carries over both ways), 'practice:<id>' per question (owner chose the full panel on
  Practice, which ends Practice's "no AI inside the product" rule); a refresh starts afresh; "Clear chat"
  empties it. Without a run, questions about lines / values / "explain this" go to the AI as general
  programming questions (badge "not checked against your run"); step questions say "Press Visualize to see the
  steps, then ask about one of them."; quick buttons "Explain my code" and, after an error, "Why did my code
  fail?". AI on but Ollama not answering: "Ollama isn't running. Start it and try again." with Retry, in the
  panel and on the card; Run and Visualize are never blocked. The live site keeps working AI (owner's choice:
  not disabled on github.io; phones keep their note). Step view: Ask moved under the sticky controls bar (so the
  bar can never cover its box or answers), its answers scroll inside it, at most min(420 px, 100vh - 440 px)
  (at least 140 px), so the bar stays on screen at the end of the page down to 600 px tall windows.
  <EditorToolbar /> (src/components/EditorToolbar.tsx: useEditorTools for Copy / Save / Ctrl+S / the toast,
  EditorToolbar with an actions list, EditorToast): Home open/save/copy/reset/theme, Practice without open, the
  step view's code panel save/copy/theme + minimize (no Open or Reset: they would not fit a finished run), its
  Output box a Copy button. "New code" is now "Edit code" (owner's choice: one button, back to Home with the
  code and language kept, as before). Tests: tests/ask-shared-app.spec.ts (stand-in Ollama), updated ask-app /
  step-polish tests.
- Decided 2026-11-25 (owner: "do what is best as per industry standard"): no
  ArrayList example chip (the four examples stay the same in all five languages);
  AI explanations stay off (wrong about 1 step in 6 is not acceptable for
  learners); `wip/llama-ai` is kept but not merged, and the 8B comparison is not run.

## Commands

- `npm run dev`: dev server
- `npm run build`: type-check and production build to `dist/`
- `npm test`: all Playwright tests (builds and serves on port 4317)

## Workflow

Work in stages and stop for review. Commit after each stage with a clear message.
Push to GitHub only when asked.

## Where we stopped

Paused on 2026-11-25.

### Done
- a–f: Phase 1 (Home, Step-through, phone layout, Python via Pyodide in a locked-down worker, tests, docs, GitHub Pages deploy).
- g: Screen 3 (loops and lists view) with Bubble sort.
- h: JavaScript exact trace (Acorn-instrumented, locked-down worker).
- E1: rule-based explainer (step kinds; "What is happening" + "In real life" for every live trace).
- J1 + J2: Java interpreter (tree-sitter) with arrays, list view, Scanner, printf, four examples.
- C1 + C2: C++ interpreter (functions, references, globals, vector, cin/cout, crashes, four examples).
- C3: C mode of the C++ interpreter (printf/scanf, char arrays, four examples). All 5 languages are exact traces; no "coming soon" left.
- S1: switch in Java, C++, C and JavaScript (new step kind switch-case).
- L1 (2026-11-25): Java ArrayList + Collections + more String/Character methods (tests in `tests/arraylist-java.spec.ts`).
- T1 (2026-11-25): try/catch in Java and C++, step kind catch (tests in `tests/trycatch-java.spec.ts`, `tests/trycatch-cpp.spec.ts`).
- T2 (2026-11-25): catch steps for Python and JavaScript (tests in `tests/trycatch-tracer.spec.ts`).
- K1 (2026-11-25): simple Java classes (tests in `tests/classes-java.spec.ts`).
- C4 (2026-11-25): C++ structs/classes and C structs (tests in `tests/structs-cpp.spec.ts`).
- P1 (2026-11-25): pointers (C, C++) and std::map (tests in `tests/pointers-cpp.spec.ts`).
- 2026-11-26: fix for struct member values that use other members; G1 tables in Java/C++/C (tests in `tests/tables-cpp.spec.ts`); H1 Java maps (tests in `tests/maps-java.spec.ts`); P2 pointer arithmetic + new/delete (tests in `tests/pointers-cpp.spec.ts`); K2 Java inheritance (tests in `tests/inheritance-java.spec.ts`); C5 C++ inheritance (tests in `tests/inheritance-cpp.spec.ts`); try-line step removed in Python/JS; I1 Java interfaces + Comparable (`tests/interfaces-java.spec.ts`); S2 sets (`tests/sets-java.spec.ts`); ST1 Java statics (`tests/statics-java.spec.ts`); PY1 Python/JS classes (`tests/classes-tracer.spec.ts`); SW2 switch values + var (`tests/switchvar-java.spec.ts`); L2 lambdas (`tests/lambdas-java.spec.ts`); OP1 C++ operators (`tests/operators-cpp.spec.ts`); ST2 C++ static members (`tests/statics-cpp.spec.ts`); ST3 Java streams (`tests/streams-java.spec.ts`); N1 exact 64-bit longs (`tests/longs-java-cpp.spec.ts`); J3 Java StringBuilder, Stack/Queue/Deque/PriorityQueue, lists of lists, map merge/compute (`tests/collections-java.spec.ts`); C6 C++ libstdc++ sort, lambdas, algorithms, stack/queue/priority_queue (`tests/algorithms-cpp.spec.ts`); C7 C++ pair, unordered_map, unordered_set (`tests/containers-cpp.spec.ts`); D1 checked against real javac / clang (`tests/golden/`, `tests/golden-java-cpp.spec.ts`, `scripts/golden-refresh.sh`); D3 JavaScript against node, console.log like node (`tests/golden/js`, `tests/inspect-jstracer.spec.ts`); Practice P1a: questions.json from the PDF (`scripts/build-questions.mjs`, `tests/practice-questions.spec.ts`); Practice P1b screens (`tests/practice-app.spec.ts`, pushed); Practice P2 Python for all 320 questions (`tests/practice-python.spec.ts`, pushed in 88c313d); P2 JavaScript (`tests/practice-js.spec.ts`) and P2 Java (`tests/practice-java.spec.ts`) for all 320; P2 C++ for all 320 (`tests/practice-cpp.spec.ts`, `tests/lists-cpp.spec.ts`; full suite 1684 tests pass; JavaScript, Java and C++ not pushed). Harness features for the later topics: linked lists / trees / random lists / graphs as markers, $ops for classes, output / gray / peak / topo / inorder / balanced / negfirst shape checks, copy, then (serialize), returns index / value, intersect setup. Expected answers for "all the ways" questions, sudoku and tricky DP values came from an independent brute force. Practice P2 C for the 145 questions that fit C (`tests/practice-c.spec.ts`; full suite 1843 tests pass; not pushed). P2 for all languages pushed and live (bb2829e). P3 worked answers done for all 320 questions (`tests/practice-answers.spec.ts`; Q236-320 in Python, JavaScript and Java only, owner's choice; full suite 3590 pass on 2026-12-02; not pushed). P3 pushed and live (af28b92). Share link (SH1) built and tested (`tests/share-link.spec.ts`, `tests/share-app.spec.ts`; full suite 3597 pass; not pushed).

### In progress
- `wip/llama-ai`: optional AI explanations by Llama in Ollama on the student's own desktop (button "Explain with AI (Llama on this computer)", setup panel, accuracy guard, phone menu note, CSP allows only http://localhost:11434). Built and tested (with a stand-in Ollama and with real Llama 3.2 3B on all 5 languages: works, ~2 s per step, no errors). NOT merged because the text quality is not good enough: about 1 step in 6 is wrong in a way the guard cannot catch ("total is added to itself"), and many "In real life" lines do not fit. Left: try Llama 3.1 8B (about 5 GB; download was started and stopped, not on the Mac yet) on the same 20 programs; if clearly accurate, switch AI_MODEL to it and merge; otherwise keep AI off and leave the branch.
  Superseded 2026-12-06: ported to main as opt-in AI explanations with a setup guide (see "AI explanations on main" under the decisions). The branch is kept for reference only.
- `wip/ai-explanations`: the older paused in-browser AI (WebLLM + Qwen). Superseded by `wip/llama-ai`; keep for reference only.

### Next step
Continue the later stages in order: (1) Java ArrayList + more String methods (done, L1), (2) try/catch in Java and C++ (done, T1) and the catch kind for Python and JavaScript (done, T2); (3) simple Java classes (done, K1); (4) C++ structs/classes (done, C4); (5) pointers and map (done, P1). All planned stages are built. Next: ask the owner whether to push, and what comes after (ideas: an example chip for classes or maps, pointer arithmetic, inheritance).

### Decisions to remember
- The PDF is the source of truth; ask before adding anything not in it. Work in stages, commit each, push only when asked.
- Every language is an exact trace: Python (Pyodide), JavaScript (Acorn), Java, C++ and C (own tree-walking interpreters over tree-sitter, each in its own locked-down worker, same trace JSON). No AI writes the built-in explanations; the rule-based explainer does.
- Pasted code runs only in the workers; workers have no network. Caps 2,000 steps / 5 s + watchdog. No pasted code stored.
- AI (if ever merged): free, on the student's own computer only (Ollama + Llama), desktop only, contacted only after the button is pressed, built-in text kept whenever the guard rejects the AI text. No accounts, no paid services.
- All language-specific rules are in "Decisions agreed with the product owner" above.

### How to run
- `npm install` (if ~/.npm is root-owned: `npm install --cache /tmp/npm-cache`)
- `npm run dev` → http://localhost:5173/
- `npm test` → builds and runs all Playwright tests on port 4317 (`npx playwright install chromium` once)
- AI branch only: open Ollama (installed in /Applications, Llama 3.2 3B downloaded); nothing else needed on localhost.

### What the product owner still owes
- Review of C3 and S1 (both live on the site), and L1 + T1 + T2 + K1 + C4 + P1 (not pushed); the owner said "you only review and continue", so I review each stage myself.
- Whether to push to GitHub.
