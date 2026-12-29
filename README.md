# Fingerprint

See what a website can learn about you, in the browser you are using right now. Six steps, from switching on your laptop to a loaded page: what was measured, who learns it, and one thing you can do about it at each step.

**Live:** https://fprint.morgunov.tech (in English: https://fprint.morgunov.tech/en/, in Uzbek: https://fprint.morgunov.tech/uz/) · **API:** https://fprint.morgunov.tech/api/ · **License:** [MIT](LICENSE) · 🇷🇺 [По-русски](README.ru.md)

[![Fingerprint in English: the title, the intro and step 1 “You opened your laptop” with the device passport measured in the browser. The data is made up: an emulated MacBook Air, time zone Europe/Berlin](docs/images/screenshot-en.png)](https://fprint.morgunov.tech/en/)

Free, no sign-up, nothing to install: [open the page](https://fprint.morgunov.tech/en/).

**Good to know before you start**

- **It shows signs, not proof.** The device model, the system, where an IP is and whether a VPN is on are worked out from what the browser and the network say, and can be wrong.
- **Leak tests ask other services**, so they run only after you agree. A service that did not answer is shown as "No answer", never as "no leak".
- **Clearing cookies does not make you untraceable**, and neither does this page: it explains, it does not protect.

**Checked on 2026-12-25** on the live site, by a script in Chrome, 375 and 1280 px wide, in all three languages: the pages open without errors; before you press anything the page asks only for its own files, the styles and fonts from s.morgunov.tech and the shared counter; the leak services are asked only after "Yes, run them". **Not checked:** Safari, a real phone, and the fallback IP services, which need the Worker to be down.

## What it does

The page is one walk of six steps. Each step shows what was measured right now on your device, who learns it (by name: the maker of your system and of your browser, your provider, Cloudflare, the site's owner), how it works, why it matters, and one thing to do on your system and browser.

1. **You opened your laptop** (or unlocked your phone). Model, screen, graphics card, memory, battery, time zone, languages: every site will get them at step 6.
2. **The operating system started.** The system, its version and its maker.
3. **You went online.** Only after you press "See what the provider sees": your IP, the provider, where the IP places you, signs of a VPN.
4. **You opened the browser.** Its name, version and maker, whether an ad blocker is at work, Do Not Track, permissions, cookies.
5. **You typed the site's address.** What a DNS server logs and what the connection reveals.
6. **The site loaded.** What the server got before any script, what scripts can collect (Canvas, audio and WebGL fingerprints, fonts), and a supercookie test: leave a mark, clear the site's cookies, reload and see which places of the browser still remember you.

After the steps come tests for leaks past a VPN (DNS, IPv6, WebRTC). They need third-party services, so they run only if you agree. At the end: who learned what, a checklist with one action per step, "Share" and "Print / Save", and the raw data for the curious.

Russian, English and Uzbek (a machine translation by Tilmoch, and the page says so); light, dark and high-contrast themes. Each step in detail: [docs/page.md](docs/page.md).

## Is it honest?

- **Measured and explained are kept apart.** Rows under "Measured right now" are real values from your browser. What a web page cannot see, such as the system maker's telemetry or the DNS log, is explained under "How it works" and never shown as a measurement.
- **No answer is not good news.** A test whose service did not answer says so; it is never read as "no leak".
- **The ad-blocker check is a bait check:** three hidden elements with the class names blockers hide, plus the Do Not Track and Global Privacy Control signals. Nothing is loaded from anywhere for it.

## Privacy

The device, browser and fingerprint rows are computed in your browser; the network rows come from the site's own server, after the button at step 3. The page uploads no fingerprint, runs no script from another origin and has no analytics scripts. This is all it sends, and when:

| When | What goes out | Who sees it |
| --- | --- | --- |
| The page opens | Requests for the page's files and for the total counters | Cloudflare, which hosts the site |
| The page opens | Requests for stylesheets and fonts | s.morgunov.tech, the author's own site: your IP and browser, as any server; no cookies |
| You press "See what the provider sees" (step 3) | Two requests to the site's own Worker, which looks up your IP | The Worker, and ipquery.io for the location and provider (ipinfo.io as fallback) |
| The same button, only if the Worker is down | A direct request for your IP | ipapi.co and freeipapi.com, then ipify.org and myip.com |
| You press "Leave a mark" (step 6) | One request for a small file that is the same for everyone | Cloudflare; the random number of the mark is a cookie too, so it goes with requests to this site, where nothing reads or keeps it |
| You press "Yes, run them" (leak tests) | DNS look-ups and requests that show your IP, without cookies or a referrer | ipleak.net (run by AirVPN), ipify.org, Cloudflare's STUN server |

**What the Worker keeps**

- The answer about your IP: one hour, in Cloudflare KV.
- A rate-limit counter for your IP: 60 seconds.
- Anonymous totals: one check adds one to the counts of browsers and their versions, systems, countries and TLS versions. No IP, no ID, no time; anyone can read them at [`/api/stats`](https://fprint.morgunov.tech/api/stats).
- Log lines for one request in ten: which service failed or answered, and how fast. They hold no IP, browser, header or address looked up; Cloudflare keeps them for a few days.

**What stays in your browser**

- `theme-preference`, the theme you chose. The language is not stored.
- After "Leave a mark" only: the mark, for one day, in five places (a cookie, `localStorage`, IndexedDB, Cache Storage, the HTTP cache). "Remove the mark" erases it everywhere except the HTTP cache, which no page can empty.

The API can also report on any IP or domain, and for that it asks more services; the page never requests such a report. Every request, host and stored value in full: [docs/privacy.md](docs/privacy.md). How to report a vulnerability: [SECURITY.md](SECURITY.md).

## API

The Worker behind step 3 is public at **https://fprint.morgunov.tech/api/**: no key, no sign-up, 60 requests per minute per IP.

```sh
# What a server sees about you before any JavaScript runs
curl https://fprint.morgunov.tech/api/check

# A report for an IP or a domain
curl 'https://fprint.morgunov.tech/api/scan?target=example.com'
```

All the endpoints: [docs/api.md](docs/api.md).

## How it's built

- **`site/`**: the page, plain HTML, CSS and ES modules, with no build on deploy, no framework and no npm. Each language has its own files of strings; `/en/` and `/uz/` are built from the Russian page before deploy and committed.
- **`worker/`**: the API, a Cloudflare Worker in plain JavaScript without runtime dependencies, with Workers KV for the cache, the totals and the rate limit.
- **`functions/`**: one Cloudflare Pages middleware (the build header and the redirect from the technical host).
- **Design:** the [morgunov.tech design system](https://github.com/morgunovtech/about-me-page): its styles load from s.morgunov.tech, its scripts are copied here, and both are pinned by hash in `ds.json`.

File by file, with the reasons: [docs/architecture.md](docs/architecture.md).

## Run locally

Wrangler needs Node.js 22 or newer.

```sh
# Site: http://localhost:3000
npx wrangler pages dev --port 3000

# Worker: http://localhost:8787, KV simulated locally
cd worker && npm ci && npx wrangler dev
```

Keep port 3000: the local page calls the deployed Worker, which accepts calls from that port only. To use your local Worker, point `WORKER_API` in `site/src/config.js` at `http://localhost:8787`.

## Tests

```sh
# Self-test of the page, the Worker and the static files: no install needed
node selftest.js

# How the pages look: nine full-page pictures in .shots/ (needs Chrome)
node scripts/shots.mjs
```

What the self-test covers, and how versions work: [docs/development.md](docs/development.md).

## Deploy

- **Site:** Cloudflare Pages deploys `main` and serves `site/`.
- **Worker:** CI deploys it from `main` after green checks, when `worker/` changed.

The service needs no secrets. Settings, and how to run your own copy: [docs/deploy.md](docs/deploy.md).

## What it creates outside the repo

How to remove each one: [docs/deploy.md](docs/deploy.md#outside-the-repo-and-how-to-remove-it).

- **Cloudflare:** the Pages project `fingerprint` with the domain fprint.morgunov.tech and its DNS record; the Worker `fingerprint-api` on the route `fprint.morgunov.tech/api/*`; the KV namespace `fingerprint-api-CACHE`.
- **Search consoles:** Yandex Webmaster, Google Search Console, Bing Webmaster Tools.
- **Monitoring:** the site is on the list of TofsDevOps, the owner's bot.
- **SonarQube Cloud:** the project `morgunovtech_Fingerprint`, the GitHub App and the Actions secret `SONAR_TOKEN`.
- **Claude fix:** the workflow `claude-fix.yml` with the Actions secret `ANTHROPIC_API_KEY`, and its `claude-fix/` branches.
- **GitHub:** branch protection on `main`, auto-merge and Dependabot.
- **Tilmoch:** nothing is created there; the maintainer's key `TILMOCH_API_KEY` is used from their own machine and is never in this repository.

---
Built by [Semyon Morgunov](https://s.morgunov.tech) with Claude Code as pair programmer.
