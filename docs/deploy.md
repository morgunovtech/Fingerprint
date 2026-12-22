# Deploy, and what lives outside the repo

Part of the [README](../README.md) of Fingerprint. 

## Deploy

- **Site:** Cloudflare Pages deploys `main` and serves `site/` (`pages_build_output_dir` in the root `wrangler.toml`), plus the one Function in `functions/`, the middleware of the three pages (the `X-Build` header, the technical host's redirect). The pages are files; nothing is built on Cloudflare.
- **Worker:** deployed by hand with `cd worker && npm run deploy` (runs `wrangler deploy`). `worker/wrangler.toml` holds the `CACHE` KV binding, `ALLOWED_ORIGINS`, the route `fprint.morgunov.tech/api/*`, which sends `/api/` on the site's own host to the Worker instead of Pages, and `workers_dev = false`: the Worker answers on that route only.

## Your own copy

Create a KV namespace (`npx wrangler kv namespace create CACHE`), put its id in `worker/wrangler.toml`, set `ALLOWED_ORIGINS` to your site, replace the route with one on your own zone, or delete it and set `workers_dev = true` (the Worker then answers on workers.dev only), and in `site/src/config.js` point `WORKER_API` at your Worker. There are no secrets to configure: ipquery.io, ipinfo.io, Google DNS and crt.sh are used without a key.

## Outside the repo, and how to remove it

- A Cloudflare Pages project `fingerprint` (the root `wrangler.toml`), serving `main` on the custom domain fprint.morgunov.tech; its DNS record is in the morgunov.tech zone. https://fingerprint-66l.pages.dev is the project's technical Cloudflare host: its pages redirect (301) to fprint.morgunov.tech (`functions/_middleware.js`), and `site/_headers` tells search engines not to index the rest. The middleware in `functions/` deploys with the project. Teardown: delete the project and the DNS record in the Cloudflare dashboard.
- A Cloudflare Worker `fingerprint-api` (`worker/wrangler.toml`) on the route `fprint.morgunov.tech/api/*` (its workers.dev address is off), with the KV namespace `fingerprint-api-CACHE` bound as `CACHE` (its id is in `worker/wrangler.toml`). Teardown: `cd worker && npx wrangler delete` removes the Worker and its route; then delete the KV namespace (`npx wrangler kv namespace delete --namespace-id <id>`, or the dashboard).
- Search consoles: Yandex Webmaster (the `yandex-verification` meta in `site/index.html`), Google Search Console (a URL-prefix property, verified through the morgunov.tech domain property; no tag in the repo) and Bing Webmaster Tools (the site imported from Search Console). Remove the properties there.
- Monitoring: TofsDevOps, the owner's own bot, watches fprint.morgunov.tech. It is configured in the bot, not in this repository. Teardown: remove the site there.
- SonarQube Cloud: the GitHub App on this repository and the project `morgunovtech_Fingerprint` (analysed from CI: settings in `sonar-project.properties`, a SonarQube Cloud token in the Actions secret `SONAR_TOKEN`; Automatic Analysis is off). Teardown: delete the project on sonarcloud.io, revoke the token (sonarcloud.io → My Account → Security), delete the secret (`gh secret delete SONAR_TOKEN -R morgunovtech/Fingerprint`) and remove the repository from the app's installation.
- Claude fix: `.github/workflows/claude-fix.yml` calls morgunovtech/ci's `claude-fix` when TofsDevOps's «🤖 Починить с Claude» button starts it; Claude Code fixes one search finding following this CLAUDE.md, the run pushes a `claude-fix/<code>-<run id>` branch, and the bot opens the pull request — nothing is merged without the owner. It needs the Actions secret `ANTHROPIC_API_KEY` (the owner's Claude API key; each run spends API tokens and Actions minutes). Teardown: delete the workflow and the secret (`gh secret delete ANTHROPIC_API_KEY -R morgunovtech/Fingerprint`) and any leftover `claude-fix/` branches.
- On GitHub: branch protection on `main` with the required checks `selftest · worker` and `secrets`, «Allow auto-merge» for the Dependabot workflow, Dependabot itself.
- No API keys in the service: ipquery.io, ipinfo.io, Google DNS and crt.sh are used without a key.
- The Uzbek translation uses Tilmoch (tahrirchi.uz) with the owner's paid key `TILMOCH_API_KEY`, the one the whole morgunov.tech family shares (kept in about-me-page's `.dev.vars`). It is a tool of the maintainer, not of the page: only `node scripts/tilmoch.mjs --translate` sends it, from the maintainer's machine, when a Russian string has no Uzbek in the memory yet; CI and `--check`/`--write` work offline without it, and it is never in this repository, a log or a secret of its Actions. This repository creates nothing at Tilmoch. Teardown: nothing here; the key is revoked in the Tilmoch account if the family drops it.
