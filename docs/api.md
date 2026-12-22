# The API

Part of the [README](../README.md) of Fingerprint. What the API sends to other services and what it counts: [privacy.md](privacy.md).

The Worker behind the button at step 3 is public at **https://fprint.morgunov.tech/api/**, on the site's own host: no key, no sign-up, 60 requests per minute per IP. Its original address on workers.dev is off since 4.0.0.

```sh
# What a server sees about you before any JavaScript runs, as plain text
curl https://fprint.morgunov.tech/api/check

# The same as JSON
curl -H 'Accept: application/json' https://fprint.morgunov.tech/api/check

# A report for an IP or a domain (for a domain also certificates and security headers)
curl 'https://fprint.morgunov.tech/api/scan?target=example.com'

# The geolocation part of a report alone: what the page's step 3 asks for
curl 'https://fprint.morgunov.tech/api/scan?target=8.8.8.8&only=geolocation'

# Anonymous aggregate stats; the deployed version
curl https://fprint.morgunov.tech/api/stats
curl https://fprint.morgunov.tech/api/health
```

`/api/whoami` is what the page calls: the same JSON as `/api/check`. Only the page's own call adds one to the anonymous stats; a call from `curl`, a script, a monitor or a crawler gets the same answer and is not counted. `/api/speedtest/ping`, `/api/speedtest/download?size=N` (100 KB to 25 MB) and `POST /api/speedtest/upload` stay for API users; the page no longer runs a speed test.
