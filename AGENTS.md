[Updated: 2026-11 | Model: Gemini-4-Argon | Budget: <100 lines | Archive: .gemini/archive/gemini-3-era/MANIFEST.md]

# PDF-Signature-Imposer — Agent Guide

Node.js (`pdf-lib`) booklet imposition tool (`src/imposition_logic.js`) rearranging source PDF pages into sequential folding Signatures for standard duplex printing.

## Core Imposition Logic
- **Sequential Signatures (Never Interleave):** Process Signature 1 (`1–16`) completely, then Signature 2 (`17–32`), etc., slicing `[sigIndex * N .. (sigIndex + 1) * N]` (`totalSignatures`). Never nest or interleave halves across signatures.
- **Printer Spread Order (Signature Size `N`, e.g., `16`):** Emit single imposed pages ordered per sheet: Front (`N`, `1`), Back (`2`, `N-1`), Front (`N-2`, `3`), Back (`4`, `N-3`), ... to center (`[16, 1, 2, 15, 14, 3, 4, 13, ...]`).
- **`pdf-lib` Blank Padding Fix:** When inserting blank padding/flyleaf pages processed by 2-up logic, ALWAYS draw non-empty content on them (e.g., invisible text)—embedding completely empty `pdf-lib` pages throws `"Can't embed page with missing Contents"`.

## Tests
- Run `npm ci` then `npm test`. All tests live in `test/*.test.js` and run with `node --test`; CI (`.github/workflows/ci.yml`) runs them on every pull request, and the Pages deploy runs them before publishing.
- `test/imposition.test.js` verifies 100-page sequential signature ordering; run it after edits to `src/imposition_logic.js`.
- `test/two_up.test.js` verifies 2-up landscape spread generation and blank-page embedding.
- Run `npm run build` and commit `dist/styles.css` after changing Tailwind classes.
