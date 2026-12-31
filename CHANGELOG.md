# Changelog

What changed for the people who use the page or call the Worker. The build mark in the page's footer (the version) links to this file; until 3.3.0 the page had a changelog modal of its own with the same entries in Russian, English and Uzbek. Versions up to 2.1 had two parts and are kept as they were; from 2.2.0 they follow SemVer and every release is tagged `vX.Y.Z`.

## 4.8.2 — 2026-12-31

Three packages of the Worker's development tools are updated; the page and the API work as before.

- **`minimatch` 11.0.31, `glob` 15.0.20 and `ws` 8.23.4 in `worker/`** (`overrides` in `package.json`). They come with `c8` and `wrangler`, which run the self-test and the deploy; none of them is part of the Worker or the page. `minimatch` closes GHSA-p9q2-3w37-w9wr, `glob` GHSA-ph72-6qx5-m2gq and GHSA-w4g8-mp59-hhc3. `npm audit` finds nothing.
- Version 4.8.2 in the page, the Worker and the asset addresses (`?v=4.8.2`). In the Worker only the version changed.

## 4.8.1 — 2026-12-29

A page saved on a phone keeps its look when the server answers with an error.

- **An error's page no longer passes for a stylesheet** (`stylesheetText` in `site/src/share.js`): at a 404, 429 or 503 the saved copy keeps the link to the stylesheet, as it already did when the network failed. Before, the text of the error went into the copy instead of the styles.
- `selftest.js` reads every candidate of a `srcset`, also one that follows a comma with no space, when it checks that a page loads nothing from another host. No page has a `srcset` today.
- Version 4.8.1 in the page, the Worker and the asset addresses (`?v=4.8.1`). In the Worker only the version changed.

## 4.8.0 — 2026-12-29

Opening the page now contacts no host but its own: the styles and fonts, which loaded from the author's other site, are files of this one.

- **The design system's four stylesheets and the IBM Plex fonts are copies here** (`site/ds/v1/`, `site/fonts/`), as the scripts of the bar and the menus already were. They used to load from s.morgunov.tech, so that site's server saw the IP and the browser of everyone who opened the page, and an outage there would have left the page without its design. The look is the same: the copies are the same bytes, pinned by hash in `ds.json`, which no longer has `links`.
- **The note about them is gone from «How the page handles data»** in the three languages, from `site/llms.txt`, `docs/privacy.md` and the table in the README, because there is no such request any more. «Third-party resources on this page» at step 6 shows 0 unless something in the browser adds one.
- **A saved copy of the page takes its fonts from this site** (`site/src/share.js`), and `site/_headers` allows it: `Access-Control-Allow-Origin: *` on `/fonts/*`. The copy no longer carries the font preloads, whose addresses mean nothing on a disk.
- `/ds/v1/*` and `/fonts/*` are cached for a year: the pages name the first by content hash, and a font with other bytes takes a new name, which `selftest.js` holds.
- **CI:** the weekly sync of the design system moves to `morgunovtech/ci` v0.7.0: a sync that moves only the guide for whoever writes the pages (`scripts/ds/USAGE.md`) merges by itself once the required checks pass. Any other still waits for a human.
- `selftest.js` checks that no page and no stylesheet loads anything from another host, that every font the stylesheet names is a pinned copy, the headers of the new files and the fonts' addresses in a saved page.
- Version 4.8.0 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.8.0`). In the Worker only the version changed; CI deploys it.

## 4.7.5 — 2026-12-19

The check at step 3 asks for less: your address no longer goes to a reverse lookup and four blocklists whose answers the page never showed. The rest is what a review of the whole page found: browsers and providers named wrongly, a «No IPv6» said without knowing, an API that fell together with its storage, and texts that had drifted from the code.

- **The step-3 check sends your IP to the geolocation service and nobody else.** The page shows three things of the Worker's report — the provider, the connection type and the AS number — yet asked for all of it, and for an IP the Worker also asked Google DNS for the reverse record and looked the address up in four blocklists (Barracuda, SpamCop, UCEPROTECT, PSBL). A blocklist lookup carries the address inside the name asked for, so the name servers of the four lists received it, and the page named none of them. The page now calls `/api/scan?target=<IP>&only=geolocation`, and the Worker then asks ipquery.io (ipinfo.io as fallback) alone. A call without `only=` gets the full report, as before; any other value of the parameter is a 400. The part and the full report are cached under keys of their own (`report-geolocation:<target>`, `report:<target>`), so neither is ever the answer to the other. The page reads the same three fields from either shape.
- **A provider is no longer a VPN for having «colo» in its name.** The list of data-centre words was matched inside a name, so «Telmex Colombia S.A.», «Colombia Movil» and every provider of Colorado got «VPN or proxy: detected» at step 3 — and with it «Looks like a leak» in the DNS test and «A VPN seems to be on» in the IPv6 one. «colo» now counts only as a word of its own; «colocation» and «ColoCrossing» are named in full.
- **Browsers by their own names.** On iOS every browser says `Safari/` in its User-Agent and none says `Chrome/` or `Firefox/`, so Chrome, Firefox and Edge for iPhone were shown as Safari with Apple as the maker; Samsung Internet was Chrome, and so was Brave, next to the advice written for Brave. The page now reads `CriOS`, `FxiOS`, `EdgiOS`, `EdgA`, `SamsungBrowser` and `Vivaldi`, and names Brave by `navigator.brave`. The share «N% of visitors» is looked up under the key the Worker counts the same User-Agent under (`browserStatKey` in `site/src/device.js`): it could never match for Yandex Browser, Samsung Internet or Chrome on iOS, and a key missing from the table took the first one that began the same way, so «Chrome 13» showed the share of «Chrome 134». Brave shows no share — the Worker cannot tell it from Chrome. The Worker now counts Firefox on iOS as «Firefox iOS», not «Safari 605».
- **«No IPv6» only when that is what was seen.** The IPv6 test said «You have no IPv6 address, so nothing can leak» whenever api6.ipify.org gave no address — also when it refused the request (ipify answers 429 to an address that asks too often), when it stayed silent for six seconds, as a half-working IPv6 route does, or when it answered with something else. Only a request that cannot be made at all, while the one over IPv4 is answered, now reads as no IPv6; everything else is «The service did not answer».
- **The API no longer falls with its storage.** The rate limit read its counter from Workers KV with nothing around it: a read error — an outage, the day's quota spent — would make every path but `/api/health` fail with an exception, while the monitor, which asks `/api/health`, stayed green and the page fell back to the public IP services. Found by running the Worker against a KV that throws, not seen in production. A counter that cannot be read now limits nobody, as when there is no KV at all.
- **The counters take a number for a version, and 200 keys a table.** The browser's version was whatever followed its name in the User-Agent, so a hand-made request could write any text as a key of the public `/api/stats`, a new one each time. A version is now counted when it is one to four digits; otherwise the browser is counted without a version, the key a browser with none always had, so the counts still add up to the total. A table holds at most 200 keys: a new one then replaces the least-counted, so the table neither grows without end nor stops taking new browser versions. The live table has 14.
- **API answers are not kept, and say less.** Every JSON answer is sent with `Cache-Control: no-store`, as the text answers were. A cached report for an IP no longer says `_cached: true` with the time of the first lookup — that told any caller that an address had been checked here within the hour, and when; a domain's report still says both. The 500 of `/api/stats` and of `/api/scan` carries a fixed code (`stats-unavailable`, `scan-failed`) instead of the exception's own text, and `/api/scan` no longer has `detail`.
- **«Checked N times» is written when the counters arrive.** If they came before the page had finished measuring, the line under the walk stayed hidden until a language switch.
- **Texts brought back to the code**, in `README.md` and `README.ru.md`: step 3 sends two requests, not one, and is not the only step with a button; three preview cards, not two; `/supercookie-mark.txt` is one line of text, not an empty file (`site/llms.txt`, `site/_headers` and the comments too); `trackers.js` is the bait check alone. `site/_headers` no longer says the page weighs under 24 KB (its largest file is about 10 KB compressed, all of them some 90 KB). `SECURITY.md` lists the three contacts in the order of `security.txt`. `site/sitemap.xml` dates each page by its last change other than the version: 2026-12-15 for `/` and `/en/`, 2026-12-17 for `/uz/`. The list of other hosts' fonts the page loaded looked for a value no browser reports and was always empty; a font is now known by its file.
- **Not changed, on purpose:** the page's own words about step 3 — the note under its button («Один запрос… спросит у ipquery.io и Google DNS», with its English and Uzbek) and the intro's line about the button — still name Google DNS and one request. They are corrected together with their Uzbek, which is Tilmoch's.
- **Removed, unused:** `checkSpoofing`, `browserFamily`, `invalidateSnapshot`, `svgEscape`, `setText`, `show`, the `html` option of `mkRow` (a row's value is always text now), `PERSONAL_URL`, `LANGS`, `LOCALES`, two fields of the page's state; and the strings nothing read — `labels.nothingToDo`, `rows.localTime`, `details.copy`, `details.copied`, `units` and `shareUrl` in the three languages. `i18n/uz.json` and the memory `scripts/uz/strings.json` are rebuilt offline without them; Tilmoch was asked for nothing: 0 characters sent.
- **CI:** `ci.yml` gives every job a read-only token (`permissions: contents: read`), as the `secrets` job and `visual.yml` already had. The workflows written once in `morgunovtech/ci` (the secret scan, Dependabot auto-merge, the design-system sync) move from v0.3.0 to v0.3.1.
- `selftest.js` checks the part of the report (who is asked, the two cache keys, the cached answer for an IP, the refused values), the API with KV failing, `no-store` on every JSON answer, the version rule and the cap of the counters, twelve User-Agents by the name shown, the maker and the Worker's key, Brave, the share under an exact key, «Telmex Colombia S.A.» and its neighbours, the IPv6 test on a 429, a timeout, an answer with no address and a network error, the address of the page's scan request, and the «Checked N times» line at start-up.
- Version 4.7.5 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.7.5`). The Worker's code changed, and the owner deploys it by hand: until then `/api/health` keeps saying 4.7.4, and the Worker, which ignores `only=`, still answers the page's check with the full report.

## 4.7.4 — 2026-12-18

A vulnerability report now has two more ways in. The page looks and works as before, and nothing new is checked or sent.

- **`/.well-known/security.txt`** names `ask@morgunov.tech` first, then the author's contact bot in Telegram, as s.morgunov.tech does; GitHub's private report, which `SECURITY.md` describes, stays as the third contact.
- `selftest.js` checks the three contacts and their order.
- Version 4.7.4 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.7.4`). The Worker's code is unchanged; `/api/health` keeps saying the previous deployed version until the owner deploys it.

## 4.7.3 — 2026-12-17

The Uzbek page's search description fits what search engines show.

- **The description of `/uz/` was 194 characters**, longer than the 50–170 a search result shows whole, so TofsDevOps flagged the site. The Uzbek of the Russian description is now shorter in the translation memory `scripts/uz/strings.json` (142 characters, same meaning: six steps, who learns what about you at each, on your real data, and what to do); `i18n/uz.json`, `site/src/i18n/uz.strings.js` and the description, `og:description` and `twitter:description` of `site/uz/index.html` are rebuilt from it. Tilmoch was asked for nothing: 0 characters sent. The Russian (134) and English (138) descriptions are unchanged.
- Version 4.7.3 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.7.3`). The Worker's code is unchanged; `/api/health` keeps saying 4.6.0 until the owner deploys it.

## 4.7.2 — 2026-12-16

The Uzbek of the page is now built by the family's Tilmoch tool, as Good Pass's is: a new Russian string gets its Uzbek from Tilmoch, and nothing already there changes without review. For a visitor, five Uzbek lines no longer break between a number and its suffix.

- **Russian and Uzbek are JSON.** The plain strings of `site/src/i18n/ru.js` and `uz.js` (250 Russian strings, 12,941 characters) and the 16 functions that only filled in a value — «Шаг {n} из 6», «по IP {ip}, на устройстве {local}», the share text and the like, now templates with `{placeholders}` — moved to `i18n/ru.json` and `i18n/uz.json`. `site/src/i18n/dictionary.js` turns each template back into a function with the same arguments, so the modules that use the strings are unchanged. The seven functions with grammar or branches of their own (the plural of fonts, the system line of step 2, the verdicts of the supercookie, the blocker and the three leak tests), the Uzbek intro and the page's address stay written by hand in `ru.js` and `uz.js`. English stays a module written by hand.
- **`i18n/uz.json` is the build of the kit's `scripts/tilmoch.mjs`** (about-me-page `kit/v1/tilmoch.mjs`, pinned by `ds-sync --write`; the `translate` key of `ds.json`) from `i18n/ru.json` and the translation memory `scripts/uz/strings.json`. The memory starts as the Uzbek the page had — Tilmoch's of 4.7.0 with the hand corrections listed there — so Tilmoch was asked for nothing: 0 characters sent. From now on `tilmoch.mjs --translate` asks only for a Russian string the memory lacks, and a correction goes into the memory. Every Uzbek string came out as it was but five: «3-qadam», «4-qadam» and «6-qadam» — in «visible after the check at step 3», the «nobody yet» note, the action of step 1, the provider line of the sum and the pending line of the raw data — now hold the number to its suffix with a non-breaking hyphen (U+2011), the kit's rule for every Uzbek dictionary.
- **The page imports modules, not JSON.** Browsers before 2024–2025 cannot import JSON, so `scripts/strings.mjs` builds `site/src/i18n/ru.strings.js` and `uz.strings.js` from the JSON, and they are committed, like the pages of `/en/` and `/uz/`.
- **CI runs `tilmoch.mjs --check` and `strings.mjs --check`.** `selftest.js` checks the same, that every template names exactly its arguments in both languages and is filled, that no plain Russian string is left in `ru.js`, and that the JSON and the memory keep the family's apostrophes (no ʻ or ʼ).
- The family layer at about-me-page v4.24.1 (`scripts/ds/USAGE.md` lists `tilmoch.mjs`).
- Version 4.7.2 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.7.2`). The Worker's code is unchanged; `/api/health` keeps saying 4.6.0 until the owner deploys it.

## 4.7.1 — 2026-12-15

The page no longer stays empty when the browser leaves one of its questions unanswered.

- **A silent browser call held the page for good.** The six steps are drawn once every start-up signal is in, and six of them are promises the browser answers: the Canvas hash, the permission queries, the list of media devices, the battery, the User-Agent hints and the audio rendering (`OfflineAudioContext`). One that never answered — browsers and extensions that fight fingerprinting may do that — left the page loading with no steps at all; the maintainer of awesome-privacy saw exactly this. Each call now gets 1.5 s (`within()` in `site/src/signals.js`, each permission on its own) and then counts as unavailable, as a call that throws always did; the page draws the steps with what it has. Checked in headless Chrome with the audio rendering, the permission queries, the battery, the media devices and the User-Agent hints each made to hang in turn: before, no steps; after, all six.
- `selftest.js` checks `within()` on a call that never answers, one that throws and one that answers, and that every start-up call goes through it.
- Version 4.7.1 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.7.1`). The Worker's code is unchanged; `/api/health` keeps saying 4.6.0 until the owner deploys it.

## 4.7.0 — 2026-12-15

The Uzbek page is Tilmoch's from end to end, says so in its own words, and has a link-preview card in Uzbek.

- **Every Uzbek word went through Tilmoch once.** The note «Tilmoch translated this page» of 4.5.2 was not literally true: the Uzbek had been written earlier by other means. Now every Russian string of the page went through Tilmoch (the `sayqalchi` model) once — all of `site/src/i18n/ru.js`, the intro of `site/index.html`, the 404 line and the share card — and `site/src/i18n/uz.js` is its answer: 297 strings, 18,775 Russian characters. A string with numbers or names (about twenty are functions) went as one sentence with its holes as placeholders, and the code around it stayed as it was; the Uzbek intro, which the page keeps as `introRichHtml`, went element by element. This is a one-time pass, not a pipeline: the dictionaries stay JavaScript, and a new or changed Russian string goes through Tilmoch the same way. The family's apostrophe rule (`apostrophes()` of the kit's `tilmoch.mjs`) holds for every string.
- **Where Tilmoch's words were changed by hand:**
  - the family chrome — the skip link, the language and theme menus, the theme names — keeps the words s.morgunov.tech uses (Tilmoch: «Asosiy tarkibga o‘tish», «To‘q»);
  - «bosqich» → «qadam» where it names one of the page's six steps (Tilmoch used both; the step label says «qadam»), seven places;
  - straight quotes and `&#34;` → «…», three strings;
  - the `<title>` and the card's tagline are cut to «sayt ochilayotganda kim nimalarni bilib oladi» to fit 70 characters (Tilmoch's full sentence was 84);
  - the number of fonts has one Uzbek form instead of the Russian plural code (Tilmoch translated «{n} шрифтов»).
- **The note says «Tilmoch yordamida».** Under the intro on `/uz/`: «Sahifa rus tilidan Tilmoch yordamida avtomatik ravishda tarjima qilingan, shuning uchun noaniqliklar bo‘lishi mumkin.» — Tilmoch's own translation of the new Russian line «Страница машинно переведена с русского с помощью Tilmoch, поэтому возможны неточности.» (English: "This page was machine-translated from Russian with the help of Tilmoch, so it may contain inaccuracies."). Still shown on `/uz/` only.
- **An Uzbek share card.** `/uz/` showed the English card with an English `og:image:alt`; it now has `share-card-uz.png` — the Russian card's layout, faces and colours with Tilmoch's words — and an Uzbek alt, in `og:image`, `twitter:image` and `og:image:alt` (`scripts/locales.mjs`). The family template has no Uzbek card yet, so this one was rendered outside it (README, «Link previews»).
- `selftest.js` expects a card per language, the note's «Tilmoch yordamida» and the new Uzbek words where it reads them.
- Version 4.7.0 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.7.0`). The Worker's code is unchanged; `/api/health` keeps saying 4.6.0 until the owner deploys it.

## 4.6.0 — 2026-12-15

Tests with third-party services, after step 6: the three classic leaks past a VPN — DNS, IPv6 and WebRTC — on the visitor's explicit consent. Issue #83, the owner's decision of 2026-12-15: a part that sends nothing, as before, and a separate part where the visitor says "yes" and the page runs tests by other services.

- **A new block, «Проверки со сторонними сервисами» / "Tests with third-party services"**, between step 6 and the sum. Before its one button, «Да, запустить» / "Yes, run them", it names every service, its addresses, what it sees and a link to its privacy policy: ipleak.net (the DNS leak test, a service of AirVPN; it sees the IP, the browser and the addresses of the visitor's DNS resolvers; it has no policy of its own, so the link is AirVPN's, which says IP addresses are not written to disk and stay in memory only as long as the service needs them), ipify (`api6.ipify.org`, `api.ipify.org`; it sees the IPv6 and IPv4 addresses and says it logs nothing) and Cloudflare's STUN server (`stun.cloudflare.com:3478`; Cloudflare hosts the page anyway). Nothing goes to them before the click, and the consent is not stored: a reload asks again. The requests carry no cookies and no `Referer`.
- **DNS leak through ipleak.net.** The page makes a random 40-character session and asks `https://<session>-1…10.ipleak.net/dnsdetection/`: each name is looked up by the visitor's resolver, and ipleak.net answers which resolver addresses asked; `ipleak.net/json/` and `/json/<ip>` name the networks. The owner chose ipleak.net over bash.ws, whose policy keeps visit data for no stated period and shares it with contractors for analytics. The verdict is the page's: the resolvers grouped by network and compared with the network of the visitor's IP — the same network (the provider, or the VPN when it is on), a public resolver (Google, Cloudflare, Quad9, OpenDNS, AdGuard, NextDNS, Yandex), or another network. Another network with a VPN seen at step 3 is called a likely leak; without one the page says it is usually the provider's or router's resolvers and is a leak only with a VPN on. A resolver counts as the visitor's own provider when it is in the network of any address the page knows — the one ipleak.net saw, the Worker's at step 3, ipify's IPv4 and IPv6 — so IPv4 at one provider and IPv6 at another are both «yours»; with a VPN seen at step 3, only the addresses seen through it count.
- **IPv6 through ipify.** An IPv6-only and an IPv4-only address: no IPv6 means nothing can leak through it; an IPv6 address is shown with what to compare after turning the VPN on (it should change or disappear), and with a VPN seen at step 3 the page says how to tell a leak and what to turn on.
- **WebRTC with a public STUN server.** The server-reflexive candidate is compared with every address the sites saw (step 3, ipleak.net, ipify; IPv6 by its /64, since a device rotates the rest): a different address is the classic WebRTC leak; the page adds that mobile carriers with several outside addresses give the same picture without a VPN. The start-up WebRTC probe of step 6 still uses no STUN server.
- **A silent service is never "no leak".** Each test that gets no answer says «Сервис не ответил» / "No answer", and the STUN test explains that a blocked request and a service that is down look the same.
- The intro's privacy note, `README.md`/`README.ru.md` (what it does, «Privacy»), `llms.txt`, `llms-full.txt` and the repository's `CLAUDE.md` name the block and its hosts. Strings in Russian, English and Uzbek (Uzbek by Tilmoch). `site/_headers` has no CSP, so no header changes.
- `selftest.js`: with a fake `fetch` and a fake `RTCPeerConnection`, nothing reaches ipleak.net, ipify or a STUN server before the button, after the whole start-up, the network check and the mark; the block names every host and policy; the button runs the three tests (ten lookups, Cloudflare's STUN server, no cookies, no Referer) and shows a verdict for each in three languages; services that are down give «Сервис не ответил» three times and no "no leak"; the verdict logic (ipleak.net's answers in their real shape, public resolvers, a VPN, IPv6 prefixes, addresses of one family only) and every verdict in every language; only the button's handler calls the tests, and nothing is stored.
- Version 4.6.0 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.6.0`). The Worker's code is unchanged; `/api/health` keeps saying 4.5.2 until the owner deploys it.

## 4.5.2 — 2026-12-15

The Uzbek page says that a machine translated it, and writes the apostrophe the way the whole family does.

- **A machine-translation note on `/uz/`.** Under the intro: «Sahifani rus tilidan Tilmoch mashina tarjimoni o‘girdi, shu bois noaniqliklar bo‘lishi mumkin.» — the family's words, as on Good Pass and s.morgunov.tech/uz/privacy. `/` and `/en/` keep the line in their own words but hidden; switching the language in place shows it in Uzbek only (`render` in `site/src/app.js`). The words are `machineNote` in `site/src/i18n/<lang>.js`; `scripts/locales.mjs` has a body rule for it, and `/en/` and `/uz/` are rebuilt.
- **One apostrophe.** The language menu read «Oʻzbekcha» with U+02BB; it now reads «O‘zbekcha», as the family writes it: o‘ and g‘ with U+2018, every other glottal stop with U+2019 (`apostrophes()` in the kit's `tilmoch.mjs`). The same in every Uzbek string — 195 apostrophes in `site/src/i18n/uz.js` (ʻ and ʼ), the three country names in `site/src/device.js` and the 404 page's language label (`site/src/lang-404.js`). `selftest.js` refuses ʻ and ʼ in every file of the page, built pages included.
- Version 4.5.2 in the page, the Worker and the asset addresses; the Worker's code is unchanged.

## 4.5.1 — 2026-12-15

The footer has the family's «say thanks or report a bug» link, as every page of morgunov.tech now does.

- **One place to thank or report a problem.** Right after the version in the footer: «Сказать спасибо или сообщить об ошибке» → https://s.morgunov.tech/thanks on the Russian page and the 404, «Say thanks or report a bug» → https://s.morgunov.tech/en/thanks on `/en/`, «Rahmat aytish yoki xato haqida xabar berish» → the Russian `/thanks` on `/uz/` (the hub of the site is in Russian and English). Switching the language in place moves the words and the address with it (`renderFooter`).
- **The family layer at about-me-page v4.23.0** through `ds-sync --write`: the chrome contract that requires the link (`chrome-check.mjs`) and the kit tools that no longer skip their work when run through a symlinked path.
- The words live in `site/src/i18n/<lang>.js` (`footerThanks`, `footerThanksHref`); `/en/` and `/uz/` are rebuilt by `scripts/locale-pages.mjs` with a new body rule. Version 4.5.1 in the page, the Worker and the asset addresses; the Worker's code is unchanged.

## 4.5.0 — 2026-12-15

A supercookie test at step 6: does clearing cookies really make you a stranger to a site? Issue #83.

- **"Leave a mark".** A new block at step 6, after the ad-blocker check. On the button, the page writes one random number (eight hex digits) and the time to five places of the browser at once: a cookie, `localStorage`, an IndexedDB database, a Cache Storage cache (all named `fp_mark`) and the browser's HTTP cache (an empty file, `/supercookie-mark.txt`, cached for a day: a page cannot put a number into a static file, so the cache keeps only the fact of a visit). The visitor clears this site's cookies the way they usually do and reloads the tab; the page then shows, place by place, whether it still remembers (and the number) or forgot, and says what that means: a tracker reads the number from a place that survived and puts the cleared cookie back. In Chrome and Firefox "cookies and site data" leaves the cache, so the cache row is the one that most often survives; the page measures it in the visitor's own browser rather than claiming it.
- **Limited and harmless.** Nothing is written until the button; the page only reads at start-up, with no request: the IndexedDB open that would create the database is aborted, Cache Storage is asked with `has()` first, the HTTP cache with `only-if-cached`. The mark lives a day: the cookie expires, an older copy elsewhere is removed when read, an older cached file is ignored. It is sent nowhere — the cookie travels, as every cookie does, with requests to this site's own host, where nothing reads or keeps it (the Worker lists only header names), and the cache file is fetched without credentials. "Remove the mark" erases it everywhere but the HTTP cache, which no page can empty; the page says so. The address gets `#supercookie` (no new history entry), so after the reload the page scrolls back to the test and, if nothing kept the mark, says that everything was forgotten.
- **A place it cannot read is never called cleared.** If a store is there but refuses to be read (a cookie or storage blocked for the site, an IndexedDB or Cache Storage error), the page shows it as not available and the verdict names it: "this page cannot check …: the mark may still be there". It says that everything was forgotten only when it read all five places.
- **Not tested, and said on the page:** the HSTS and favicon tricks need dozens of subdomains and a server that reads the visitor back; browsers have limited some of them. The page also says that browsers now keep each site's storage and cache apart, so such a mark lets one site recognise you, not follow you to others.
- **No DNS leak check.** An honest one needs an authoritative DNS server of our own that sees which resolver asked for a one-time name and keeps that, if only for seconds, until the page asks; Cloudflare's DNS tells a Worker nothing about the resolver. The page keeps explaining the DNS log instead of measuring it (#83).
- The intro's privacy note, `README`, `llms.txt` and `llms-full.txt` name the mark. Strings in Russian, English and Uzbek (Uzbek by Tilmoch).
- `selftest.js`: start-up only reads and leaves nothing; the button writes one mark to every place and the page shows it; cookies cleared, cookies and site data cleared, a day later and "Remove the mark" each give the right places, against a fake browser with all five; reading asks no network and creates no database; a browser without the places breaks nothing.
- Version 4.5.0 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.5.0`). The Worker's code is unchanged; `/api/health` keeps saying 4.4.1 until the owner deploys it.

## 4.4.2 — 2026-12-15

The page has a favicon file, a `security.txt` and a security policy. Nothing on the page changes: it looks and works as before, and nothing new is checked or sent.

- **`/favicon.svg`.** The icon was drawn inside every page's `<head>`; it is now a file of its own, the same picture, and the pages point to it. Browsers, link checkers and search engines that ask for a favicon by address get an answer.
- **`/.well-known/security.txt`** (RFC 9116) says where to report a vulnerability — GitHub's private report on this repository — and where the policy is.
- **`SECURITY.md`** says how to report privately, what is in scope (the page and the Worker API), that the first answer comes within a week, and that only the latest release is supported.
- Version 4.4.2 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.4.2`). The Worker's code is unchanged; `/api/health` keeps saying 4.4.1 until the owner deploys it.

## 4.4.1 — 2026-12-09

A health probe no longer spends a KV write. What you see on the page, what the page checks and what it sends do not change.

- **`/api/health` is answered before the rate limit.** The Worker counts calls per IP in Workers KV, and every call the limit lets through writes its counter. The limit ran for every path under `/api/` before the path was looked at, so the uptime monitor's probe of `/api/health` every five minutes cost a write each time: about 290 a day, out of the 1,000 KV writes a day the free plan gives the whole Cloudflare account, which other services share. `/api/health` now answers first: it reads and writes no KV key (`kv_status` says only whether the binding exists, as before) and calls no upstream. Its answer is the same four fields — `status`, `version`, `timestamp`, `kv_status`.
- **The price.** `/api/health` is never refused with 429, whatever the caller's count. The answer is a constant the Worker builds without KV or an upstream.
- **Every other path is limited as before:** 60 calls a minute per IP, then 429. The limit is best-effort, as it always was: the count is read and then written, so calls that arrive at the same moment can pass above 60, and a Worker without the KV binding limits nothing. The family's `functions/_lib/edge.js` is untouched.
- `selftest.js`: 100 health probes in a row are all answered and make no KV call, with or without the binding; another path gets 60 answers, each with one counter write, then 429; `/api/health` still answers from an address that is over the limit and adds nothing to its count.
- Version 4.4.1 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.4.1`). The page's code is unchanged. The fix takes effect when the owner deploys the Worker by hand; until then `/api/health` says the previous version and its probes are still counted.

## 4.4.0 — 2026-12-09

`/en/` and `/uz/` are pages of their own now — files written in their language before the site is deployed, the way the pages of s.morgunov.tech are. Until this release they were the Russian page, rewritten by a Pages Function each time someone asked for them. What you see on the three pages, what the page checks and what it sends do not change: the two built pages are byte for byte what the Function used to answer, plus one comment line saying where they come from.

- **A language page is a whole page in its language.** `site/en/index.html` and `site/uz/index.html` carry their own `<html lang>`, `<title>`, description, canonical address, `hreflang` lines, Open Graph and Twitter tags, JSON-LD description and body — the heading, the intro, the skip link, the menus, the footer's privacy line. A link preview, a search engine, an AI assistant and a reader without JavaScript get them as they are stored; nothing is assembled while the page is being served, so nothing can fail there and leave an English address with a Russian body.
- **Built before deploy, from one page and one set of words.** `site/index.html` (Russian) is the only page written by hand. `node scripts/locale-pages.mjs --write` builds the other two from it; the words are the strings of `site/src/i18n/en.js` and `uz.js` that the page's script sets after load, so a text still has one home. The tool is the family kit's (about-me-page v4.22.0): it writes the head and the language switch of the bar, which every morgunov.tech service has; `scripts/locales.mjs` gives it this page's card for each language and the rules of the body. The built pages are committed — the site still has no build step on Cloudflare.
- **CI holds the pages to their source.** `node scripts/locale-pages.mjs --check` (and `selftest.js`) fails when a committed page is not what the tool builds today, and when a rule no longer finds its place in `site/index.html`. The tool knows only the texts its rules name: a new Russian text in `site/index.html` needs a rule in `scripts/locales.mjs`, and it is `selftest.js` that catches one added without it — it lists the only Russian lines a built page may keep (the author's name in the JSON-LD and «Русский» in the language menu). `ds-sync`, `ds-lint` and `chrome-check` read the built pages like the first one.
- **Removed:** the Functions `functions/en/` and `functions/uz/`, `functions/_lib/locales.js` and the kit's `functions/_lib/locale-page.js` with its line in `ds.json`. The only Function left is the middleware of the three pages (the `X-Build` header and the technical host's redirect). `/en` and `/uz` without the slash are moved to `/en/` and `/uz/` by Cloudflare Pages itself, as before with the query kept — now with a 308 instead of a 301.
- The Worker's code is unchanged; only its version number moves with the release, so `/api/health` says 4.4.0 once the owner deploys it.

## 4.3.1 — 2026-12-09

The page stores no language. 4.3.0 had started to keep the language picked in the menu in your browser the same day; the owner decided the services of the family remember the theme and nothing else. A reader with an English or Uzbek browser who opens `/` is still met in their language. What the page checks and what it sends do not change.

- **One key in your browser again:** `theme-preference`. The family's `chrome.js` (about-me-page v4.21.1) no longer writes the language of a clicked menu link.
- **The language of `/` without storage.** The family's `lang-init.js` leaves a reader who came to `/` from a page of this site where they are — they followed a link to `/`, so `/` is their choice — and moves anyone else to the first language of the browser the page has. It learns where you came from from `document.referrer`, compared with the page's own address in the browser; nothing is sent anywhere. The switch in the bar still happens in place; «Русский» on the 404 page, or opened in a new tab, is a link whose referrer keeps `/` Russian.
- **The price.** The pick holds while the visit lasts. `/` opened anew — a bookmark, a typed address, a reload of a visit that began at `/en/` or `/uz/` from outside — follows the browser again.
- **What 4.3.0 stored is removed.** At start the page deletes `lang-preference` (`forgetStoredLanguage` in `site/src/app.js`): the family's script still reads that key — for s.morgunov.tech, which does remember — and a value left behind would hold `/` on a language the menu can no longer change.
- The family layer's copies are synced to about-me-page v4.21.2: `chrome.js`, `lang-init.js`, the guide, `ds-lint` (a `;` inside `url(…)` no longer ends a rule; in «caps are never mono» `inherit` takes its place in the cascade, and `print` and `screen` never hold together), `chrome-check` (a menu's toggle is its first direct child with `aria-controls`) and `ds-sync` (v4.21.2: it trusts nothing in the manifest).
- `selftest.js`: the referrer rule over this page's `hreflang` lines (the page's own origin stays, another site of the family does not); `chrome.js` writes the theme only; no language link carries a `rel` and `site/_headers` never says `no-referrer`; the stored value is removed and the theme stays.
- Version 4.3.1 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.3.1`). The Worker's code is unchanged; `/api/health` says the Worker's deployed version until its next hand deploy.

Not checked on a device: iOS/Safari and Android/Chrome. `document.referrer` and the default `Referrer-Policy` (`strict-origin-when-cross-origin`, what the pages are served with) behave the same in both engines; the checks ran in Node and Chromium.

## 4.3.0 — 2026-12-09

`/` opens in your language again. 4.2.0 made the address the only thing that names the language, so `/` was Russian for everyone, and a reader with an English or Uzbek browser had to find the menu first; the owner called that a regression. What the page checks and what it sends do not change.

- **The language of `/`.** `/en/` and `/uz/` still always open in their language: a link opens the same for everyone who follows it. On `/` only, the page now opens in the language you picked in the menu earlier, else in the first language of your browser the page has (Russian, English, Uzbek); a browser with none of them stays on the Russian page. The move happens in the browser before the page is drawn, by the family's script `ds/v1/lang-init.js`; the server takes no part in the choice and the stored key is never sent — what it sees is the request for `/en/` or `/uz/` that follows the one for `/`. Crawlers and automated browsers are not moved: a search engine finds the Russian page at `/`.
- **The page now keeps two things in your browser, not one:** `theme-preference` (the theme) and `lang-preference` (the language picked in the menu, written on the click by the family's `chrome.js`). Both stay in the browser's storage for this site: they are not cookies, are not sent to the server and are not part of any request. The new script reads the browser's language list only to choose between `/`, `/en/` and `/uz/`; the walk shows you the same list and compares its first language with your IP's country, as before. The key of 4.1.0 and earlier (`fp_lang`) stays gone and is not moved over.
- **The `<head>` of `/en/` and `/uz/` is written by the family's code.** `functions/_lib/localePage.js` is deleted: its head rules and its Function are now `functions/_lib/locale-page.js`, a copy of the family kit's file pinned in `ds.json`; `functions/_lib/locales.js` keeps what only this page knows — the titles and descriptions and the rules of the body (heading, intro, menus, the footer line). The pages come out byte for byte as before.
- The family layer's copies are synced to about-me-page v4.20.0: `chrome.js`, `theme-init.js`, `ds-lint`, `chrome-check` and the guide.
- Version 4.3.0 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.3.0`). The Worker's code is unchanged; `/api/health` says the Worker's deployed version until its next hand deploy.

## 4.2.1 — 2026-12-09

«Checked N times» counts checks made on the page, not every request for `/api/whoami`. The page, what it checks and what it sends do not change; the answer of `/api/whoami` is the same for every caller.

- **Only the page's own check is counted.** Until now the Worker added one to the anonymous counters for every request for `/api/whoami`, whatever the method or the client. On 2026-12-09 the counters said 59 checks while the browser table added up to 31: of the 23 calls the zone's log has for the address, 14 were `curl`, one the uptime monitor, one a crawler and 7 a browser. The Worker now counts a call only when it is a GET that the browser itself marks as coming from this site's page — `Sec-Fetch-Site: same-origin`, a header a page's script cannot set (Chrome 76, Firefox 90, Safari 16.4 and later); a browser too old to send it is known by a `Referer` of this site — and the caller names a browser and does not call itself a bot or headless. A `HEAD`, `curl`, a monitor, a crawler, the address typed into a browser and a local copy of the site on port 3000 get the same answer and are not counted.
- **Every counted check names a browser**, so from here on the total and the browser table grow together and the «N% of visitors» shares add up. The numbers already in the counter are left as they were: the Worker does not rewrite them.
- It is a filter, not a defence: a caller who sets those headers by hand is still counted. The counters stay decoration, not analytics. The READMEs' «Privacy» sections say what is counted.
- `selftest.js`: a check from the page adds one with its browser, OS, country and TLS version; nineteen other callers (among them `curl`, `curl -I`, the monitor, a crawler with and without the browser's mark, a headless browser, a typed address, a cross-site call) leave the counters untouched and get the same answer.
- Version 4.2.1 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.2.1`). The page's code is unchanged. The new counting starts with the next hand deploy of the Worker (`cd worker && npm run deploy`); until then `/api/health` says the deployed version and every call is counted as before.

## 4.2.0 — 2026-12-09

The language of the page is its address, as on every morgunov.tech page, and Uzbek gets an address of its own. What the page checks and what it sends do not change.

- **`/uz/`.** Uzbek was a choice the page remembered; it is now a page: https://fprint.morgunov.tech/uz/ is served in Uzbek — title, description, link-preview tags, heading, intro, menus and the footer line — to a reader, a search engine or an assistant that runs no script. It is in the sitemap, in `llms.txt` and among the `hreflang` alternates. Its link preview shows the English card: the card is drawn in Russian and English only.
- **The address names the language, and nothing else does.** `/` is Russian, `/en/` English, `/uz/` Uzbek. The page no longer stores a language choice (`fp_lang` in the browser's storage is not read and not written) and no longer reads the browser's language list, so a link opens in the same language for everyone who follows it. Until now `/` opened in the language saved earlier or in the browser's. Every item of the language menu is a link to that language's page; the walk and a finished network check stay on screen when you switch.
- **The 404 page has the language menu** and marks the language of the address in it: `/en/…` English, `/uz/…` Uzbek. The page itself says the same thing in three languages, each line marked with its own.
- **The theme script is the family's.** `theme-preference` is the only key the page stores. The key the page used before 3.1.0 (`fp_theme`) is no longer moved over: a theme chosen back then and never since is `auto` again.
- **`X-Build` is the seven digits of the commit**, not all forty — the mark every morgunov.tech page answers with.
- **One layer for the family.** The chrome's scripts, the server helpers (technical-host redirect, `X-Build`, the rate limit's bookkeeping) and three checks are copies of the files of https://s.morgunov.tech, pinned by hash in `ds.json`: `scripts/ds-sync.mjs --check`, `scripts/ds-lint.mjs` and `scripts/chrome-check.mjs` run in CI, and a weekly workflow opens a PR when the origin changes. The `/en/` Function became `functions/_lib/localePage.js`, which serves both `/en/` and `/uz/`.
- Version 4.2.0 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.2.0`). The Worker's rate limit now goes through the shared helper with the same numbers (60 requests a minute per address); `/api/health` says the Worker's deployed version until its next hand deploy.

## 4.1.0 — 2026-12-09

AI assistants get the page's own explanations in one file. The page itself, what it checks and what it sends do not change.

- **`/llms-full.txt`.** `llms.txt`, then the text of the six steps as the page says it — what each step is, how it works, why it matters and what to do on macOS, iOS, Windows, Android, ChromeOS, Linux and in Chrome, Firefox, Brave and Safari — in English and Russian. The walk renders these texts only when its script runs, so an assistant or crawler that reads the HTML without JavaScript had only the summary in `llms.txt`. `llms.txt` links the new file. Found by the monthly SEO/GEO check of the family's sites.
- `scripts/llms-full.mjs` builds the file from `site/llms.txt` and `site/src/i18n/{en,ru}.js` (`--write`); `selftest.js` fails when the committed file differs from what it builds, so a change of a string cannot leave the file behind.
- Version 4.1.0 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.1.0`). The Worker's code is unchanged; `/api/health` says 4.0.0 until its next hand deploy.

## 4.0.0 — 2026-12-08

The API answers on the site's own host only, and the project's technical Pages address sends its pages to the site. The page itself, what it checks and what it sends do not change. The major number moves because an address that callers could use is gone.

- **workers.dev is off.** `worker/wrangler.toml` sets `workers_dev = false`, so `https://fingerprint-api.xfxrrpkvr5.workers.dev` stops answering after the next hand deploy of the Worker. The API stays at https://fprint.morgunov.tech/api/ with the same paths. The page has called only that address since 2.3.0; in the week before this release about 60 of the Worker's 2,329 calls came through workers.dev, most of them the owner's own checks. The READMEs, `llms.txt` and the Worker's header comment no longer name the old address.
- **fingerprint-66l.pages.dev redirects.** `functions/_middleware.js` answers a GET or HEAD for `/` or `/en/` on the project's own `pages.dev` host with a 301 to the same path on fprint.morgunov.tech, as s.morgunov.tech does for its own technical host: noindex alone drops a URL from an index only when a crawler comes back. Preview hosts (`<hash>.fingerprint-66l.pages.dev`) stay reachable for checking a branch, and static files there keep the noindex of `site/_headers`.
- `selftest.js`: the redirect and its limits (previews, the site's own host, methods other than GET and HEAD), the middleware redirecting before it serves the page, and `workers_dev = false`.
- Version 4.0.0 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=4.0.0`). The redirect goes live with the Pages deploy of `main`; workers.dev goes off with `cd worker && npm run deploy`.

## 3.3.11 — 2026-12-07

The page says which commit it was deployed from, and CI holds the release number in one place. Nothing changes for a visitor.

- **`X-Build` header on `/` and `/en/`:** the deployed commit (`CF_PAGES_COMMIT_SHA`), sent by a new Pages Function middleware (`functions/_middleware.js`), the same proof the site gives. Until now only the footer version and the «Cloudflare Pages» check on GitHub showed what was live. `site/_routes.json` runs Functions on the two pages only, so scripts, styles and images still never wake a Function.
- **One version, checked by CI:** `selftest.js` now fails when `APP_VERSION`, the Worker's `VERSION`, `worker/package.json` and the top entry of this file disagree. The README said it did; until now it checked only the footer and the `?v=` addresses against `APP_VERSION`.
- The Worker's code is unchanged; its `VERSION` follows the release, so `/api/health` says 3.3.10 until the next hand deploy of the Worker.

## 3.3.10 — 2026-12-07

The Worker keeps its own log lines in Workers Logs, and they say nothing about the visitor. Both parts move to today's Workers runtime. What the page checks and sends, and what the Worker answers, do not change.

- **Workers Logs.** `worker/wrangler.toml` turns on `[observability]` with `head_sampling_rate = 0.1`: what the Worker prints for one request in ten is kept, so a failing upstream (ipquery.io, crt.sh, Google DNS) can be read back later without `wrangler tail`. Cloudflare's invocation logs — a line per request with its URL, headers and location; for the page's own `/api/scan` the URL carries the visitor's IP — are off (`[observability.logs] invocation_logs = false`).
- **No visitor data in a log line.** Until now a cache hit printed the scanned target — for the page's check, the visitor's IP — and a failure printed the error's message, which can quote the address it fetched (`api.ipquery.io/<IP>`) or a piece of the answer. A line now says which step, the time and the error's name or upstream status (`TypeError`, `HTTP 429`), through `failure()` in the new `worker/src/log.js`. No line prints an IP, a user agent, a target, a header or a body. The READMEs say so under privacy.
- **Compatibility date 2026-11-01** for the Worker (it was 2024-12-01) and the Pages site (2024-11-01). The flags that switch on between those dates were read against the code: the Worker sets no `cf` cache options, no `cache` option and no `Authorization` header on its `fetch` calls, sends no iterable bodies, uses no `node:` modules, `process`, WebSockets or `URLPattern`, and its one stream (the speed-test body) is a plain `ReadableStream`; `nodejs_compat`, on by default from 2026-08-04, adds nothing to the bundle. The Pages site has one Function (`/en/`): it reads two of the site's own files through `env.ASSETS` and rewrites the HTML as text, which none of the flags touches.
- `selftest.js`: Workers Logs on at one in ten with invocation logs off, no `console` line in `worker/src` that names a target, an IP, a request, headers, a body or an error's message, and what `failure()` keeps of an error.
- Version 3.3.10 in the page, `CHANGELOG.md`, the Worker, `worker/package.json` and the asset addresses (`?v=3.3.10`). The Worker has to be deployed again for its part to take effect.

## 3.3.9 — 2026-12-07

The Worker's tooling no longer needs a pinned `ws`. What the page checks and sends, and what the Worker answers, do not change.

- **No `ws` override.** Since 3.3.6 `worker/package.json` overrode `ws` with 8.23.0, because `miniflare` — the local runtime `wrangler` brings — pinned a version inside GHSA-37g9-w4hg-h9qr (8.0.0–8.22.2). `wrangler` 4.171.0 brings `miniflare` 5.20261201.0-beta, which pins `ws` 8.23.1, outside the range, so the override is gone and `npm audit` finds 0 vulnerabilities without it. `worker/package.json` asks for `wrangler` ^4.171.0 (it was ^4.170.0); the lockfile follows with `workerd` 1.20261201.1 and `@cloudflare/workers-utils` 0.61.0. It is a development dependency: the deployed Worker never contained `ws`.
- Version 3.3.9 in the page, `CHANGELOG.md`, the Worker and the asset addresses (`?v=3.3.9`). The Worker's code did not change: its version string follows the release.

## 3.3.8 — 2026-12-04

The page links today's `components.css` of the morgunov.tech design system. It looks the same; what it checks and what it sends do not change.

- **The pin.** `index.html` and `404.html` link `https://s.morgunov.tech/ds/v1/components.css?v=998bd07f` (it was `e3070e59`) — the file as s.morgunov.tech v4.16.0 released it. A pin is a cache key, not a frozen version: an old one answers with whatever the edge stored last.
- **What changed in that file.** Both rules of `.v4-nav-group-cap` (the caption over a group of links in the phone menu) are gone, and at 960px and below `.v4-nav-group:last-child` has no line under it. This page uses neither class — its bar has no menu of links — so nothing on it moves.
- **What stays.** The pins of `fonts.css`, `tokens.css` and `base.css` (`499be680`, `50fa198d`, `03b78c6e`) and `src/chrome.js` (`1730f2ec`) are current and were not touched.
- Version 3.3.8 in the page, `CHANGELOG.md`, the Worker and the asset addresses (`?v=3.3.8`). The Worker's code did not change: its version string follows the release.

## 3.3.7 — 2026-12-02

The page moves to the current morgunov.tech design system and keeps the system's rules in its own styles; it no longer loads Cloudflare Web Analytics. What the page checks and what it sends to its own server do not change.

- **The current layer.** `index.html` and `404.html` pin today's `fonts`, `tokens`, `base` and `components` of `https://s.morgunov.tech/ds/v1/` (`499be680`, `50fa198d`, `03b78c6e`, `e3070e59`). The old pins were several releases behind, and an old pin is not a frozen version: it answers with whatever the edge stored last. `src/chrome.js` is the layer's script of today, byte for byte (`1730f2ec`).
- **Text is one size.** The page's text — the intro of a step, the line under its title, the list of the sum — is 16px (it was 15px, and 16px only in high contrast). The titles of the intro, the steps and the raw-data block are 24px, and 20px on a phone — 640px and below, the family's breakpoint (the page's was 720px, so a 700px window now gets the desktop sizes and the 24px padding of a card). The title of the checklist in the sum is 18px. The notes under a group, the line under a name in «Кто узнаёт» and «у N% посетителей» are 14px (they were 12–13px). A value in a row is set in the regular weight: 500 is the weight of something to press.
- **One caption style.** The status badges («Не обнаружен», «Не заблокирована») are the family's caption — sans caps, 12px — like the labels over the groups; they were mono caps. «Шаг 1 из 6» is a plain mono label, no caps, and so is the «404» of the error page.
- **Gaps from the family's scale** (4 · 8 · 12 · 16 · 24): a card pads 24px (16px on a phone), the rows of data stand 16px apart; the odd 6, 10, 14, 18, 20 and 22px are gone. The page is about a tenth longer for it.
- **No flags.** The location row came with a flag («🇺🇿 Ташкент, Узбекистан») and so did every language («🇷🇺 ru-RU»; English was always the British flag). The family uses no emoji, and the words already say it: the rows read «Ташкент, Узбекистан» and «ru-RU, en-US». The place is put on the page as text now, not as markup.
- **The footer is in the page.** The script used to build it, so a reader without JavaScript had none. It is the markup of `index.html` now, as on `404.html`; the script only says the privacy line in the page's language, and the `/en/` Function does the same for a reader that runs no scripts. The year follows the visitor's clock (`src/year.js`, on both pages), so the line is right on 1 January without a release; the number in the markup is the fallback. A «·» of the line keeps to the word before it, so a wrapped line never starts with one.
- **No Cloudflare Web Analytics.** The page-view counter is switched off for fprint.morgunov.tech in the Cloudflare dashboard, so the page runs no script from another origin. The intro's «what goes out» list (Russian, English, Uzbek), the note under the walk (now «Сервис размещён на Cloudflare.»), `llms.txt` and both READMEs no longer mention it. What stays as it was: on load the page asks its own server on Cloudflare for the aggregate statistics («Проверено N раз»), and that server sees your IP and browser, as any server does.
- **Docs.** The READMEs list `site/probe-64k.bin` (the 64 KB control file of the TofsDevOps reachability probe, added in #58) and `src/year.js`; `sitemap.xml` is dated today.
- `selftest.js`: the footer of both pages to the letter, the year set from the clock (run on a clock of another year), no «·» without its no-break space, no emoji in any file of the page, the English privacy line on `/en/`.
- Version 3.3.7 in the page, `CHANGELOG.md`, the Worker and the asset addresses (`?v=3.3.7`). The Worker's code did not change: its version string follows the release, and it can be deployed again whenever convenient.

## 3.3.6 — 2026-12-02

The link preview no longer carries a year. What the page checks and sends does not change.

- **Share card.** `site/share-card.png` and `site/share-card-en.png` are the family template's new renders (morgunov.tech design system, `templates/share-card`, cards `fingerprint-ru` and `fingerprint-en`): the top-right corner reads «Инструмент» / “Tool” instead of «Инструмент · 2026», which would have dated the picture every 1 January. The rest of the card is the same text; the file names stay, so the `og:image` addresses do not change. Telegram and LinkedIn show the new picture once their cache is refreshed (@WebpageBot, Post Inspector).
- **`ws` 8.23.0 for the Worker's tooling.** A new advisory (GHSA-37g9-w4hg-h9qr, high: memory exhaustion through unbounded automatic pong replies) covers `ws` 8.0.0–8.22.2, and `miniflare` — the local runtime `wrangler` brings — pins 8.21.0 even in its latest release, so `npm audit` in CI failed. `worker/package.json` overrides it with 8.23.0, outside the range. It is a development dependency: the deployed Worker never contained it.

## 3.3.5 — 2026-11-29

The page's title is short enough for search, and every address in `llms.txt` opens. What the page checks and sends does not change.

- **Title.** TofsDevOps reported the homepage title as an obstacle in search: 77 characters in Russian and 80 on `/en/`, over its 70. The « — morgunov.tech» suffix is gone from `<title>` in every language (the script, the `/en/` Function, `index.html`); the titles are now 62–65 characters, like Found You's. `selftest.js` keeps every language's title within 70.
- **`llms.txt`.** It named the API by its base addresses, `https://fprint.morgunov.tech/api/` and the older `workers.dev` host, and neither answers at the root (404): a link checker reads them as two dead links, and so may an assistant. The file now names a real endpoint (`/api/check`) and gives the older host without a scheme.
- **README.** The lead says what the page is first: «A browser privacy check: …» (Russian: «Проверка приватности в браузере: …»), the form the other projects' cards use on s.morgunov.tech.

## 3.3.4 — 2026-11-27

`/en/` is English for a reader that runs no JavaScript, and the page stops jumping while it loads. What the page checks and sends does not change.

- **Why.** The `/en/` Function rewrote only the `<head>`. AI assistants and text-only crawlers (GPTBot, ClaudeBot, PerplexityBot run no scripts) read the HTML as it is, and got the English title over a Russian heading and a Russian intro under `<html lang="en">` — an English address with Russian content, the twin of `/` for anything that judges a page by its text.
- **The body of `/en/`.** The Function now rewrites the heading, the intro, the skip link, the language button (`EN`, the English item checked) and the theme menu's labels, and the JSON-LD description. Their words are read from `site/src/i18n/en.js` itself: the Function fetches the module from the site's own assets and reads its plain strings, so there is no second copy of the English text. If the module cannot be read, `/en/` keeps the Russian body rather than a broken one.
- **The Russian intro on `/en/`** moves into a `<template lang="ru">` at the start of the intro block. The page reads the Russian copy from the markup (`russianIntro` in `site/src/app.js`), so switching to Russian in place still shows it; a `<template>` is never rendered or read as text.
- **One address in the head.** The canonical link, `og:url` and the JSON-LD `url` of `/` are `https://fprint.morgunov.tech/` with the slash, as in the sitemap and the `hreflang` links (they were the same address without it).
- **The page no longer jumps while it loads.** Two layout shifts on every load, measured 2026-11-27 in Chromium: the intro was laid out in the fallback font and rewrapped 22 px shorter when IBM Plex arrived, and the six steps (≈ 5 000 px) pushed the raw-data block, the note and the footer off the first screen they had been painted on. The head now preloads the four faces of the first screen (Plex Sans 400 and 600, Cyrillic and Latin, the addresses `fonts.css` names), and the walk holds a screen's height while it is the skeleton (`#walk:has(> .step--skeleton)` in `assets/app.css`). Cumulative Layout Shift: desktop 0.17 → 0.005; a throttled phone (4× CPU, slow 3G-like network) 0.25–0.53 → 0.013 — Google calls under 0.1 good and over 0.25 poor. Lab numbers; the field numbers (CrUX) follow over 28 days.
- The English and Uzbek intros labelled their section by `fp-title`, an id the page does not have; they name `introTitle`, as the Russian one does.
- `selftest.js`: the Function finds every part it rewrites, reads exactly the strings the module exports, leaves no Russian on `/en/` but the author's name in the JSON-LD and «Русский» in the language menu, and the page takes the Russian intro from the template.
- Version 3.3.4 in the page, `CHANGELOG.md`, the Worker and the asset addresses (`?v=3.3.4`). The Worker's code did not change: its version string follows the release, and it can be deployed again whenever convenient.

## 3.3.3 — 2026-11-27

Search engines stop listing the API and the old `/headers` address. Nothing changes in the page or in the API's answers.

- **The API says `noindex`.** Google found `/api/whoami`, `/api/stats`, `/api/speedtest/ping` and `/api/scan` in the page's code and listed them in Search Console as pages it could not index (404 in October, before the API had a route on this host). Every answer of the Worker — an error and a preflight too — now carries `X-Robots-Tag: noindex`. `/api/` stays allowed in `robots.txt`: Googlebot renders the page and needs those calls to see it.
- **`/headers` → `/` (301).** A page of the old version that Google still asks for; the headers a site sees are step 6 of the page.
- **`robots.txt` is one group.** `User-agent: *` and the named AI crawlers (OAI-SearchBot, Claude-SearchBot, Claude-User, Perplexity-User added) share one `Allow: /` and one `Content-Signal` line. The meaning is the same; Yandex Webmaster reports every `Content-Signal` line as an unknown directive, so it shows one notice instead of nine.

## 3.3.2 — 2026-11-25

A pasted address with a port, a login or a query is scanned as its host too. Nothing changes in the page.

- **`/api/scan` with a port.** `?target=example.com:8443` or `?target=https://example.com:8443/path` kept `:8443` as part of the "domain", so nothing resolved; 3.3.1 left that as it was. A host followed by `:` and digits is now scanned as the host, an IPv4 address too (`1.2.3.4:443` is the IP `1.2.3.4`). The report does not mention the dropped port, as it does not mention a dropped path: the scan looks at the host, never at one port of it.
- **IPv6.** A bare address (`2001:db8::1`) is scanned as before; its colons are not ports. The bracketed form is read now: `[2001:db8::1]` and `[2001:db8::1]:443` are the IP `2001:db8::1` (they used to get 400).
- **A login in the address.** `user:password@example.com` is scanned as `example.com` (it used to get 400). The login and the password are dropped before anything else happens: they are not in the report, the cache key, the log or any request the scan sends.
- **A query, a fragment, a trailing dot, another scheme.** `example.com?x=1`, `example.com#a`, `example.com.` and `ftp://example.com` are scanned as `example.com` (400 before, or a "domain" that resolved nothing). So is an address whose path has characters a host cannot have (`https://example.com/a_b?c=1`), which 3.3.1 answered with 400.
- **Still 400 "Invalid target":** nothing left for a host (`/`, `https://`, `user:password@`, `:8443`, `...`), a port that is not a number (`example.com:abc`), a host with characters outside letters, digits, dots and hyphens or longer than 253, a value longer than 2048 characters (the limit used to be 253 for the address with its path). One colon between hex digits (`dead:beef`) is no longer taken for an IPv6 address.
- `selftest.js` has the pairs for all of the above, megabyte-long inputs of colons, `@`, brackets and dots within the same second, and the endpoint itself: one cache entry for every spelling of `example.com`, no credentials or port anywhere in the answer.
- Version 3.3.2 in the page, `CHANGELOG.md`, the Worker and the asset addresses (`?v=3.3.2`). The Worker's code changed, so it is deployed again after the merge.

## 3.3.1 — 2026-11-25

A pasted address is scanned as its domain, and the page reports its own failures. Nothing changes in what the page checks or sends.

- **`/api/scan` with a path.** `?target=example.com/path/` or `?target=https://example.com/a/b` kept the path as part of the "domain": the report came back with `target: "example.com/path"`, `resolved_ip: null`, DNS and certificates failed, and the `HEAD` request went to that path instead of the site's root. The target is now cut to its host (scheme, `www.`, and everything from the first slash), so both forms answer like `?target=example.com`. A target with no host left (`/`, `https://`) gets 400 "Invalid target" instead of an empty report. Reports cached under the old keys expire within the hour.
- **Errors in the page are logged.** Three calls in `site/src/app.js` (the first render, a language switch, the button at step 3) could fail without a trace; a failure now lands in the browser console.
- **Under the hood** (merged earlier today as #48, the first SonarQube Cloud triage, without a release of its own): the trailing slashes of a scan target were stripped by a regular expression that slows down on a long run of slashes (the endpoint caps the length, so it was not reachable), now by a plain pass; CI pins every GitHub Action to a commit and installs the Worker's tooling with `npm ci --ignore-scripts`; `Number.parseInt` / `Number.parseFloat` instead of the globals, same results.
- `selftest.js` covers the target clean-up: schemes, `www.`, paths, trailing slashes, IPs, megabyte-long inputs within a second, and the 400.
- Version 3.3.1 in the page, `CHANGELOG.md`, the Worker and the asset addresses (`?v=3.3.1`). The Worker's code changed, so it is deployed again after the merge.

## 3.3.0 — 2026-11-25

The footer is the family's, to the letter: name · year · the version as a link to this file on GitHub, and the privacy line. What the page checks and sends does not change.

- **Why.** 3.2.0 took the family bar and kept things of its own in the footer: the version was a button that opened a changelog inside the page, and two notes sat under it. The owner's rule (2026-11-25): the footer is one module, the same on every morgunov.tech page, like the bar. The design-system guide has it as "Build mark" and "Composition rules" (`ds/v1/USAGE.md` in about-me-page, v1.5.0).
- **The build mark.** `v3.3.0` in the footer is a link to `CHANGELOG.md` in this repository on GitHub, in a new tab. The changelog modal is gone, with `site/src/changelog.js`, its strings and its styles: one history of versions, in one place. The cost: that history is in English only; the modal had it in Russian and Uzbek too.
- **The notes** ("Hosted on Cloudflare. Cloudflare Web Analytics collects anonymous visit statistics…" and "Checked N times") moved from the footer to the end of the page, under "Everything the browser handed over". The wording is the same.
- **404.** The same footer, with the build mark.
- **From the layer** (about-me-page v1.5.0): `components.css` at its new hash and a fresh copy of `chrome.js`. In the menus the selected item is a round mark before its name instead of orange text in an orange frame, and a menu button clicked with the mouse no longer gets the keyboard focus ring (it stays for the keyboard).
- Version 3.3.0 in the page, `CHANGELOG.md`, the Worker (number only) and the asset addresses (`?v=3.3.0`). A release now names its number in four places, not five: `README` says which.

## 3.2.0 — 2026-11-25

The page wears the family chrome: the bar, the language and theme menus, the buttons and the footer of s.morgunov.tech instead of its own. What the page checks and sends does not change.

- **Why.** Since 3.1.0 the page took colours and type from the design system and kept a header of its own: the theme was a word ("Theme") where the family has an icon, the menus looked and behaved differently, the footer was centred. A visitor coming from s.morgunov.tech or Found You had to learn the interface again. The guide now calls the chrome required for a family service (`ds/v1/USAGE.md` in about-me-page, "Service chrome", v1.4.0).
- **The bar.** `MORGUNOV.TECH / FINGERPRINT` on the left (the name alone on a phone), the language menu (`RU ⌄`), then the theme icon at the very edge with the four themes in the family's order: light, dark, auto, high contrast. The markup is the guide's; `components.css` is linked from the design system's origin next to `fonts`, `tokens` and `base`. The page keeps no header, menu, button or footer rules: `selftest.js` checks that, the parts of the chrome on both pages and the order of the themes.
- **The script.** `site/src/chrome.js` runs the menus and the theme. It is a byte-for-byte copy of `https://s.morgunov.tech/ds/v1/chrome.js`, kept on this origin so the page still runs no script from another one; its address carries the content hash of the copy and `selftest.js` fails if they disagree. `app.js` lost its own theme and menu code and only puts the chrome's words into the page's language (RU/EN/UZ) and switches the language in place. The items for `/` and `/en/` are links now; Uzbek has no address of its own and stays a button. The move of the pre-3.1.0 `fp_theme` key happens in `theme-init.js`.
- **Buttons and footer.** "Check", "Share" and "Print / Save" are `.v4-btn`: the same pressed, disabled and no-sticky-hover behaviour as on the site. The footer is the family's: name · year · version on the left (the version still opens the changelog), "Everything is computed in your browser" on the right, the Cloudflare note and the visit count on a row of their own.
- **Type.** The design-system files move to the hashes of about-me-page v1.3.0 and v1.4.0, so captions are 12px (they were 11px) and nothing on the page is set under 12px. The body measures as the family's, so the bar is the same height as on s.morgunov.tech; the walk keeps its 15px reading size and its column of 712px. The page title is the `<h1>` now (the service name used to be).
- **404.** The same bar (no language menu: the page says its one sentence in three languages), the family button and footer.
- **Link previews.** `share-card.png` and `share-card-en.png` are renders of the family's share-card template (design system, `templates/share-card`, cards `fingerprint-ru` and `fingerprint-en`) instead of the dark card drawn for this page alone, so a Fingerprint link in Telegram or LinkedIn looks like the other morgunov.tech links. The SVG sources are removed; README says where the card is changed.
- Version 3.2.0 in the page, the in-page changelog (RU/EN/UZ), `CHANGELOG.md`, the Worker (number only) and the asset addresses (`?v=3.2.0`).

Checked in a browser, not only by `selftest.js`: every element of the bar and the footer computes the same styles as a page built from the guide's markup (20 elements × 3 widths × 3 themes, 0 differences); the walk's own elements differ from 3.1.2 only where intended (captions 12px, the buttons).

## 3.1.2 — 2026-11-25

Search engines and readers without JavaScript got the Russian `<title>` on `/en/`. Fixed; nothing else changes.

- **The cause.** `functions/en/index.js` rewrote the link-preview tags of `/en/` (`og:title`, `twitter:title`, the description, canonical, `og:url`, the image, `og:locale`) but not the `<title>` element: the page's script set the English one after load (`applyMeta` in `site/src/app.js`), so whoever reads the HTML without running it, a search engine, a reader mode, a text browser, saw the Russian title under English tags.
- **The fix.** The Function rewrites `<title>` too, with the string the script sets for English ("Fingerprint — who learns what about you while you open a website — morgunov.tech"). `selftest.js` checks that the `<title>` served on `/en/` carries no Cyrillic, like the `<meta>` tags, and equals the title the page's script sets after an English render. README (EN/RU) no longer says the title is left alone.
- Version 3.1.2 in the page, the in-page changelog, `CHANGELOG.md`, the Worker (number only) and the asset addresses (`?v=3.1.2`).

## 3.1.1 — 2026-11-24

A returning visitor got today's page with yesterday's code. Fixed; nothing else changes.

- **The cause.** Since 2.5.0 the page is markup plus separate modules and a stylesheet, named by plain path. Cloudflare Pages sends the HTML with `max-age=0` and everything else with `max-age=2073600` (24 days), so a browser that had opened 2.5.0 or 3.0.0 took the new `index.html` and ran the modules and the stylesheet it had cached: the old strings in the new markup, the old look, and the walk never rendered because the old code looked for elements that are gone. The symptom lasted until the cache expired or the visitor hard-reloaded.
- **The fix, twice over.** `site/_headers` gives `/src/*` and `/assets/*` the same `Cache-Control: public, max-age=0, must-revalidate` as the page, so the browser asks every time and gets a 304 while nothing changed. And every script and stylesheet address the page uses, and every `import` between the modules, carries `?v=<release>` (`3.1.1` now), so a release is atomic: the new page can only load the new modules, whatever a browser or a proxy still holds. `selftest.js` fails when an import or a link lacks the current version, or when the cache rule is missing.
- Version 3.1.1 in the page, the in-page changelog, `CHANGELOG.md`, the Worker (number only) and now the asset addresses; README says where the number lives.

## 3.1.0 — 2026-11-24

The page wears the morgunov.tech design system. What the page checks and sends does not change.

- **Colours and type** come from the shared layer at https://s.morgunov.tech/ds/v1/ (`fonts`, `tokens` and `base` at their content-hashed addresses, the way Good Pass loads them; no `components.css`, the page keeps its own chrome). `site/assets/app.css` is rewritten on the `--v4-*` tokens: IBM Plex Sans and Mono, paper surfaces, square corners, no shadows or gradients, nothing heavier than 600, the DS button, menu, link and focus metrics. The light values stand in as fallbacks, so the page still reads if that origin is down. Status colours (safe / warning / danger) are the page's own, the values the TofsDevOps status page uses, 4.9:1 or better on the background and on the card in every theme; a status is a colour of text and a border, never a fill. The favicon is the orange mark with an "F".
- **Themes** switch the way every morgunov.tech page does: `data-theme` on `<html>` (`light`, `dark`, `high-contrast`; `auto` follows the system setting and changes with it), set before first paint by `site/src/theme-init.js`, a plain script in the `<head>`. The saved choice moves from `fp_theme` to `theme-preference` (`contrast` becomes `high-contrast`), read once and removed, so the theme picked here is the theme on s.morgunov.tech and back.
- **Chrome without emoji:** the language button shows the current code (RU / EN / UZ) and its menu names the languages in their own words, the theme menu says the words, the step number is a mono label instead of the watermark digit, the changelog's close button is a drawn cross. Flags inside the data (the languages row, the country of the IP) stay.
- **Privacy wording:** the intro's "what goes out" list (RU/EN/UZ), README (EN/RU), `llms.txt` and the Privacy section name s.morgunov.tech as the origin of the stylesheets and fonts: the author's site, which sees the IP as any server does, sets no cookies and runs no analytics, and those requests carry nothing about the fingerprint.
- "Print / Save" on a phone inlines the design-system stylesheets with absolute font addresses, so the saved file keeps the look.
- Version 3.1.0 in the page, the in-page changelog (RU/EN/UZ), `CHANGELOG.md` and the Worker (version number only; the Worker is deployed by hand).
- `selftest.js` checks the two theme attributes and the key migration, the four word-only theme options, the design-system links in the `<head>` of both pages (same files, same hashes), and that `app.css`, `index.html` and `404.html` carry no `border-radius`, `box-shadow`, gradient, `font-weight` above 600, theme classes or emoji.

Left as is, on purpose: `share-card.svg`, `share-card-en.svg` and the PNG previews, brand assets to redraw together in the DS palette.

## 3.0.0 — 2026-11-24

A new product on the same data. The page is one walk of six steps, from opening the device to a loaded site, for people who are not technical: at each step, what was measured right now, who learns it (by name, from the data: the makers of the system and the browser, your provider, Cloudflare), how it works, why it matters and one thing to do. The scanner it used to be (a uniqueness percentage, 22 cards of hashes, a speed test, two modes) is gone. The Worker's API keeps its shape.

**The page**
- Six steps: you opened the laptop (or unlocked the phone: the wording follows the device), the operating system started, you went online, you opened the browser (named), you typed the site's address, the site loaded. Then the sum: who learned what, a checklist with one action per step, "Share" with a text built from your data, "Print / Save".
- Three tiers of honesty on every step: "Measured right now" rows, rows that appear after the check at step 3, and "how it works" for what a web page cannot see (what the OS maker gets at boot, what the DNS server logs). The page no longer says "TLS fingerprint" where it only has a version and a cipher, nor "ad pixel not blocked" where no pixel was loaded: the bait check is called a bait check.
- The network check is the button at step 3, with a plain description of the one request that leaves the page and what it sends. After it, steps 3, 5 and 6 fill in: IP, provider, where the IP places you, connection type, VPN signs and the time zone of the IP; TLS version and cipher, HTTP protocol, the nearest Cloudflare node; what the server got before any script (User-Agent, languages, Client Hints, the number of headers).
- "Who learns this" names parties from the data: Apple, Microsoft or Google for the system; Google, Apple, Mozilla, Brave, Yandex, Microsoft, Opera, Samsung, Vivaldi or The Browser Company for the browser; the provider by name after the check; the DNS server (the provider's by default); Cloudflare; the site owner; ad networks (none on this page, 10 to 30 on a typical site).
- Actions are specific to the system (macOS, iOS, Windows, Android, ChromeOS, Linux) and the browser (Chrome, Firefox, Brave, Safari).
- "Everything the browser handed over" at the bottom keeps the raw data for the curious: device, browser, network, what the server saw, the fingerprints (Canvas, audio, WebGL, fonts, the SHA-256 of the whole snapshot).
- New in the copy, in Russian, English and Uzbek: the operating-system step, the plain-language row labels, the named parties, the sum and the checklist. The Uzbek copy was written with the other two and would benefit from a native speaker's pass.

**Removed**
- The uniqueness percentage and its model (`entropy.js`): it ranked the visitor against a distribution sampled from hand-typed frequency tables, not against people, and the footer's "N fingerprints checked" next to it read as if it did. The methodology modal went with it.
- The 22 detail cards with their "how it is used / example / advice" texts, Report and Story modes and the toggle between them, the speed test (the Worker's `/api/speedtest/*` endpoints stay for API users), the risk cards and the two recommendation lists (their content lives in the steps' "why it matters" and "what to do"), the server-vs-browser consistency block, the SVG share card generated on the fly.
- From the page's own strings: everything the removed sections used; the three language files are a third of their size.

**Links and previews**
- The page's title and descriptions, the JSON-LD description and the English texts of `/en/` say what the page is now. The preview cards (`share-card.svg`, `share-card-en.svg` and their PNGs) carry the new headline instead of "99%".

## 2.5.0 — 2026-11-24

An audit and a rewrite of the page's code: the single 7,400-line `index.html` is now markup plus a stylesheet and ES modules, the dead code and the unused strings are gone, and four things that were silently broken work. The Worker's API keeps its shape.

**Fixed on the page**
- Story Mode shows real data: device, screen, GPU, the Canvas/Audio/WebGL hashes, the number of blocked trackers and, after "Check network", the IP, ISP and TLS version. It used to read fields that never existed on the snapshot and showed `?`, `undefinedxundefined` and `[object Object]`.
- The "Server fingerprint" section shows the TLS version and cipher, the HTTP protocol, the header order and the Client Hints. The Worker sent them; the page read a different shape and showed only the header hash and the ASN.
- The WebRTC leak check works: the "WebRTC" row and the advice about the leak come from an actual probe (ICE host candidates without a STUN server, so nothing leaves the machine). The row used to read "Safe" whatever happened, because the value it looked at was never set.
- The "What the site knows about you" block takes the full width of the page instead of a third: the grid was laid out for three groups and only one is rendered.
- macOS version from Client Hints: Chromium reports the macOS version itself in `platformVersion`, which the page read as a Darwin kernel number and printed "macOS (Darwin 14.6.1)". It prints "macOS 14" now.
- "Print / Save" on a phone saves a static snapshot of the page (the stylesheet inlined, the scripts removed). The saved file used to carry the whole script and ran a new check when opened.
- The audio fingerprint bucket of the uniqueness model emits only keys the frequency table knows; three of its seven outputs used to fall through to "other", so the percentage may shift by a point or two.
- The contrast theme has its own icon in the theme button.

**Removed**
- `site/src/profiler.js` (1,267 lines). It ran on every render, twice per render, downloaded `share-card.svg` three times for a bandwidth estimate, wrote test cookies, opened and deleted an IndexedDB database, enumerated 48 fonts and probed WebRTC, and the page displayed none of its findings: the only field it read from the result was never set, and the "basic" signals it expected on `globalThis` were removed in March. The WebRTC probe lives on as `src/network.js`.
- From the page's code: 17 unused functions and constants, the hidden "old-style" list and the hidden `#uniqLine`, `#ipRow`, `#speedResult` and `#osintResults` elements kept for an older self-test, the second audio rendering and the second WebGL context (each signal is now sampled once), and some 450 lines of strings in each language that nothing read (the profiling block, the IP block, the advice generator, the `uniqMeaning` structure of which only the headline was used).
- The page no longer fetches `share-card.svg`; the file stays as the source of the link-preview card.

**Code**
- `site/index.html` is markup only (270 lines). Styles are in `site/assets/app.css`; the code is in `site/src/`: `app.js` (start-up, controls, render), `config.js`, `state.js`, `dom.js`, `i18n/{ru,en,uz}.js`, `changelog.js`, `signals.js` (collection and the snapshot), `entropy.js` (the uniqueness model), `device.js` (device, OS and browser guesses), `network.js` (the Worker, the public IP services, the speed test, the WebRTC probe), `trackers.js`, `report.js`, `story.js`, `server-view.js`, `share.js`. No build step: the browser loads the modules as they are.
- Every string of the interface is in the three language files; the row labels, badges and messages that were Russian/English/Uzbek literals inside the code moved there, and `selftest.js` checks that the three files carry the same keys and that every key the modules read exists.
- The Worker: `whoami.js` holds the request parsing (`/api/whoami`, `/api/check`), `index.js` is the router; the legacy `RegExp.$1` statics are gone; `/api/scan` caches under one TTL; the 404 answer lists every endpoint.
- `selftest.js` installs the browser stubs on `globalThis` and imports the modules; it also covers the Worker's `whoami`, the network check end to end (IP, speed, scan rows, the server fingerprint section), the WebRTC row and advice, Story Mode's values and the language switch after a check.

## 2.4.1 — 2026-11-24

`ai-train=yes`: the owner allows AI training. What the page checks and sends does not change.

- Every group in `robots.txt` now gives the Content Signals `search=yes, ai-input=yes, ai-train=yes` (https://contentsignals.org): besides search results and AI answers, the page may be used to train AI models. In 2.2.2 `ai-train` was left unset until the owner decided. The comment above the first group says the same.
- `selftest.js` expects `ai-train=yes` in every group and exactly one `Content-Signal` line per group.
- The Worker has no change but the version number it reports at `/api/health`.

## 2.4.0 — 2026-11-24

An English address for links shared on LinkedIn and elsewhere, and a link preview those sites can show. What the page checks and sends does not change.

- https://fprint.morgunov.tech/en/ is the same page in English, with English link-preview tags: title, description, image, `og:locale` `en_US` and its own canonical address. A Pages Function, `functions/en/index.js`, rewrites the tags in the `<head>` of `site/index.html` on the way out, so there is still one page; `/en` redirects to `/en/`. The English description is the one the project uses elsewhere: "Shows what any website learns about you the moment you open it, how unique your browser is, and how to hide." The page sets the same title and description for itself when it switches to English.
- On `/en/` the page opens in English over a saved choice or the browser language, and opening it does not change the language saved for `/`. A language picked in the menu moves the address between `/` and `/en/` (Uzbek stays on `/`), so a copied or shared link previews in the language on screen.
- The link preview is a 1200×630 PNG, `share-card.png` for `/` and `share-card-en.png` for `/en/`, with `og:image:type`, `width`, `height` and `alt`. It used to be `share-card.svg`, which LinkedIn and most messengers do not show, so links went out without a picture. The SVGs stay as the sources, laid out again: the headline ran into the "99%" circle. `share-card.svg` is still the file the network test downloads.
- The `<head>` links the two addresses with `hreflang` (`ru`, `en`, `x-default` → `/`); `sitemap.xml` and `llms.txt` list `/en/`.
- The page imports `src/profiler.js` and the network test fetches `share-card.svg` by absolute path, so both work from `/en/`.
- `selftest.js` checks that both preview images are 1200×630 PNGs, runs the Function's rewrite over `site/index.html` (every tag it rewrites must be there, no Cyrillic left in the preview tags of `/en/`, nothing but the `<head>` changes), compares its English texts with the ones the page sets for itself, and checks the language pick from the address.
- The Worker has no change but the version number it reports at `/api/health`.

## 2.3.0 — 2026-11-24

The API has a new public address on the site's own host; the old one keeps working.

- The Worker answers at https://fprint.morgunov.tech/api/ with the same paths as before (`/api/check`, `/api/whoami`, `/api/scan`, `/api/stats`, `/api/health`, `/api/speedtest/*`): a route `fprint.morgunov.tech/api/*` on the `morgunov.tech` zone. `https://fingerprint-api.xfxrrpkvr5.workers.dev` answers the same way for everyone who already calls it.
- The page calls its own host: the stats on load, "Check network" and the speed test go to https://fprint.morgunov.tech/api/, same-origin, so no CORS. The hostname the browser talks to changes; what it sends does not.
- README.md and README.ru.md: an API section with `curl` examples at the new address; the Privacy section names the host and says the workers.dev address still answers. `llms.txt` gives the new API address too.

## 2.2.2 — 2026-11-24

Search engines and AI assistants can find and cite the page; nothing changes in what it checks or sends.

- The page's `<head>` carries the Yandex Webmaster verification meta for fprint.morgunov.tech (Google verifies the whole morgunov.tech domain by DNS) and a JSON-LD `WebApplication`: name, canonical URL, the README's first sentence, `SecurityApplication`, free, Russian, English and Uzbek, the GitHub repository, and the author as the same `Person` that s.morgunov.tech declares. It is a data block the browser never runs.
- `robots.txt` gives the Content Signals `search=yes, ai-input=yes` (https://contentsignals.org) in every group — a crawler with its own group ignores `*` — so search results and AI answers may use the page. There is no `ai-train` signal either way.
- `llms.txt`: what the page checks, what stays in the browser and what reaches a server, the Worker's API, the languages and the links, in plain text for AI assistants.
- The technical Pages hosts (`fingerprint-66l.pages.dev` and the per-deployment preview hosts) send `X-Robots-Tag: noindex`, so search engines index only https://fprint.morgunov.tech.
- `selftest.js` checks the new static files: the JSON-LD parses and names the canonical address, every `robots.txt` group has the signals, `llms.txt` links the site, the repository and the author.

## 2.2.1 — 2026-11-24

A privacy fix and corrections; the `/api/scan` response keeps its shape.

- No WHOIS lookup. whoisjson.com needs an API key the Worker never had, so the call returned nothing, yet the visitor's IP was sent there on every "Check network". The provider is gone; `/api/scan` keeps the `whois` field, always `null`, and no longer lists `whois` in `sources_ok`. The privacy texts in Russian, English and Uzbek and both READMEs no longer name whoisjson.com.
- The social preview card (`share-card.svg`) and the fallback share link show https://fprint.morgunov.tech instead of `morgunov.tech/fingerprint`, which does not open.
- The `/api/scan` error for an invalid target asks for "a domain or an IP address": IPv6 is accepted too.
- Unused code removed (an unused Telegram link constant, unused parameters in the Worker's collector) and code comments that referred to an internal plan rewritten as plain descriptions.

## 2.2.0 — 2026-11-24

Everything shipped since 2.1: the Cloudflare Worker and the server-side view, Story Mode, the cleanup of 2026-11-03, and the first release with one version number across the page, the Worker and this file.

**Worker and server-side view**
- Cloudflare Worker `fingerprint-api` (`worker/`, plain JavaScript, Workers KV): `/api/scan` for an IP or a domain — geolocation, ISP and connection type, DNS records with the reverse record, four DNS blocklists, certificates from the certificate transparency logs and security headers (domains only); `/api/whoami` and `/api/check` (plain text for `curl`) with what the server sees before any JavaScript runs; `/api/speedtest/*`; a KV cache of scan reports; anonymous aggregate counters readable at `/api/stats`; a 60-requests-per-minute rate limit per IP.
- The page asks the Worker instead of third-party IP APIs; the public IP services remain only as a fallback for when the Worker is down.
- A server-side fingerprint section on the page: IP, ISP and ASN, TLS version, HTTP protocol, header order and Client Hints, with the places where the server's view contradicts the browser's.
- A real speed test through the Worker instead of `navigator.connection`.

**Page**
- Story Mode (`?mode=story`, also a toggle in the header): the same data told as one day, from opening the laptop to watching a video.
- Unified cards, visitor percentages from the live stats, and the UI and audit fixes of March 2026.
- `robots.txt`, `sitemap.xml`, a real 404 page and an intro that renders without JavaScript (2026-09-26).

**Cleanup of 2026-11-03**
- Duplicate code and leftover files removed; wrangler 4; `selftest.js` runs again against the current page.
- CI on every PR (selftest, Worker dry-run build, `npm audit`, gitleaks), Dependabot with auto-merge of minor and patch updates, `_headers` for Pages; Pages serves only `site/`, so the Worker source and the self-test are not public.
- README and the MIT license.
- The privacy texts in Russian, English and Uzbek say what the code does; FingerprintJS Pro removed.
- IP geolocation via ipquery.io over HTTPS with ipinfo.io as fallback, so the visitor's IP never travels unencrypted.
- DNS blocklists reduced to the four that answer public resolvers (Barracuda, SpamCop, UCEPROTECT, PSBL); Spamhaus's refusal codes are no longer read as a listing, which fixes the false "blacklisted" verdict.

**Release**
- One version in four places: `APP_VERSION` in the page, `VERSION` in the Worker (reported by `/api/health`), `worker/package.json` and this file. README documents the rule; wrangler bumped by Dependabot along the way.

## 2.1 — 2026-03-25

- New signals: WebGL, AudioContext, font fingerprinting.
- Tracker simulation (5 tests).
- Browser data spoofing detection.
- Browser-specific recommendations.
- VPN risk card.
- Methodology modal.

## 2.0 — 2026-03-25

- Full redesign: verdict-first architecture.
- Data grouping: identity, device, network.
- Risk cards and personal recommendations.
- Entropy frequency table normalization.
- Collapsible details block.

## 1.5 — 2025-12-15

- New signals: speech synthesis voices, CSS media features, JS math fingerprint.
- Font detection list expanded from 10 to 48 fonts.
- High contrast theme added (◑).
- Global Privacy Control (GPC) replacing legacy DNT.
- VPN detector improved: removed false positives for Google/Amazon/Azure users.
- Fixed advice text: Canvas protection, WebRTC blocking, Battery API deprecation notice.
- Renamed "Save PDF" button to "Print / Save".

## 1.1 — 2025-10-11

- Added battery detector (Battery API).
- Improved device detection accuracy.
- Minor UI bug fixes.

## 1.0 — 2025-10-07

- Initial public release.
- Canvas, Audio, WebGL fingerprinting.
- IP detection with 5-source fallback.
- VPN, AdBlock, WebRTC detection.
- PDF export and Share function.
- RU / EN / UZ language support.
