# Development

Part of the [README](../README.md) of Fingerprint. The commands for every check CI runs are in [CLAUDE.md](../CLAUDE.md).

## Run locally

Wrangler needs Node.js 22 or newer.

```sh
# Site: serves site/ at http://localhost:3000
npx wrangler pages dev --port 3000

# Worker: http://localhost:8787, KV simulated locally
cd worker && npm ci && npx wrangler dev

# Self-test: no install needed
node selftest.js

# How the pages look: nine full-page pictures in .shots/ (needs Chrome)
node scripts/shots.mjs
```

The page talks to the deployed Worker at https://fprint.morgunov.tech (`WORKER_API` in `site/src/config.js`). From `localhost` that is a cross-origin call: port 3000 is in the Worker's `ALLOWED_ORIGINS`; on the default port 8788 CORS blocks those calls. To try your local Worker, point `WORKER_API` at `http://localhost:8787`.

## Tests

`selftest.js` imports the page's modules into Node with a stub DOM and browser APIs and checks the helpers, the strings (the same keys in the three languages, every key the modules read present), the walk (six steps with real values, the named parties, the controls, the languages), the check from the button at step 3 end to end (steps 3, 5 and 6, the sum, the share text, the raw data), the Worker's `whoami`, providers and scan, the counters (a check from the page adds one; `curl`, a `HEAD`, a monitor, a crawler and a headless browser add nothing).

It also checks the static files: the JSON-LD parses and names the canonical address, `robots.txt` is one group with one content-signal line, every API answer says `noindex`, `llms.txt` links the site, the repository and the author, the three preview cards are 1200×630 PNGs, and the pages of `/en/` and `/uz/` are what `scripts/locale-pages.mjs` builds today from `site/index.html` — every tag of the head and every part of the body found, no Russian left on them (but the author's name in the JSON-LD and «Русский» in the language menu), their words the ones the page's script sets — while `functions/` holds the middleware and nothing that rewrites a page; the family's `lang-init.js` is run over this page's `hreflang` lines (who is moved from `/`, and where), and no module of the page's own keeps anything in the browser's storage.

CI runs it on every PR, along with a Worker dry-run build, `npm audit` and gitleaks.

## Versions

One number names a release and lives in six places that must agree: `APP_VERSION` in `site/src/config.js`, the build mark in the footer markup of `index.html` and `404.html` (the version as a link to `CHANGELOG.md` on GitHub, the family's rule since 3.3.0; the page has no changelog of its own any more), `VERSION` in `worker/src/index.js` (what `/api/health` reports), `version` in `worker/package.json`, the top entry of [CHANGELOG.md](../CHANGELOG.md), and the `?v=` of every script and stylesheet address in `index.html` and `404.html` and of every `import` between the modules, so a release is atomic for a browser that cached the previous one (`site/_headers` also makes `/src/*` and `/assets/*` revalidate on every visit, like the page).

`selftest.js` fails when any of them disagrees. The deployed commit is the `X-Build` header of `/`, `/en/` and `/uz/` (`functions/_middleware.js`; `site/_routes.json` keeps Functions off the static files).

To bump the addresses: `sed -E -i '' "s/\?v=[0-9]+\.[0-9]+\.[0-9]+/?v=X.Y.Z/g" site/index.html site/404.html site/src/*.js site/src/i18n/*.js` (macOS sed; GNU sed takes `-i` without the empty argument — the pattern touches only release numbers, not the design-system hashes), then `node scripts/locale-pages.mjs --write` for the pages of `/en/` and `/uz/`, which carry the same addresses and the same build mark.

Releases are tagged `vX.Y.Z` on `main`; versions follow SemVer from 2.2.0 (earlier ones had two parts).
