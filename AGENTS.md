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
- Run `npm run build` and commit `dist/styles.css` after changing Tailwind classes. Tailwind scans `index.html` and `src/**/*.js`, so words in comments there can add classes; check the built CSS diff.
- `test/page_security.test.js` checks the page's Content Security Policy and scripts; keep it passing.

## Page security
- Keep all page code in `src/*.js` (currently `src/app.js`) and all page styles in `src/input.css`, never in `<script>`/`<style>` blocks or `style=""` attributes in `index.html`: the Content Security Policy is `'self'` only for scripts, styles and fonts. The JSON-LD block is data, not code, and is allowed.
- The page loads nothing from other sites. `pdf-lib` and the Inter font are copied into `vendor/` from `node_modules`; when updating either package, copy the files again and update `pdf-lib`'s `integrity` hash in `index.html` and the notices in `vendor/pdf-lib-LICENSES.txt`. Tests fail if they drift.
- Write user-supplied text (file names, PDF metadata, errors) with `textContent`, never `innerHTML`.
- The PDF never leaves the browser: no uploads, analytics or network calls.

## Workflows & docs
- Workflows run with `permissions: contents: read` (plus `pages: write`/`id-token: write` for the deploy), check out with `persist-credentials: false`, and install with `npm ci --ignore-scripts`. CI also runs `npm audit --audit-level=high`.
- The README must not link to a particular live deployment, so anyone can host their own copy.
- `TODO.md` is the shared work list; update it in the same change as the work.
