# How it's built

Part of the [README](../README.md) of Fingerprint. Tests, versions and running it locally: [development.md](development.md); hosting: [deploy.md](deploy.md).

## The page

`site/` is what Cloudflare Pages serves. No build step, no framework, no npm: the browser loads the ES modules as they are.

`index.html` is the markup (the intro in Russian, readable without JavaScript, and the JSON-LD block), `assets/app.css` the styles, built on the tokens of the morgunov.tech design system (`https://s.morgunov.tech/ds/v1/`: `fonts`, `tokens`, `base` and `components` are linked from the `<head>` at their content-hashed addresses; the guide is `ds/v1/USAGE.md` in [about-me-page](https://github.com/morgunovtech/about-me-page). The chrome is the family's, as the guide's "Service chrome" requires: the bar with the `MORGUNOV.TECH / FINGERPRINT` mark, the language and theme menus, the buttons and the footer are the markup and the rules of s.morgunov.tech, and `app.css` lays out only the walk by the layer's rules: square corners, no shadows, no emoji, nothing heavier than 600, every size and gap from the layer's scale, one caption style — sans caps — and mono never in caps), and `src/` the code:

- `app.js` — start-up, the language switch and the chrome's words in the page's language, the render flow, the button at step 3; `config.js` (addresses, `APP_VERSION`), `state.js` (what the page knows so far), `dom.js` (helpers).
- `year.js` — a plain deferred script on both pages: the year of the footer from the visitor's clock. The footer itself is in the markup of `index.html` and `404.html`, with a year as the fallback for a reader without JavaScript.
- `lang-404.js` — a plain script in the `<head>` of `404.html`: the page says the same thing in three languages, and the script marks the language of the address (`/en/…`, `/uz/…`, otherwise Russian) in the bar's language menu.
- `walk.js` — the six steps, the sum and the raw-data section, built from the snapshot and the state.
- `i18n/ru.js`, `en.js`, `uz.js` — every string of the page, the same keys in each file. English is written by hand whole. Russian and Uzbek keep only their functions with grammar or branches of their own (the plural of fonts, the verdicts of the tests) and, for Uzbek, the intro; everything else — the plain strings and the templates with `{placeholders}` that `i18n/dictionary.js` turns into functions — is JSON at the repository root: `i18n/ru.json`, written by hand, and `i18n/uz.json`, the build of the family's `scripts/tilmoch.mjs` (a copy pinned in `ds.json`, its `translate` key) from `ru.json` and the translation memory `scripts/uz/strings.json`. The memory maps every Russian string to its Uzbek, so Tilmoch is asked only for a string it lacks, and a correction of the Uzbek is made in the memory, never in the built file. Since old browsers import no JSON, `scripts/strings.mjs` builds `i18n/ru.strings.js` and `uz.strings.js` from the JSON; the page imports those. After a change of `i18n/ru.json`: `node scripts/tilmoch.mjs --translate` (the owner's paid key, `TILMOCH_API_KEY`, from the environment — never in a file here, a log or a commit), then `node scripts/strings.mjs --write` and `node scripts/locale-pages.mjs --write`; CI runs `tilmoch.mjs --check` and `strings.mjs --check`.
- `signals.js` — the signals the browser reveals, sampled once per page view (Canvas, one audio rendering, one WebGL context, fonts, permissions, …), the snapshot and its hash.
- `device.js` — device, OS and browser guesses from the User-Agent, Client Hints and hardware signals, and the named parties behind them.
- `network.js` — everything that leaves the browser: the Worker (`/api/whoami`, `/api/scan`, `/api/stats`), the public IP services used only when the Worker is down, the VPN heuristics and the WebRTC probe.
- `trackers.js` (the bait check), `supercookie.js` (the supercookie test at step 6: the mark in five places, read, written, removed), `share.js` (share and save), `thirdparty.js` (the tests with third-party services after step 6, sent only from their button).

Plus `_headers`, `_redirects`, `_routes.json`, `404.html`, `.well-known/security.txt`, `supercookie-mark.txt` (the supercookie test's file for the HTTP cache), `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, the link-preview cards and `probe-64k.bin` — 64 KB of random bytes that the TofsDevOps reachability probe downloads to see whether a response of a real size arrives whole; nothing links to it and no visitor loads it.

## The scripts of the chrome

`site/ds/v1/` — the three scripts of the family chrome, copies of `https://s.morgunov.tech/ds/v1/` kept on this origin so the page runs no script from another one ([The family layer](#the-family-layer)): `theme-init.js`, a plain script in the `<head>` — the theme before first paint (`data-theme` on `<html>`, the attribute the tokens switch on; `auto` follows the system setting) from `theme-preference`; `lang-init.js`, a plain script in the `<head>` of `index.html`, after the `hreflang` lines it reads — the language of `/` (the next section); and `chrome.js` — the theme and language menus (one open at a time, Escape, arrow keys) and the theme itself. `theme-preference` is the one key the page keeps (per origin, so a choice stays on this page). Their `?v=` in `index.html` and `404.html` is the content hash of the copy.

## The language of an address

The address names the language, the rule of every morgunov.tech page: `/` is Russian, `/en/` English, `/uz/` Uzbek, and `/en/` and `/uz/` open in their language for everyone who follows the link. `/` alone has one more step, the family's `lang-init.js` (since 4.3.0): before the page is drawn, the browser moves (`location.replace`, the query and the anchor kept) to the page of the first language in the browser's list (`navigator.languages`) that the page has — unless the reader came to `/` from a page of this site (`document.referrer` against the page's own origin): they followed a link to `/`, so `/` is their choice.

No language is stored (since 4.3.1; 4.3.0 kept the menu's pick under `lang-preference` for a day, and the page removes that value at start). A reader whose language is Russian, or none of the three, stays on `/`. Crawlers and driven browsers (`navigator.webdriver`, a bot user agent) are not moved, so a search engine finds the Russian page at `/`.

The server takes no part: it redirects nobody by `Accept-Language` and sets no cookie. Every item of the language menu is a link to that language's page; the page's script follows it in place (the walk and a finished network check stay) and moves the address; on the 404 page, or in a new tab, the link is followed and its referrer keeps the reader on `/`. The pick holds while the visit lasts: `/` opened anew — a bookmark, a typed address — follows the browser again. `app.js` itself reads only the address.

## The pages of `/en/` and `/uz/`

LinkedIn, Telegram and other link previews read the `og:` tags without running the page, and search engines, AI assistants and readers without JavaScript read the HTML as it arrives. So the page of a language is a whole page written in that language, and a file: `site/en/index.html` and `site/uz/index.html` (since 4.4.0; from 2.4.0 a Pages Function rewrote `site/index.html` on every request of `/en/`, and from 4.2.0 of `/uz/`).

`site/index.html`, the Russian page, is the only one written by hand. The other two are built from it before deploy and committed: `node scripts/locale-pages.mjs --write` after a change of the page, of a word or of the version; `--check`, in CI and in `selftest.js`, fails when a committed page is not what the tool gives today, or when a rule no longer finds its place in the page — a built page never silently keeps a Russian line. A built page opens with a comment saying where it comes from and is never edited by hand.

The tool is the family kit's (`scripts/locale-pages.mjs`, a copy pinned in `ds.json`). It writes what every morgunov.tech service has: the `<head>` of the language (`html lang`, the `<title>`, the description, canonical, `og:title`, `og:url`, the image, `og:locale`, the `twitter:` twins and the JSON-LD description) and the language switch of the bar. `scripts/locales.mjs` hands it what only this page knows — the card of each language and the rules of the body: the heading, the intro, the skip link, the labels of the theme menu, the footer's privacy line and the note that the page is a machine translation (`#machine-note`, shown on `/uz/` only: machine-translated from Russian with the help of Tilmoch, «Tilmoch yordamida», so inaccuracies are possible).

Uzbek is written with the family's one apostrophe — o‘ and g‘ with U+2018, every other glottal stop with U+2019, never ʻ or ʼ (`selftest.js`).

Every word comes from `site/src/i18n/en.js` and `uz.js`, the strings the page's script sets after load, so the text of a language has one home and a reader without JavaScript gets the page a reader with it does; the Russian intro goes into a `<template lang="ru">` at the start of the intro block, where the page takes it from for a switch to Russian in place. `/uz/` has a card of its own, in Uzbek, since 4.7.0. Cloudflare Pages itself moves `/en` to `/en/` and `/uz` to `/uz/`. The page picks its language from the address.

## Link previews

The cards are PNG, 1200×630, because LinkedIn and most messengers do not show SVG: `share-card.png` for `/`, `share-card-en.png` for `/en/`, `share-card-uz.png` for `/uz/`. They are renders of the family's share-card template (the morgunov.tech design system, `templates/share-card`, cards `fingerprint-ru` and `fingerprint-en`; the rules are its `guidelines/IMAGERY.md`), so a Fingerprint link looks like every other morgunov.tech link in a feed. To change a card, change its text in the template's `cards.js`, render it there and copy the PNG here; a card drawn by hand in this repo would drift from the family again.

The Uzbek card is the one exception for now: the template has no `fingerprint-uz` card, so 4.7.0 rendered it outside the template in the template's layout, faces and colours, with Tilmoch's words; the same render of the Russian words differs from `share-card.png` by 0.3 of 255 per pixel on average. When the template gets a `fingerprint-uz` card, its render replaces this file.

## Search engines and AI assistants

The `<head>` of `index.html` carries the Yandex Webmaster verification meta and a JSON-LD `WebApplication` block (data the browser never runs; the author is the same `Person` as on s.morgunov.tech); `robots.txt` is one group — `*` and the named AI crawlers — with one `Content-Signal: search=yes, ai-input=yes, ai-train=yes` line ([contentsignals.org](https://contentsignals.org)): a crawler with a group of its own would ignore `*`, and Yandex reports each such line as an unknown directive; every answer of the API carries `X-Robots-Tag: noindex`, and the old `/headers` redirects to the page (`_redirects`).

`llms.txt` describes the page, its privacy and the API in plain text, and `llms-full.txt` adds the page's own words for the six steps (how it works, why it matters, what to do on each system and browser) in English and Russian — the walk shows them only after its script runs. `node scripts/llms-full.mjs --write` builds it from `llms.txt` and `site/src/i18n/{en,ru}.js`; `selftest.js` fails when the committed file is stale.

## The Worker

`worker/` is the Cloudflare Worker `fingerprint-api` in plain JavaScript, no runtime dependencies: `src/index.js` is the router (`/api/scan`, `/api/speedtest/*`, `/api/stats`, `/api/health`), `src/whoami.js` builds `/api/whoami` and `/api/check` (plain text for `curl`) from the request and decides whether a call is the page's own and is counted (`isPageCheck`), `src/collector.js` runs the `providers/` for a scan, `src/log.js` decides what a log line may say about a failure, `src/cache.js` keeps the scan reports (KV, or a map in memory when the binding is missing; `wrangler dev` simulates KV locally).

Workers KV holds the scan cache (one hour), the stats and the rate limit (60 requests per minute per IP). `/api/health` is answered before the limit and makes no KV call (since 4.4.1): the uptime monitor's probe every five minutes must not spend the account's daily KV writes.

## The family layer

What this page shares with the other morgunov.tech pages is not written here a second time: it is copied from the author's site and pinned by hash in `ds.json`. `site/ds/v1/chrome.js`, `site/ds/v1/theme-init.js` and `site/ds/v1/lang-init.js` are the chrome's scripts; `functions/_lib/edge.js` is the server helpers (the technical host's redirect, the `X-Build` header, the client's address and the rate limit the Worker uses); `scripts/locale-pages.mjs` builds the pages of `/en/` and `/uz/` ([above](#the-pages-of-en-and-uz)); `scripts/ds-sync.mjs`, `scripts/ds-lint.mjs` and `scripts/chrome-check.mjs` are the checks, and `scripts/ds/USAGE.md` is the contract they check against.

Never edit a copy by hand: `node scripts/ds-sync.mjs --write` fetches the files from https://s.morgunov.tech and moves the `?v=` pins of every page, the built ones too (the stylesheets load from that host and are pinned the same way), `--check` fails when a copy differs from `ds.json`.

`ds-lint` holds `site/assets/app.css` and the pages to the design system's rules (sizes from the scale, weights, no radius, shadow or gradient); `chrome-check` holds the bar and the footer of every page — `/`, `/en/`, `/uz/` and the 404 page — to the contract — the language menu as links, the four themes, the build mark equal to the top entry of `CHANGELOG.md`. CI runs the three and `locale-pages --check`; `.github/workflows/ds-sync.yml` opens a PR once a week when the origin has changed.

`scripts/shots.mjs` is the layer's too: it serves `site/` the way Pages does and takes a full-page picture of every page the `shots` key of `ds.json` lists — `/`, `/en/`, `/uz/` and the 404 page at three widths, the dark theme once, nine pictures. The reader's own values (`.data-value`) are hidden and the Worker's API is blocked, so two runs give the same bytes and a picture changes only when the page does. `.github/workflows/visual.yml` takes them on every pull request and keeps them seven days as the run's artifact; the side-by-side comparison with `main` on the pull request (Argos) is off until its project exists — the workflow's header says what turns it on.

The steps of `visual.yml` and `ds-sync.yml`, the Dependabot auto-merge and the steps of the `secrets` job (gitleaks) are the family's as well: each is called from [morgunovtech/ci](https://github.com/morgunovtech/ci), pinned to a commit.
