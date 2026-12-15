# CLAUDE.md — Fingerprint

Rules for a session in this repository. What the page is, how it is built and what it creates outside the repo: `README.md` (and its twin `README.ru.md` — change both). History: `CHANGELOG.md`, in English.

## Commands

```bash
node selftest.js                       # everything: the page's modules, the Function, the Worker, the static files
node scripts/locale-pages.mjs --check  # /en/ and /uz/ are what the tool builds today; --write rebuilds them
node scripts/ds-sync.mjs --check       # the family layer's copies equal ds.json; --write fetches them from the origin
node scripts/ds-lint.mjs               # the design system's rules over site/assets/app.css and the pages
node scripts/chrome-check.mjs          # the bar and the footer against scripts/ds/USAGE.md
node scripts/shots.mjs                 # how the pages look: 9 full-page pictures → .shots/ (--only home, --list); CI keeps them as the artifact of `visual.yml`
node scripts/llms-full.mjs --write     # after a change of site/llms.txt or of a string in site/src/i18n/{en,ru}.js
cd worker && npm ci --ignore-scripts && npx wrangler deploy --dry-run
```

## Rules

- **No build step.** `site/` is served as it is; no framework, no npm for the page. Every import between modules and every asset link names the release (`?v=X.Y.Z`).
- **One version, six places** (`README.md`, «Versions»); `selftest.js` fails when they disagree. A release is the top entry of `CHANGELOG.md`, the tag `vX.Y.Z` and — for `X.Y.0` — a GitHub Release. The tail is `land`.
- **The Worker is deployed by hand by the owner** (`cd worker && npm run deploy`), never by an agent: say in the report when `/api/health` lags behind the page.
- **The family layer is copied, not written.** Never edit `site/ds/v1/*`, `functions/_lib/edge.js`, `scripts/locale-pages.mjs`, `scripts/ds-sync.mjs`, `scripts/ds-lint.mjs`, `scripts/chrome-check.mjs`, `scripts/shots.mjs` or `scripts/ds/USAGE.md`: they come from https://s.morgunov.tech by `ds-sync --write`, pinned in `ds.json`. A change to one is a PR in `about-me-page`.
- **The address names the language**: `/` Russian, `/en/`, `/uz/`; `/en/` and `/uz/` always open in their language. On `/` only, the family's `ds/v1/lang-init.js` moves a reader to the browser's first language the page has — unless they came from a page of this site (`document.referrer`). No language is stored. The page's own modules keep no language key, read no browser language and move nowhere; the server redirects nobody by language; the language links carry no `rel` and the pages never send `Referrer-Policy: no-referrer`.
- **One stored key, the family's and only in the browser:** `theme-preference`. `forgetStoredLanguage` in `site/src/app.js` removes what 4.3.0 stored (`lang-preference`).
- **The supercookie test is the one exception, on its button only** (`site/src/supercookie.js`, owner's go on #83): `fp_mark` as a cookie, a `localStorage` key, an IndexedDB database and a Cache Storage cache, plus `/supercookie-mark.txt` in the HTTP cache (fetched without credentials) — for a day. The cookie goes, as every cookie does, with requests to the site's own host, where neither Pages nor the Worker reads or keeps it; nothing else leaves the browser. Start-up only reads, with no request; `selftest.js` holds both.
- **Tests with third-party services are the one exception to «no new host», on their button only** (`site/src/thirdparty.js`, the block after step 6). The owner's decision on #83, 2026-12-15: «Я бы предложил сделать часть без передачи данных и отдельную часть где пользователь говорит "да, готов" и мы запускаем сторонние тесты». Hosts: ipleak.net and `<session>-<n>.ipleak.net` (DNS leak; AirVPN's, chosen by the owner over bash.ws on 2026-12-15: «ipleak.net»), `api6.ipify.org` and `api.ipify.org` (IPv6), `stun:stun.cloudflare.com:3478` (WebRTC). Before the button «Да, запустить» the block names each host, what it sees and its privacy policy (for ipleak.net, AirVPN's, said to be AirVPN's). Nothing goes to them before the click. The consent is stored nowhere. Requests carry no cookies and no Referer. A service that does not answer says «Сервис не ответил», never «no leak». Another host or test here is again the owner's decision; `selftest.js` holds all of it.
- **`/en/` and `/uz/` are built files, never edited by hand:** `site/en/index.html` and `site/uz/index.html` come from `site/index.html` and `scripts/locales.mjs` (this page's card and body rules; the words are `site/src/i18n/<lang>.js`) by the kit's `scripts/locale-pages.mjs`. After any change of `site/index.html`, of a string the rules use or of the version: `node scripts/locale-pages.mjs --write`, and commit the pages; CI runs `--check`. A new Russian text in `site/index.html` gets a rule in `scripts/locales.mjs` in the same change — the tool rewrites only what its rules name, and `selftest.js` lists the only Russian lines a built page keeps. No Function rewrites a page — `functions/` holds the middleware only.
- **Three languages, always.** A string is a key in `site/src/i18n/ru.js`, `en.js` and `uz.js`; `selftest.js` compares the keys.
- **Privacy is the product.** Everything is computed in the browser; only what the README's «Privacy» section names is sent. A new request, a new host or a new stored key is a decision of the owner, not a change.
- **Design system:** square corners, no shadows, gradients or emoji, nothing heavier than 600, colours and type from `--v4-*` tokens only (`ds-lint`).
- **How a page looks is checked by script**, not by hand in a browser: `node scripts/shots.mjs`. Which pages, widths and themes, and what is hidden so that two runs give the same bytes (`.data-value` — the reader's own data; the Worker's API is blocked), is the `shots` key of `ds.json`. A new page or a new value that changes run to run is added there.
- **Production proof** is the `x-build` header of https://fprint.morgunov.tech/ — the commit the page was built from.
