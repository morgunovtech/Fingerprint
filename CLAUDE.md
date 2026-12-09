# CLAUDE.md — Fingerprint

Rules for a session in this repository. What the page is, how it is built and what it creates outside the repo: `README.md` (and its twin `README.ru.md` — change both). History: `CHANGELOG.md`, in English.

## Commands

```bash
node selftest.js                       # everything: the page's modules, the Functions, the Worker, the static files
node scripts/ds-sync.mjs --check       # the family layer's copies equal ds.json; --write fetches them from the origin
node scripts/ds-lint.mjs               # the design system's rules over site/assets/app.css and the pages
node scripts/chrome-check.mjs          # the bar and the footer against scripts/ds/USAGE.md
node scripts/llms-full.mjs --write     # after a change of site/llms.txt or of a string in site/src/i18n/{en,ru}.js
cd worker && npm ci --ignore-scripts && npx wrangler deploy --dry-run
```

## Rules

- **No build step.** `site/` is served as it is; no framework, no npm for the page. Every import between modules and every asset link names the release (`?v=X.Y.Z`).
- **One version, six places** (`README.md`, «Versions»); `selftest.js` fails when they disagree. A release is the top entry of `CHANGELOG.md`, the tag `vX.Y.Z` and — for `X.Y.0` — a GitHub Release. The tail is `land`.
- **The Worker is deployed by hand by the owner** (`cd worker && npm run deploy`), never by an agent: say in the report when `/api/health` lags behind the page.
- **The family layer is copied, not written.** Never edit `site/ds/v1/*`, `functions/_lib/edge.js`, `scripts/ds-sync.mjs`, `scripts/ds-lint.mjs`, `scripts/chrome-check.mjs` or `scripts/ds/USAGE.md`: they come from https://s.morgunov.tech by `ds-sync --write`, pinned in `ds.json`. A change to one is a PR in `about-me-page`.
- **The language is the address**: `/` Russian, `/en/`, `/uz/`. No stored language, no `navigator.language`, no redirect from `/`. The theme is `theme-preference`, the only key the page stores.
- **Three languages, always.** A string is a key in `site/src/i18n/ru.js`, `en.js` and `uz.js`; `selftest.js` compares the keys.
- **Privacy is the product.** Everything is computed in the browser; only what the README's «Privacy» section names is sent. A new request, a new host or a new stored key is a decision of the owner, not a change.
- **Design system:** square corners, no shadows, gradients or emoji, nothing heavier than 600, colours and type from `--v4-*` tokens only (`ds-lint`).
- **Production proof** is the `x-build` header of https://fprint.morgunov.tech/ — the commit the page was built from.
