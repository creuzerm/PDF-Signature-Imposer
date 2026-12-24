# PDF Signature Imposer

A browser-based tool that rearranges a PDF so it can be printed, folded and bound as several separate signatures instead of one thick booklet. Everything runs in the browser: your PDF is never uploaded anywhere.

## Key Concepts

* **[Imposition](https://en.wikipedia.org/wiki/Imposition)**: In printing, imposition is the process of arranging a document's pages on the printer's sheet so that once the sheet is printed, folded, and cut, the pages appear in their correct final order. This tool performs a specific kind of imposition to prepare a document for booklet printing.
* **[Signature](https://en.wikipedia.org/wiki/Signature_(bookbinding))**: Traditionally, a signature is a single large sheet of paper printed with multiple pages, which is then folded to form a section of a book. With today's duplex printers, this concept is adapted: a signature becomes a group of sheets (e.g., A4 or US Letter) that are stacked and folded together. This group of sheets can then be stapled or sewn together, forming one portion of a larger set.

## The Problem: Why is this tool needed?

Most print drivers offer a "booklet" printing mode. This feature is great for simple booklets because it automatically arranges the pages so they are in the correct order after printing, folding, and stapling. For example, in an 8-page document, it will print pages 8 and 1 on the same sheet, 7 and 2 on the next, and so on.

However, this feature assumes you are creating **one single signature**.

For bookbinding, especially for books with many pages, the proper technique is to create **multiple smaller signatures** and then sew them together. If you simply try to print a 32-page PDF using booklet mode, the printer will treat it as one large 32-page signature. This is often impractical to fold and results in "creep" (the inner pages sticking out farther than the outer ones). The alternative, printing the document in separate 8-page chunks, is tedious and error-prone.

This tool solves that problem.

## The Solution: What does this tool do?

This tool splits your document into signatures of the size you choose and lays out each signature on its own, one after the other. Within each signature it puts the pages in printer-spread order (outer sheet first, working in to the centre fold). By default it also places each pair of pages side by side on one landscape page ("2-up spreads"), so the result can be printed on any duplex printer without its booklet mode.

The last signature is padded with blank pages if needed. You can also add a blank flyleaf inside the front and back covers.

### A Concrete Example

Say you have a **16-page document** and choose **8 pages per signature**. The tool makes two signatures, pages 1–8 and pages 9–16, and orders the pages like this:

* Signature 1: `8, 1, 2, 7, 6, 3, 4, 5`
* Signature 2: `16, 9, 10, 15, 14, 11, 12, 13`

With 2-up spreads turned on, each pair becomes one side of a sheet:

| Sheet | Front | Back |
| --- | --- | --- |
| Signature 1, sheet 1 | 8 \| 1 | 2 \| 7 |
| Signature 1, sheet 2 | 6 \| 3 | 4 \| 5 |
| Signature 2, sheet 1 | 16 \| 9 | 10 \| 15 |
| Signature 2, sheet 2 | 14 \| 11 | 12 \| 13 |

Fold each signature's sheets together and the pages read in order. Stack the signatures and sew or staple them to bind the book.

## How It Works

There is no server-side processing. The page (`index.html`) loads a few small scripts from `src/` and does all the work in your browser:

* `src/app.js` wires up the page: file upload, the options and the download.
* `src/imposition_logic.js` works out the page order for each signature.
* `src/signature_logic.js` compares signature sizes for the dropdown.
* `src/layout_logic.js` builds the 2-up landscape spreads.
* [`pdf-lib`](https://pdf-lib.js.org/) reads and writes the PDF. A copy of its 1.17.1 build is kept in `vendor/` and loaded with an integrity hash.
* The [Inter](https://rsms.me/inter/) font is kept in `vendor/fonts/` (from `@fontsource/inter`, under the SIL Open Font License), so the page loads nothing from other sites.
* [Tailwind CSS](https://tailwindcss.com/) is used at build time only, to produce `dist/styles.css`.

The page's Content Security Policy allows scripts, styles and fonts only from the site itself, and refuses code or styles written directly into the page, plugins and form submissions. `test/page_security.test.js` checks this, so keep page code in `src/*.js` and page styles in `src/input.css`. It also checks that the files in `vendor/` match the package versions in `package.json`; after updating `pdf-lib` or `@fontsource/inter`, copy the new files into `vendor/` and update the integrity hash in `index.html`.

### Smart UX Features

1.  **Dynamic Dropdown Labels**: As soon as you upload a PDF, the "Pages per Signature" dropdown shows the outcome of each choice: how many signatures it makes and how many blank pages it adds.
2.  **Optimal Auto-Selection**: The tool pre-selects the signature size between 16 and 32 pages that adds the fewest blank pages.

## How to Use

1.  Open the tool in a modern web browser (Chrome, Firefox, Edge or Safari). See [Running It Yourself](#running-it-yourself) below.
2.  Click the upload area and choose your PDF.
3.  Keep the pre-selected signature size or pick another from the dropdown.
4.  Optionally tick **Separate cover with flyleaf**. With it on:
    *   Your original page 1 becomes the front cover.
    *   A blank flyleaf is inserted right after it.
    *   Your original page 2 onwards follow.
    *   Another blank flyleaf is inserted right before your original last page.
    *   Your original last page becomes the back cover.
5.  Leave **Create 2-up Spreads** ticked (the default) unless your printer will place two pages per sheet itself.
6.  Click **Repaginate & Download**.
7.  A new file named `imposed_yourfilename.pdf` is downloaded.
8.  Print it double-sided. For 2-up spreads this is usually "flip on short edge"; print a test sheet first to check your printer.
9.  Fold each signature's sheets together, stack the signatures, and bind them.

## Running It Yourself

The tool is a static site, so you can host it anywhere that serves plain files.

### Run locally

The built stylesheet is checked in, so you only need a static web server. From the repository folder, for example:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. Opening `index.html` directly from disk may not work in every browser, because of the page's Content Security Policy.

### Build

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm ci
npm run build
```

`npm run build` regenerates `dist/styles.css` from `src/input.css`. Run it after changing Tailwind classes in `index.html` or `src/`, and commit the result.

### Test

```bash
npm ci
npm test
```

All tests live in `test/` and run with Node's built-in test runner. The PDF tests write sample output files to your system's temp folder so you can inspect them.

### Host it

Publish these files, keeping the same folder layout:

```
index.html
LICENSE
dist/styles.css
src/*.js
src/assets/
vendor/
```

This repository's `.github/workflows/deploy.yml` does exactly that for GitHub Pages, after running the tests. `.github/workflows/ci.yml` runs the tests, a dependency audit (`npm audit --audit-level=high`) and the CSS build on every pull request. Both install with `npm ci --ignore-scripts`, run with a read-only token (the deploy job can also publish to Pages), and don't keep checkout credentials.

Open work is listed in [TODO.md](TODO.md).

## License

This project is under the [MIT License](LICENSE): you may use, change and host your own copy, as long as you keep the license notice with it.

The files copied into `vendor/` keep their own licenses, which are included next to them:

* `pdf-lib`, and the libraries inside its build: [`vendor/pdf-lib-LICENSES.txt`](vendor/pdf-lib-LICENSES.txt) (MIT, zlib and Apache 2.0).
* The Inter font: [`vendor/fonts/Inter-OFL.txt`](vendor/fonts/Inter-OFL.txt) (SIL Open Font License 1.1).
