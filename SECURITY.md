# Security

Please report vulnerabilities privately: on GitHub open **Security → Report a vulnerability** in this repository. Don't open a public issue for them. You get a first answer within a week.

## In scope

- The page at https://fprint.morgunov.tech (`/`, `/en/`, `/uz/`) and its code in `site/`.
- The Worker API at `/api/` (`worker/`) and the Pages Function in `functions/`.

The page computes everything in the browser and sends only what the README's «Privacy» section names; a way to make it send, store or reveal more is in scope.

## Supported versions

Only the latest release (see [CHANGELOG.md](CHANGELOG.md)). Fixes land on `main`; there are no maintained older branches.
