# The Path: authoring guide (every writer reads this first)

> **v2 note:** the voice and length rules below were replaced by [STYLE.md](STYLE.md) (explanatory mentor voice, lessons up to ~750 lines). Read STYLE.md first. The structure, sidecar, problem-heading and link rules here still apply.

## Who the learner is
- First-year university student. Knows **basic C++ syntax** (variables, if/else, loops, functions, arrays) and has solved about 35 easy Codeforces problems. Has *used* `vector` and `string` but doesn't really know the STL.
- Goals, in order: (1) the uni DSA syllabus, learned in C++; (2) **internship interviews** in about 4–6 months; (3) **ICPC** in 6–12 months.
- Studies about 8 hours a day. Got overwhelmed by encyclopedia-style material: huge tables, everything at once, prerequisites that send you somewhere harder. **That is exactly what to avoid.**

## What a Path lesson is
A lesson teaches **one idea well**, at the learner's level, then gets them solving. It isn't a reference. When in doubt, leave it out: the old courses (the "Reference") already hold the exhaustive version.

Rules:
1. **Teach in order of need.** Introduce a term only when you use it. No forward references ("we'll see in module 9…"). No giant tables: at most one small table (≤ 6 rows) per lesson, and only if it truly helps.
2. **Plain language, short sentences.** Explain *why* before *how*. Build intuition with a tiny concrete example before any general statement.
3. **One worked example, fully traced.** Show the input, the step-by-step state (a dry-run table or ASCII picture), and the output.
4. **Code is C++17, contest style** (`#include <bits/stdc++.h>`, `using namespace std;`), short and readable. Comment the key lines. Every program must compile and be correct, so double-check edge cases (n = 1, negatives, overflow → `long long`).
5. **Assume only what earlier Path lessons taught.** Each lesson states its prerequisites as Path lesson ids only, never Reference modules.
6. **Length:** 250–450 lines of Markdown. Reading takes 20–35 minutes; problems take the rest of a 2–4 hour block.

## Lesson file template (`lessons/<id>.md`)
```
# <Title>

> **Time:** ~N h (read ~25 min, then problems) · **Needs:** <ids or "nothing"> · **You'll be able to:** <one line>

## Why this matters
(2–4 sentences: the problem this idea solves; where it shows up in interviews or ICPC.)

## The idea
(Intuition first, a tiny example, then the general rule. Small ASCII diagrams welcome.)

## Worked example
(A problem statement → the brute force and why it's slow (if relevant) → the better idea → a dry-run table → C++ code → complexity in one line.)

## The template
(The reusable code pattern, if the idea has one, with a 2–3 line "when to use it".)

## Traps
(3–6 bullets, each one concrete mistake + the fix.)

## Problems
(4–7 problems, ordered easy → harder. The first 3–4 are **core** (must do); the rest are **stretch**. Each problem uses EXACTLY this shape:)

### P1 · <Problem name> · core
**Judge:** [<Judge name>](<url>) — or **Judge:** none (statement below)
<If there's no judge link: a short, precise statement with one sample input/output.>
<details><summary>Hint 1</summary> … nudge toward the idea … </details>
<details><summary>Hint 2</summary> … closer, names the technique … </details>
<details><summary>Solution</summary>

Approach in 2–4 sentences, then full C++ code, then complexity.
</details>

## Check yourself
(3–5 quick questions; each answer inside <details><summary>Answer</summary> … </details>.)

## Go deeper (optional)
(1–3 pointers into the Reference, written as plain text, NOT links: e.g. "Reference: DSA course, Module 03 §4 (difference arrays)" or "Reference: C++ course, chapter 09 (STL containers)". Also at most one external link if it's genuinely the best explanation.)
```

## Sidecar file (`lessons/<id>.json`): REQUIRED, one per lesson
The web page builds its trackers from these. Exact shape:
```json
{
  "id": "d04",
  "title": "Prefix sums",
  "phase": "1B",
  "hours": 3,
  "needs": ["d03"],
  "problems": [
    {"id": "d04-p1", "name": "Static Range Sum Queries", "judge": "CSES", "url": "https://cses.fi/problemset/task/1646", "level": "core"},
    {"id": "d04-p2", "name": "Range sum of even indices", "judge": "none", "url": "", "level": "core"}
  ]
}
```
- `problems` lists the lesson's P1, P2… in order, with the same names as the headings. `level` is `core` or `stretch`.
- Use `"judge": "none"` and `"url": ""` for in-lesson statements.

## Problem links: accuracy matters more than quantity
- Only link problems whose exact URL you're certain of:
  - **LeetCode:** `https://leetcode.com/problems/<exact-slug>/`
  - **Codeforces:** `https://codeforces.com/problemset/problem/<contest>/<letter>`
  - **CSES:** `https://cses.fi/problemset/task/<id>`
- Never guess an id or slug. If unsure, write the problem in-lesson with `judge: "none"`. Uni-syllabus problems (e.g. "count of factors", "sum of even-indexed elements in a range") are fine as in-lesson problems.
- Prefer CSES and Codeforces for foundations and ICPC-style ideas, and LeetCode for interview patterns. Codeforces problems in Phase 1 should be rated ≤ 1300.

## Reference material you may consult (read, don't copy wholesale)
- DSA course (exhaustive): `C:\Users\black\AppData\Local\Claude-Data\anthropicpbc.claude_fnn82j28hfe8t\scratch-workspaces\1f8eae28-4f71-40ff-99b4-b9d5d08c7658\4d71f413-673e-4c6e-8954-60e75e7209d0\scratch-2026-11-30-880fc6\dsa-course\modules\`
- C++ course (exhaustive): `C:\Users\black\AppData\Local\Claude-Data\anthropicpbc.claude_fnn82j28hfe8t\scratch-workspaces\1f8eae28-4f71-40ff-99b4-b9d5d08c7658\4d71f413-673e-4c6e-8954-60e75e7209d0\scratch-2026-11-30-ab2bb6\cpp-mastery\`
- Use them to cite "Go deeper" sections accurately and to stay consistent. Don't edit them.

## Don'ts
- No "read this whole thing first" walls. No complexity tables of every operation. No history. No emoji section markers beyond the template's.
- Don't mention Java, except where a lesson's id says otherwise.
- Don't write files outside your assigned ids.
