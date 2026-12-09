// What every page request passes through, and the only Function of the site (site/_routes.json
// runs it on the three pages only — /, /en/ and /uz/ — so the scripts and the stylesheet never
// wake one). The pages themselves are files: it rewrites nothing. The two things it does are the
// family's, from the shared functions/_lib/edge.js (a copy of
// https://s.morgunov.tech/kit/v1/edge.js kept by scripts/ds-sync.mjs):
//
// The deployed commit as the X-Build header of the page, the family's production proof: Cloudflare
// Pages gives every build CF_PAGES_COMMIT_SHA, and `land` checks that the live header is the merged
// commit. A build without the variable (wrangler pages dev) sends no header rather than a wrong one.
//
// The project's own technical host, fingerprint-66l.pages.dev, answers a page request with a
// permanent redirect to the same path on the site (since 4.0.0), as s.morgunov.tech does for its
// own: noindex alone keeps a URL out of an index only once a crawler comes back, and points
// nowhere. Only GET and HEAD move. A preview host has one more label
// (<hash|branch>.fingerprint-66l.pages.dev) and stays reachable for checking a branch. Static
// files never reach a Function, so on the technical host they keep _headers' noindex. The host is
// matched exactly: a copy someone deploys from this repo gets its own pages.dev address and keeps it.
import { buildOf, technicalHostRedirect as redirectTo, withBuild } from './_lib/edge.js';

export const SITE = 'https://fprint.morgunov.tech';
const TECHNICAL_HOST = 'fingerprint-66l.pages.dev';

export function technicalHostRedirect(request) {
  return redirectTo(request, { site: SITE, host: TECHNICAL_HOST });
}

export async function onRequest({ request, next, env }) {
  const moved = request && technicalHostRedirect(request);
  if (moved) return moved;
  return withBuild(await next(), buildOf(env));
}
