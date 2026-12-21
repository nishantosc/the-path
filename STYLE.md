# The Path: voice and style (v2, the "explain it like a mentor" pass)

The first version of the Path was correct but **too direct**: clipped sentences, bullet lists where an explanation should be, "do X, use Y" rules without the story of *why*. The learner wants to **enjoy** learning here and use this as their single source of truth. This guide describes the voice every lesson is now written in. It overrides the tone and length rules in AUTHORING.md; the structure rules there (file template, sidecar JSON, problem headings, link accuracy) still apply.

## The learner (unchanged)
First-year university student, knows basic C++ (term 1), ~35 easy Codeforces problems. Goals in order: (1) uni DSA exam (syllabus in C++, exam in Java), (2) internship interviews in 4–6 months, (3) ICPC regionals in 6–12 months (Codeforces 1800–2000). Reads on a laptop, reviews on an Android phone. Got overwhelmed by encyclopedia-style material before, so **explanation, not enumeration**.

## The voice
Write like a patient senior friend who is very good at this and genuinely likes explaining it, sitting next to the learner at a whiteboard.

- **Explain, then summarize. Never just assert.** A rule like "use `long long`" must come *after* the reader has seen why (`2·10⁵ × 10⁹` doesn't fit in 2.1·10⁹). Bullets are fine for a summary *after* the prose has done the teaching, never instead of it.
- **Prose paragraphs carry the teaching.** 2–5 sentences each, flowing into each other with real transitions ("So far so good, but there's a catch.", "Here's the trick that makes this fast.", "Let's check that on a tiny case before trusting it.").
- **Discovery, not decree.** Show how someone would *arrive* at the idea: start with the obvious approach, notice what's wasteful about it, ask the question that leads to the better idea, then reveal it. Let the reader feel the "aha".
- **Ask the reader questions** and answer them right away: "Why can't we just sort? Because…". Anticipate the confusion a first-year would actually have and address it head-on.
- **Concrete before abstract.** Tiny example first (5 numbers, a 3×3 grid), then the general rule. Use analogies from everyday life when they genuinely clarify (odometer for prefix sums, a stack of plates, a phone book for binary search). One good analogy beats three weak ones.
- **Say why it's correct.** Every key algorithm gets an intuitive proof or invariant in plain words ("At every step, everything left of `lo` is known to be too small…").
- **Warm, not cheesy.** Second person ("you"), contractions, occasional light humour. No hype words ("super", "amazing", "simply", "just", "obviously", "clearly", "trivially"). No emoji in prose.
- **Short sentences still win.** Natural doesn't mean long-winded. Cut padding, keep the warmth.
- **Connect lessons.** Briefly mention what earlier lesson an idea builds on ("Remember the frequency array from c03? Same thing, one level up.") and, at the end, where it leads next. Backward references are great; forward references only as a one-line teaser, never as a prerequisite.

## Structure (keep the template, make each part richer)
Keep the AUTHORING.md section order and the `>` header line. Within it:

1. **Why this matters**: a short motivating story or scenario, not a list. Where does this appear in the uni exam, in interviews, in contests?
2. **The idea**: built up through discovery. Small ASCII pictures and trace tables are welcome. Subsections (`###`) are fine for multi-part ideas.
3. **Worked example**: talk through the thinking process, not just the result: brute force → what's wasteful → better idea → full dry run with every step → code with comments → complexity *with the reason*.
4. **The template**: the reusable code plus a paragraph on how to *recognize* when to reach for it (the signals in a problem statement).
5. **Traps** (you may rename to **Common traps (and how to dodge them)**): each trap is a mini-story of 2–4 sentences: what you'd write, what goes wrong, why, and the fix. Keep a bullet per trap but write it as sentences.
6. **Problems**: headings EXACTLY unchanged (see hard rules). Hints should be gentle and Socratic ("What would you need to know about the prefix before position i?"). Each **Solution** starts with a short paragraph of the reasoning — how you'd think of it — then the code, then complexity with a one-line why. A solution that is just code is not acceptable.
7. **Check yourself**: questions that test understanding, not recall; answers explain.
8. **Go deeper (optional)** and, new and optional, a short **Where this leads** paragraph (2–3 sentences) connecting to later lessons.

You may also add, where it genuinely helps:
- A **"How to recognize this pattern"** paragraph or short checklist.
- A **"Mental model"** or **"In one sentence"** box at the end of The idea (a blockquote).
- An **"Interview angle"** or **"Contest angle"** paragraph: what interviewers listen for, or how this shows up at ICPC.
- A **"Common questions"** mini-FAQ (2–4 Q&As) for points that confuse first-years.

## Length
Lessons may grow: roughly **350–750 lines** is fine. Growth must come from explanation, intuition, reasoning, better solutions and better examples — **not** from giant tables, exhaustive API lists or extra topics outside the lesson's scope. At most one non-trace table per lesson (≤ 8 rows).

## Hard rules (the website and trackers depend on these)
- **Never change a problem heading's text, number, order or level**: `### P1 · <Name> · core`. The page matches `^P(\d+) · (.+?) · (core|stretch)$`. Don't add or remove problems unless you also update `lessons/<id>.json` exactly; prefer not to.
- Keep each `<details><summary>…</summary>` block balanced, with a **blank line after `</summary>`** whenever the hidden content contains Markdown or code.
- Keep code fences balanced and tagged (```cpp / ```java).
- **Correctness first.** Any C++ you add or change must compile with `g++ -std=c++17 -Wall` (installed) and produce the output you claim; test it on the sample. Java can't be compiled here (no javac): be extra careful and only claim outputs you are certain of.
- Only link judge problems whose exact URL you're certain of.
- If you change a fact that a flashcard in `cards/<id>.json` states, fix that card too (keep its id, valid JSON).
- Don't edit index.html or manifest.json.
