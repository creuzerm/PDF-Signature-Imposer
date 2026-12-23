# TODO — Shared Work List

The one work list for this repository. Rules are in [AGENTS.md](AGENTS.md). This repository is public: no personal details or links to a particular live deployment here.

## Needs the owner
- **Turn on Dependabot alerts and security updates** (Settings → Code security). They are off, so nothing warns about new advisories in the Tailwind build tools or `pdf-lib`. CI now runs `npm audit`, which catches them only when it runs.
- **Add a license.** The repository has no LICENSE file, and `package.json` says `ISC`. Without a license file others can't legally host or change their own copy, which the README invites. Pick one (the Android repos use their own LICENSE files) and make `package.json` match.
- **Old merged branches:** `add-booklet-math-tests-…`, `add-imposition-math-tests-…`, `security-hardening-…` and `test-saddle-stitch-multi-sig-…` hold nothing that isn't in `main` and can be deleted when you choose.

## Security & maintenance
- **Pin GitHub Actions to commit SHAs** (version in a comment) and add `.github/dependabot.yml` for `github-actions` and `npm`.
- **Self-host `pdf-lib`.** The page loads it from jsDelivr with an integrity hash, so a changed file is refused, but the tool then stops working if the CDN is down or blocked. Serving `node_modules/pdf-lib/dist/pdf-lib.min.js` from the site would remove the outside dependency and let `script-src` be `'self'` only.
- **Self-host the Inter font** (or use a system font stack) so the page makes no outside requests at all; today the inline `<style>` imports it from Google Fonts.
- **Move the inline `<style>` into `src/input.css`** so `style-src` can drop `'unsafe-inline'`.
- **Tailwind 4:** the build uses Tailwind 3.4. Version 4 changes configuration and class names, so treat it as its own change and compare the built page.
- **Browser test:** the tests cover the imposition maths and the page's structure, but nothing loads the page in a browser. A small Playwright test that uploads a sample PDF and checks the download would catch wiring mistakes in `src/app.js`.
- **`package.json` name:** it is `app`; a real name (for example `pdf-signature-imposer`) reads better in tooling.

## Done
- 2026-12-23 (`claude`): Code and security review. Page script moved from `index.html` to `src/app.js` so the Content Security Policy can refuse inline scripts; `script-src` narrowed to the exact `pdf-lib` file; `object-src 'none'`, `base-uri` and `form-action` added; the download's blob URL is now freed. New `test/page_security.test.js`. Workflows: concurrency, timeouts, no saved credentials, `npm ci --ignore-scripts`, and `npm audit` in CI. Builds on the earlier cleanup (PR #66). Not tried in a browser.
