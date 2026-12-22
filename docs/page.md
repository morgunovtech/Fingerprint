# The page in full

Part of the [README](../README.md) of Fingerprint. What each step of the walk shows, the tests that need your consent, and what the page can and cannot measure.

## The six steps

The page is one walk. Each step is a card with the same parts: what was measured right now (rows of your real data), who learns it (named from the data: Apple, Microsoft or Google for the system; Google, Apple, Mozilla, Brave and others for the browser; your provider by name; Cloudflare; the site owner), how it works, why it matters, and one thing to do, specific to your system and browser.

1. **You opened your laptop** (or unlocked your phone; the wording follows the device). Model, screen, graphics card, memory, cores, battery, time zone, system languages. Nobody has this yet, but the browser will hand it to every site at step 6.
2. **The operating system started.** The system and its version, its maker, the architecture. What the maker learns at boot is explained, not measured: a web page cannot see it.
3. **You went online.** Nothing is asked for before its button: "See what the provider sees" sends two requests to the site's own Worker and explains what they send. After it: your IP, the provider's name, where the IP places you, the connection type, VPN signs, the IP's time zone.
4. **You opened the browser.** Its name and version (and the share of visitors with the same one), its maker, whether an ad blocker is at work, Do Not Track, Global Privacy Control, granted permissions, cookies.
5. **You typed the site's address.** What the DNS server logs and what the connection reveals; after the check, the TLS version and cipher, the HTTP protocol and the nearest Cloudflare node.
6. **The site loaded.** What the server got before any script (User-Agent, languages, Client Hints, the number of headers), what this page's scripts collected (the Canvas, audio and WebGL fingerprints, the fonts, a WebRTC address leak, third-party resources on this page), the bait check for ad blockers, and the supercookie test: "Leave a mark" writes one random number to five places of the browser (a cookie, `localStorage`, IndexedDB, Cache Storage, the HTTP cache); after you clear this site's cookies and reload, the page shows which places still remember you and how a tracker would put the cookie back from them.

## Tests with third-party services

**Only if you agree** (`site/src/thirdparty.js`): the three classic leaks past a VPN, which a page cannot measure on its own. The block names every service, what it sees and its privacy policy before its one button, "Yes, run them"; nothing goes to them before the click, and the consent is not stored. A DNS leak test through [ipleak.net](https://ipleak.net/), a service of AirVPN ([AirVPN's privacy notice](https://airvpn.org/privacy/); ipleak.net has none of its own) (which networks look up site names for you, compared with your IP's network and the VPN signs of step 3), an IPv6 check through [ipify](https://www.ipify.org/) (`api6.ipify.org` and `api.ipify.org`), and WebRTC with Cloudflare's public STUN server (`stun.cloudflare.com`: does the address it sees differ from the one sites see). Each test gets a plain verdict; a service that does not answer says so and is never read as "no leak".

## The sum, the languages and the themes

At the end comes **the sum**: who learned what, a checklist with one action per step, "Share" (a text built from your data) and "Print / Save". At the bottom, "Everything the browser handed over" keeps the raw data for the curious, including the fingerprint hashes.

Russian, English and Uzbek; light, dark and high-contrast themes. The Uzbek is a machine translation by Tilmoch, an Uzbek startup: in 4.7.0 every Russian string of the page — the words of the steps, the intro, the 404 line, the share card — went through Tilmoch once, the code of the strings with numbers and names kept by hand, and `/uz/` says so under the intro. A new or changed Russian string goes through Tilmoch the same way.

## Three tiers of honesty

Three tiers of honesty run through every step: rows under "Measured right now" are real values from your browser; rows that need the server appear after the button at step 3; what a web page cannot see (the OS maker's telemetry, the DNS log) is explained under "How it works" and never dressed up as a measurement.

The page runs no DNS server of its own for a DNS leak check: that would be a server that records which resolver asked for a one-time name, which this page does not run (#83). The DNS leak test goes to ipleak.net instead, and only after you agree in the block of third-party tests.

The ad-blocker check is called a bait check: three hidden elements with the class names blockers hide, plus the DNT and GPC signals; nothing is loaded from anywhere.
