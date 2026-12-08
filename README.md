# Fingerprint

A browser privacy check: what gets learned about you while a website opens — six steps from switching on your laptop to a loaded page, on your real data and in plain words, and what to do at each step.

**Live:** https://fprint.morgunov.tech (in English: https://fprint.morgunov.tech/en/) · **API:** https://fprint.morgunov.tech/api/ · **License:** [MIT](LICENSE) · 🇷🇺 [По-русски](README.ru.md)

## What it does

The page is one walk. Each step is a card with the same parts: what was measured right now (rows of your real data), who learns it (named from the data: Apple, Microsoft or Google for the system; Google, Apple, Mozilla, Brave and others for the browser; your provider by name; Cloudflare; the site owner), how it works, why it matters, and one thing to do, specific to your system and browser.

1. **You opened your laptop** (or unlocked your phone; the wording follows the device). Model, screen, graphics card, memory, cores, battery, time zone, system languages. Nobody has this yet, but the browser will hand it to every site at step 6.
2. **The operating system started.** The system and its version, its maker, the architecture. What the maker learns at boot is explained, not measured: a web page cannot see it.
3. **You went online.** The one step with a button: "See what the provider sees" sends a single request to the site's own Worker and explains what it sends. After it: your IP, the provider's name, where the IP places you, the connection type, VPN signs, the IP's time zone.
4. **You opened the browser.** Its name and version (and the share of visitors with the same one), its maker, whether an ad blocker is at work, Do Not Track, Global Privacy Control, granted permissions, cookies.
5. **You typed the site's address.** What the DNS server logs and what the connection reveals; after the check, the TLS version and cipher, the HTTP protocol and the nearest Cloudflare node.
6. **The site loaded.** What the server got before any script (User-Agent, languages, Client Hints, the number of headers), what this page's scripts collected (the Canvas, audio and WebGL fingerprints, the fonts, a WebRTC address leak, third-party resources on this page) and the bait check for ad blockers.

Then **the sum**: who learned what, a checklist with one action per step, "Share" (a text built from your data) and "Print / Save". At the bottom, "Everything the browser handed over" keeps the raw data for the curious, including the fingerprint hashes. Russian, English and Uzbek; light, dark and high-contrast themes.

Three tiers of honesty run through every step: rows under "Measured right now" are real values from your browser; rows that need the server appear after the button at step 3; what a web page cannot see (the OS maker's telemetry, the DNS log) is explained under "How it works" and never dressed up as a measurement. The ad-blocker check is called a bait check: three hidden elements with the class names blockers hide, plus the DNT and GPC signals; nothing is loaded from anywhere.

## API

The Worker behind the button at step 3 is public at **https://fprint.morgunov.tech/api/**, on the site's own host: no key, no sign-up, 60 requests per minute per IP. Its original address on workers.dev is off since 4.0.0.

```sh
# What a server sees about you before any JavaScript runs, as plain text
curl https://fprint.morgunov.tech/api/check

# The same as JSON
curl -H 'Accept: application/json' https://fprint.morgunov.tech/api/check

# A report for an IP or a domain (for a domain also certificates and security headers)
curl 'https://fprint.morgunov.tech/api/scan?target=example.com'

# Anonymous aggregate stats; the deployed version
curl https://fprint.morgunov.tech/api/stats
curl https://fprint.morgunov.tech/api/health
```

`/api/whoami` is what the page calls: the same JSON as `/api/check`, and each call adds one to the anonymous stats. `/api/speedtest/ping`, `/api/speedtest/download?size=N` (100 KB to 25 MB) and `POST /api/speedtest/upload` stay for API users; the page no longer runs a speed test.

## Privacy

- **Computed in your browser:** every row of the walk, the device and OS guesses, the bait check and the WebRTC probe (it gathers ICE host candidates with no STUN server, so it sends nothing). The page does not upload them, and no third party sees them. The page runs no script from another origin.
- **The Worker** answers at https://fprint.morgunov.tech/api/, the same host as the page, and gets your IP and request headers, as any server does. On page load the page only reads aggregate stats from it. A per-IP rate-limit counter lives in Workers KV and expires after 60 seconds.
- **The button at step 3** calls `/api/whoami` (your IP, Cloudflare's location and ASN for it, your headers; returned to you, not stored) and `/api/scan` for your IP. The scan sends your IP to ipquery.io (ipinfo.io as fallback) for location, ISP and connection type, and to Google DNS (`dns.google`) for the reverse record and four blocklist lookups. The report is cached in KV under your IP for one hour. Only if the Worker is down does the browser ask public IP services directly: ipapi.co and freeipapi.com, then ipify.org and myip.com if those fail too.
- **Scanning a domain** (`/api/scan?target=example.com`, API only; the page never sends one) also asks Google DNS for the domain's records, crt.sh for its certificates (certificate transparency logs), and sends a `HEAD` request to the domain itself over https, then http if that fails, following redirects, to read its security headers: a domain that redirects gets more than one request, and the headers are read from the final address. Those services see the scanned domain, and ipquery.io and the blocklists see its resolved address, not yours. There is no WHOIS lookup; the `whois` field stays `null` for compatibility.
- **Anonymous stats:** each `/api/whoami` call adds one to aggregate counters: total checks, browser and major version, OS, country, TLS version. No IP, no ID, no timestamps. The page uses them for the "Checked N times" line at the end of the page and the "N% of visitors" note on the browser row (after 100 checks). Anyone can read them at `/api/stats`. The counters are a read-modify-write of one KV key, so concurrent visits can lose an increment: they are decoration, not analytics.
- **Logs:** the Worker writes Workers Logs for one request in ten: which upstream failed or answered, how long it took, and the error's name or status (`TypeError`, `HTTP 429`). No IP, user agent, scanned target, header or body, and no error message, which can quote an address; Cloudflare's per-request invocation logs (URL, headers, location) are off. Cloudflare keeps these lines for a few days.
- **Stylesheets and fonts** (the morgunov.tech design system, IBM Plex) load from https://s.morgunov.tech/ds/v1/, the author's own site: as any server it sees your IP and browser, it sets no cookies and runs no analytics, and those requests carry nothing about the fingerprint. If that host is unreachable the page keeps working on the system font.

## How it's built

- `site/` is what Cloudflare Pages serves. No build step, no framework, no npm: the browser loads the ES modules as they are. `index.html` is the markup (the intro in Russian, readable without JavaScript, and the JSON-LD block), `assets/app.css` the styles, built on the tokens of the morgunov.tech design system (`https://s.morgunov.tech/ds/v1/`: `fonts`, `tokens`, `base` and `components` are linked from the `<head>` at their content-hashed addresses; the guide is `ds/v1/USAGE.md` in [about-me-page](https://github.com/morgunovtech/about-me-page). The chrome is the family's, as the guide's "Service chrome" requires: the bar with the `MORGUNOV.TECH / FINGERPRINT` mark, the language and theme menus, the buttons and the footer are the markup and the rules of s.morgunov.tech, and `app.css` lays out only the walk by the layer's rules: square corners, no shadows, no emoji, nothing heavier than 600, every size and gap from the layer's scale, one caption style — sans caps — and mono never in caps), and `src/` the code:
  - `app.js` — start-up, the language switch and the chrome's words in the page's language, the render flow, the button at step 3; `config.js` (addresses, `APP_VERSION`), `state.js` (what the page knows so far), `dom.js` (helpers).
  - `year.js` — a plain deferred script on both pages: the year of the footer from the visitor's clock. The footer itself is in the markup of `index.html` and `404.html`, with a year as the fallback for a reader without JavaScript.
  - `theme-init.js` — a plain script in the `<head>`, not a module: the theme before first paint (`data-theme` on `<html>`, the attribute the tokens switch on; `auto` follows the system setting) from `theme-preference`, the key the family's chrome script uses (the key is per origin, so the choice stays on this page).
  - `chrome.js` — the family chrome's script: the theme and language menus (one open at a time, Escape, arrow keys) and the theme itself. It is a copy of `https://s.morgunov.tech/ds/v1/chrome.js`, kept on this origin so the page runs no script from another one; its `?v=` in `index.html` and `404.html` is the content hash of the copy (the first eight hex digits of its SHA-1), and `selftest.js` fails if the two disagree. To update it, copy the file again and put the new hash in both pages.
  - `walk.js` — the six steps, the sum and the raw-data section, built from the snapshot and the state.
  - `i18n/ru.js`, `en.js`, `uz.js` — every string of the page, the same keys in each file.
  - `signals.js` — the signals the browser reveals, sampled once per page view (Canvas, one audio rendering, one WebGL context, fonts, permissions, …), the snapshot and its hash.
  - `device.js` — device, OS and browser guesses from the User-Agent, Client Hints and hardware signals, and the named parties behind them.
  - `network.js` — everything that leaves the browser: the Worker (`/api/whoami`, `/api/scan`, `/api/stats`), the public IP services used only when the Worker is down, the VPN heuristics and the WebRTC probe.
  - `trackers.js` (the bait check and the browser-data consistency check), `share.js` (share and save).
  Plus `_headers`, `404.html`, `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, the link-preview cards and `probe-64k.bin` — 64 KB of random bytes that the TofsDevOps reachability probe downloads to see whether a response of a real size arrives whole; nothing links to it and no visitor loads it.
- **`/en/` and link previews.** LinkedIn, Telegram and other link previews read the `og:` tags without running the page, so the English page needs English tags in the HTML itself. `functions/en/index.js` is a Pages Function that serves `/en/` as `site/index.html` with its `<head>` tags rewritten in English (`html lang`, description, canonical, `og:title`, `og:url`, image, `og:locale` and the `twitter:` twins). It rewrites the `<title>` element too (since 3.1.2), with the string the page's script sets for English after load, so search engines and readers without JavaScript get the English title on `/en/`. Since 3.3.4 it rewrites the body as well — the heading, the intro, the skip link, the labels of the language and theme menus and (since 3.3.7) the footer's privacy line — and the JSON-LD description: AI assistants and text-only crawlers read the HTML without running it, and until then they got a Russian page under `<html lang="en">`. The body's words are read from `site/src/i18n/en.js` itself (the Function fetches the module from the site's assets and reads its plain strings), so the English text has one home; the Russian intro goes into a `<template lang="ru">` at the start of the intro block, where the page takes it from for a switch to Russian in place. The page picks English from the address. The cards are PNG, 1200×630, because LinkedIn and most messengers do not show SVG: `share-card.png` for `/`, `share-card-en.png` for `/en/`. They are renders of the family's share-card template (the morgunov.tech design system, `templates/share-card`, cards `fingerprint-ru` and `fingerprint-en`; the rules are its `guidelines/IMAGERY.md`), so a Fingerprint link looks like every other morgunov.tech link in a feed. To change a card, change its text in the template's `cards.js`, render it there and copy the PNG here; a card drawn by hand in this repo would drift from the family again.
- **For search engines and AI assistants:** the `<head>` of `index.html` carries the Yandex Webmaster verification meta and a JSON-LD `WebApplication` block (data the browser never runs; the author is the same `Person` as on s.morgunov.tech); `robots.txt` is one group — `*` and the named AI crawlers — with one `Content-Signal: search=yes, ai-input=yes, ai-train=yes` line ([contentsignals.org](https://contentsignals.org)): a crawler with a group of its own would ignore `*`, and Yandex reports each such line as an unknown directive; every answer of the API carries `X-Robots-Tag: noindex`, and the old `/headers` redirects to the page (`_redirects`); `llms.txt` describes the page, its privacy and the API in plain text, and `llms-full.txt` adds the page's own words for the six steps (how it works, why it matters, what to do on each system and browser) in English and Russian — the walk shows them only after its script runs. `node scripts/llms-full.mjs --write` builds it from `llms.txt` and `site/src/i18n/{en,ru}.js`; `selftest.js` fails when the committed file is stale.
- `worker/` is the Cloudflare Worker `fingerprint-api` in plain JavaScript, no runtime dependencies: `src/index.js` is the router (`/api/scan`, `/api/speedtest/*`, `/api/stats`, `/api/health`), `src/whoami.js` builds `/api/whoami` and `/api/check` (plain text for `curl`) from the request, `src/collector.js` runs the `providers/` for a scan, `src/log.js` decides what a log line may say about a failure. Workers KV holds the scan cache (one hour), the stats and the rate limit (60 requests per minute per IP).
- `selftest.js` imports the page's modules into Node with a stub DOM and browser APIs and checks the helpers, the strings (the same keys in the three languages, every key the modules read present), the walk (six steps with real values, the named parties, the controls, the languages), the check from the button at step 3 end to end (steps 3, 5 and 6, the sum, the share text, the raw data), the Worker's `whoami`, providers and scan, plus the static files: the JSON-LD parses and names the canonical address, `robots.txt` is one group with one content-signal line, every API answer says `noindex`, `llms.txt` links the site, the repository and the author, both preview cards are 1200×630 PNGs, and the `/en/` Function finds every tag and every part of the body it rewrites, reads exactly the strings `site/src/i18n/en.js` exports, leaves no Russian on the English page (but the author's name in the JSON-LD and «Русский» in the language menu) and uses the same English texts as the page. CI runs it on every PR, along with a Worker dry-run build, `npm audit` and gitleaks.
- **Versions.** One number names a release and lives in six places that must agree: `APP_VERSION` in `site/src/config.js`, the build mark in the footer markup of `index.html` and `404.html` (the version as a link to `CHANGELOG.md` on GitHub, the family's rule since 3.3.0; the page has no changelog of its own any more), `VERSION` in `worker/src/index.js` (what `/api/health` reports), `version` in `worker/package.json`, the top entry of [CHANGELOG.md](CHANGELOG.md), and the `?v=` of every script and stylesheet address in `index.html` and `404.html` and of every `import` between the modules, so a release is atomic for a browser that cached the previous one (`site/_headers` also makes `/src/*` and `/assets/*` revalidate on every visit, like the page). `selftest.js` fails when any of them disagrees. The deployed commit is the `X-Build` header of `/` and `/en/` (`functions/_middleware.js`; `site/_routes.json` keeps Functions off the static files). To bump the addresses: `sed -E -i '' "s/\?v=[0-9]+\.[0-9]+\.[0-9]+/?v=X.Y.Z/g" site/index.html site/404.html site/src/*.js site/src/i18n/*.js` (macOS sed; GNU sed takes `-i` without the empty argument — the pattern touches only release numbers, not the design-system hashes). Releases are tagged `vX.Y.Z` on `main`; versions follow SemVer from 2.2.0 (earlier ones had two parts).

## Run locally

Wrangler needs Node.js 22 or newer.

```sh
# Site: serves site/ at http://localhost:3000
npx wrangler pages dev --port 3000

# Worker: http://localhost:8787, KV simulated locally
cd worker && npm ci && npx wrangler dev

# Self-test: no install needed
node selftest.js
```

The page talks to the deployed Worker at https://fprint.morgunov.tech (`WORKER_API` in `site/src/config.js`). From `localhost` that is a cross-origin call: port 3000 is in the Worker's `ALLOWED_ORIGINS`; on the default port 8788 CORS blocks those calls. To try your local Worker, point `WORKER_API` at `http://localhost:8787`.

## Deploy

- **Site:** Cloudflare Pages deploys `main` and serves `site/` (`pages_build_output_dir` in the root `wrangler.toml`), plus the Functions in `functions/`: `/en/` and the `X-Build` middleware.
- **Worker:** deployed by hand with `cd worker && npm run deploy` (runs `wrangler deploy`). `worker/wrangler.toml` holds the `CACHE` KV binding, `ALLOWED_ORIGINS`, the route `fprint.morgunov.tech/api/*`, which sends `/api/` on the site's own host to the Worker instead of Pages, and `workers_dev = false`: the Worker answers on that route only.

For your own copy: create a KV namespace (`npx wrangler kv namespace create CACHE`), put its id in `worker/wrangler.toml`, set `ALLOWED_ORIGINS` to your site, replace the route with one on your own zone, or delete it and set `workers_dev = true` (the Worker then answers on workers.dev only), and in `site/src/config.js` point `WORKER_API` at your Worker. There are no secrets to configure: ipquery.io, ipinfo.io, Google DNS and crt.sh are used without a key.

## What it creates outside the repo

- A Cloudflare Pages project `fingerprint` (the root `wrangler.toml`), serving `main` on the custom domain fprint.morgunov.tech; its DNS record is in the morgunov.tech zone. https://fingerprint-66l.pages.dev is the project's technical Cloudflare host: its pages redirect (301) to fprint.morgunov.tech (`functions/_middleware.js`), and `site/_headers` tells search engines not to index the rest. The Function in `functions/en/` deploys with the project. Teardown: delete the project and the DNS record in the Cloudflare dashboard.
- A Cloudflare Worker `fingerprint-api` (`worker/wrangler.toml`) on the route `fprint.morgunov.tech/api/*` (its workers.dev address is off), with the KV namespace `fingerprint-api-CACHE` bound as `CACHE` (its id is in `worker/wrangler.toml`). Teardown: `cd worker && npx wrangler delete` removes the Worker and its route; then delete the KV namespace (`npx wrangler kv namespace delete --namespace-id <id>`, or the dashboard).
- Search consoles: Yandex Webmaster (the `yandex-verification` meta in `site/index.html`), Google Search Console (a URL-prefix property, verified through the morgunov.tech domain property; no tag in the repo) and Bing Webmaster Tools (the site imported from Search Console). Remove the properties there.
- Monitoring: TofsDevOps, the owner's own bot, watches fprint.morgunov.tech. It is configured in the bot, not in this repository. Teardown: remove the site there.
- SonarQube Cloud: the GitHub App on this repository and the project `morgunovtech_Fingerprint` (analysed from CI: settings in `sonar-project.properties`, a SonarQube Cloud token in the Actions secret `SONAR_TOKEN`; Automatic Analysis is off). Teardown: delete the project on sonarcloud.io, revoke the token (sonarcloud.io → My Account → Security), delete the secret (`gh secret delete SONAR_TOKEN -R morgunovtech/Fingerprint`) and remove the repository from the app's installation.
- On GitHub: branch protection on `main` with the required checks `selftest · worker` and `secrets`, «Allow auto-merge» for the Dependabot workflow, Dependabot itself.
- No API keys anywhere: ipquery.io, ipinfo.io, Google DNS and crt.sh are used without a key.

---
Built by [Semyon Morgunov](https://s.morgunov.tech) with Claude Code as pair programmer.
