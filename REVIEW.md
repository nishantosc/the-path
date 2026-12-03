# Quality review: rubric for reviewers

You're an independent reviewer. Other writers produced these lessons. Your job is to make each lesson **top-notch teaching material for this learner**, at least as good as the best free resources on the topic (USACO Guide, the CP Handbook by Laaksonen, cp-algorithms, NeetCode/Striver-style explanations, well-known textbooks), and to fix what falls short **directly in the lesson file**.

## The learner
First-year student. Knows basic C++; has solved about 35 easy Codeforces problems; learns by reading on a laptop and reviewing on an Android phone. Goals: uni DSA exam (Java), internship interviews in 4–6 months, ICPC regionals in 6–12 months (Codeforces 1800–2000). Got overwhelmed by encyclopedia-style material before. Read the-path/AUTHORING.md and the relevant OUTLINE*.md for the lesson rules and scope.

## For each lesson, check and fix
1. **Correctness.** Facts, complexities, claims, edge cases. Any code you add or change must be compiled with `g++ -std=c++17 -Wall` and run on its sample (Java can't be compiled here: there's no javac, so be extra careful and don't add Java output claims you aren't certain of). Fix wrong statements outright.
2. **Level and flow.** Only assumes earlier Path lessons. Every term is defined at first use. No jumps ("clearly…", "it's easy to see…" without showing why). Ideas build in order.
3. **Intuition first.** Each key idea has: the *why* (what problem it solves), a tiny concrete example before the general rule, and a picture (ASCII diagram, trace table) where it helps. The worked example is fully traced, step by step, with no skipped steps.
4. **Gold-standard comparison.** Ask: what do the best explanations of this topic include that this lesson lacks? Typically one of: the single key insight phrased memorably, a proof sketch or invariant ("why it's correct"), the classic pitfall, the canonical problem everyone practices, or a "how to recognize this pattern" checklist. Add it if it's essential, and keep it short.
5. **Problems.** The first core problem must be doable right after reading. Difficulty ramps smoothly. Hint 1 nudges without giving away the answer; Hint 2 names the technique or key step; solutions explain *why*, not just show code. Fix weak hints and solutions that are just code.
6. **Density and readability.** Break up walls of text. Shorter sentences. Plain words. At most one small table besides trace tables. Keep the lesson within roughly 250–470 lines; cut padding to make room for anything you add.
7. **Formatting.** Balanced code fences and `<details>` blocks; a blank line after `<summary>…</summary>` whenever the hidden content contains Markdown or code.

## Hard constraints (the website and trackers depend on these)
- **Don't rename, renumber, add or remove problem headings** (`### P1 · Name · core`). Keep each heading text, order and level exactly. If a problem is genuinely broken (wrong link, impossible, or a duplicate), you may replace it, but you must then update the lesson's sidecar `lessons/<id>.json` to match exactly (same id; new name/url/judge), and say so in your log.
- Only link judge problems whose exact URL you're certain matches the name.
- Don't touch other lessons' files. Exception: if you change a fact that a flashcard in `cards/<id>.json` states, fix that card too (keep its id).
- Don't edit AUTHORING.md, OUTLINE*.md, CARDS.md or index.html.

## Log
For each lesson write `reviews/<id>.md` (create the folder if needed), at most 30 lines:
```
# <id> · <title>
Before: <1–5> · After: <1–5>
## Fixed
- …
## Added
- …
## Left as is (and why)
- …
## Concerns for the editor
- … (anything you couldn't verify or fix)
```
Score: 5 = as good as the best free resource for this learner; 3 = correct but flat or patchy; 1 = wrong or confusing.
