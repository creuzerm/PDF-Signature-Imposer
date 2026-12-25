# TODO — Shared Work List

The one work list for this repository. Rules are in [AGENTS.md](AGENTS.md). This repository is public: no personal details or links to a particular live deployment here.

## Needs the owner
- **Turn on Dependabot alerts and security updates** (Settings → Code security). They are off, so nothing warns about new advisories in the Tailwind build tools or `pdf-lib`. CI now runs `npm audit`, which catches them only when it runs.
- **Old merged branches:** `add-booklet-math-tests-…`, `add-imposition-math-tests-…`, `security-hardening-…` and `test-saddle-stitch-multi-sig-…` hold nothing that isn't in `main` and can be deleted when you choose.

## Security & maintenance
- **Tailwind 4:** the build uses Tailwind 3.4. Version 4 changes configuration and class names, so treat it as its own change and compare the built page.
- **Browser test:** the tests cover the imposition maths and the page's structure, but nothing loads the page in a browser. A small Playwright test that uploads a sample PDF and checks the download would catch wiring mistakes in `src/app.js`.

## Done
- 2026-12-25 (`claude`): GitHub Actions in CI and the Pages deploy are pinned to commit SHAs, with the version in a comment; Dependabot keeps them current.
- 2026-12-24 (`claude`): After a rejected pick (not a PDF, or over 50 MB), choosing a readable PDF turns the Repaginate button back on; an unreadable PDF leaves it off. Found in an October Codex review that was never acted on. `test/file_select.test.js` drives `src/app.js` with a small stand-in page. Not tried in a browser.
- 2026-12-24 (`claude`): Added an MIT license, matching the Android repos, and `vendor/pdf-lib-LICENSES.txt` with the notices for `pdf-lib` and the libraries inside its build. Added `.github/dependabot.yml`: grouped pull requests once a month for GitHub Actions, the packages copied into `vendor/`, and the build tools.
- 2026-12-24 (`claude`): The page loads nothing from other sites. `pdf-lib` 1.17.1 (byte-identical to the jsDelivr file, same integrity hash) and the Inter font (from `@fontsource/inter`) are served from `vendor/`; the `<style>` block moved into `src/input.css`; the Content Security Policy is `'self'` only for scripts, styles and fonts. Tests check the policy and that `vendor/` matches `node_modules`. `package.json` is now named `pdf-signature-imposer`. Not tried in a browser.
- 2026-12-23 (`claude`): Code and security review. Page script moved from `index.html` to `src/app.js` so the Content Security Policy can refuse inline scripts; `script-src` narrowed to the exact `pdf-lib` file; `object-src 'none'`, `base-uri` and `form-action` added; the download's blob URL is now freed. New `test/page_security.test.js`. Workflows: concurrency, timeouts, no saved credentials, `npm ci --ignore-scripts`, and `npm audit` in CI. Builds on the earlier cleanup (PR #66). Not tried in a browser.
