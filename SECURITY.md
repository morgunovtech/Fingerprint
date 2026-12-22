# Security

Please report vulnerabilities privately, by any of these, in the order of [security.txt](https://fprint.morgunov.tech/.well-known/security.txt):

1. e-mail to ask@morgunov.tech;
2. the contact bot in Telegram, https://t.me/morgunovtech_bot?start=security;
3. on GitHub, **Security → Report a vulnerability** in this repository.

Don't open a public issue for them. You get a first answer within a week.

## In scope

- The page at https://fprint.morgunov.tech (`/`, `/en/`, `/uz/`) and its code in `site/`.
- The Worker API at `/api/` (`worker/`) and the Pages Function in `functions/`.

The page computes the device, browser and fingerprint rows in the browser; the network rows come from the site's Worker, after the button at step 3. It sends only what the README's «Privacy» section names ([in full](docs/privacy.md)); a way to make it send, store or reveal more is in scope.

## Supported versions

Only the latest release (see [CHANGELOG.md](CHANGELOG.md)). Fixes land on `main`; there are no maintained older branches.
