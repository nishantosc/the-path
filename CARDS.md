# Flashcards: authoring guide

The learner reviews these on an **Android phone** (commute, queues), on the Path page's Review mode, with spaced repetition. A lesson's cards enter their review queue once they mark that lesson done. So cards are for **recall of what the lesson taught**, not for teaching new material.

## File: `cards/<lesson-id>.json`
```json
{
  "lesson": "d04",
  "cards": [
    {"id": "d04-01", "type": "trigger", "front": "...markdown...", "back": "...markdown..."}
  ]
}
```
- `id`: `<lesson-id>-NN`, two digits, unique, in order.
- `type`, one of:
  - `trigger`: a problem signal → the technique to use. ("Many range-sum queries on a fixed array" → prefix sums, O(1) per query.)
  - `concept`: a key idea or definition → a crisp explanation in 1–3 sentences.
  - `cloze`: a short template with one key line or expression replaced by `____` → the missing piece, plus a one-line why.
  - `complexity`: an operation or algorithm → time (and space if relevant), plus a one-line why.
  - `trap`: a buggy line or situation → what goes wrong, plus the fix.
  - `output`: a tiny program fragment → its exact output.
- `front` / `back`: Markdown. Inline code with backticks; code blocks with ```cpp (or ```java for Java lessons).

## Rules
1. **8–15 cards per technique lesson**; 5–8 for know-how lessons (t01–t04, r03, r04, s00); 8–12 for each Java lesson j01–j12 (focus on exam-relevant syntax and Java-vs-C++ differences).
2. **Phone-sized.** Front ≤ 2 short sentences or ≤ 8 lines of code, ≤ 60 characters wide. Back ≤ 4 short lines or ≤ 10 lines of code.
3. **One fact per card.** The answer should come in under 10 seconds if you know it.
4. **Mix types.** Every technique lesson gets at least 2 `trigger` cards (recognition is the point) and at least 1 `trap`. Use `cloze` for the lesson's main template.
5. **Correct to the letter.** Every `output` and `cloze` code card must be compiled and run (g++ -std=c++17 is installed). There's no javac on this machine, so Java `output` cards must only use behaviour you're certain of (for example `==` on strings, integer division, `char + int`). When in doubt, use a `concept` card instead.
6. **Only what the lesson teaches.** Read the lesson file first and pull cards from its key ideas, worked example, template, traps and check-yourself section. Don't introduce new material.
7. **No duplicates** within your set; avoid repeating a fact another lesson's cards obviously cover (e.g. don't re-explain prefix sums in every later lesson).
8. Valid JSON (escape quotes and newlines properly). Validate each file with `python -I -c "import json,sys; json.load(open(sys.argv[1],encoding='utf-8'))" <file>`.

## Lesson files
- Path lessons: `the-path/lessons/<id>.md`
- Java lessons: `the-path/java/NN-*.md` (j01 = `01-…`, …, j12 = `12-…`)
