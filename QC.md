# The Path: quality-control checklist (every page, top to bottom)

The learner's bar: **"I can understand everything from top to bottom on every page, and I enjoy reading it."** Read the page the way a first-year who has only done the earlier lessons would. Fix every place where they would stop and think "wait, what?".

Voice and structure come from STYLE.md; hard rules from AUTHORING.md. This checklist is how you verify a page.

## 1. Understandable top to bottom
- Every term is explained the first time it appears (in plain words, with a tiny example). No term is used before it's introduced.
- No jumps: nothing is "obvious", "clear" or "easy to see" without being shown. Every step of a derivation or trace is there.
- Every code block is introduced (what it does, in a sentence) before it appears, and the key lines are explained after it or in comments.
- Every worked example is traced fully, with a table or picture, and the trace matches what the code actually does (run it).
- The page doesn't depend on a later lesson. A later lesson may only be mentioned as a one-line teaser.
- If an earlier agent rewrote only part of the page, the voice and quality must be even throughout. Bring the weaker sections up to the level of the best ones.

## 2. Explanatory, not terse
- Prose carries the teaching; bullets only summarize what the prose already explained.
- The why comes before the how. Each algorithm has a plain-words reason why it's correct (an invariant or a short argument).
- Traps are short stories (what you'd write, what breaks, why, the fix), not one-liners.
- Every Solution opens with how you'd think of it, then the code, then complexity with a reason.

## 3. Presentation
- The heading hierarchy is clean: `#` title, `##` sections, `###` subsections. No skipped levels, and no heading used just for emphasis.
- Paragraphs run 2–5 sentences. Break walls of text. Use **bold** for the one key phrase in a paragraph, not for whole sentences.
- Key takeaways go in blockquote callouts, which the site styles as boxes. Use exactly these openings:
  - `> **In one sentence:** …` (the core idea; at most one per major idea)
  - `> **Remember:** …` (a rule worth memorizing)
  - `> **Watch out:** …` (a sharp edge)
  - `> **Interview angle:** …` / `> **Contest angle:** …` / `> **Uni angle:** …`
  Use them sparingly, roughly 3–6 per page.
- Trace tables have clear headers. ASCII diagrams sit in plain ``` fences (no language tag) and are aligned.
- Code is ```cpp / ```java tagged and short enough to read; long programs are split, with prose between the parts.
- Every page ends with a short **Where this leads** paragraph (2–3 sentences) before or after "Go deeper".

## 4. Correctness
- Compile and run every C++ snippet you touch: `g++ -std=c++17 -Wall` (use `-std=c++20` only where the lesson says C++20). Outputs claimed in the text must match.
- There's no javac here, so only claim Java outputs you're certain of.
- Facts, complexities and edge cases are right (n = 1, empty input, negatives, overflow → long long).
- Judge links only when you're certain the URL matches the problem name.

## 5. Hard rules (the site depends on them)
- Never change `### Pn · Name · core|stretch` headings (text, order or level). The sidecar `lessons/<id>.json` must list the same problems.
- `<details>` blocks must be balanced, with a blank line after `</summary>` when the hidden content contains Markdown or code. Code fences must be balanced.
- Flashcards: fix any card whose fact you changed; keep ids; keep the JSON valid.
- Run `python -I ../tools/validate_path.py .` from the-path at the end (it checks lessons listed in manifest.json; new lessons appear only after the lead rebuilds the manifest, so for those check them by hand).
