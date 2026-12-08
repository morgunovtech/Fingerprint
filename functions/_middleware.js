// The deployed commit as the X-Build header of the page, the family's production proof (the site
// sends the same header): Cloudflare Pages gives every build CF_PAGES_COMMIT_SHA, and `land` checks
// that the live header is the merged commit. site/_routes.json runs Functions on the two pages
// only (/ and /en/), so the scripts and the stylesheet never wake a Function. A build without the
// variable (wrangler pages dev) sends no header rather than a wrong one.
//
// The project's own technical host, fingerprint-66l.pages.dev, answers a page request with a
// permanent redirect to the same path on the site (since 4.0.0), as s.morgunov.tech does for its
// own: noindex alone keeps a URL out of an index only once a crawler comes back, and points
// nowhere. Only GET and HEAD move. A preview host has one more label
// (<hash|branch>.fingerprint-66l.pages.dev) and stays reachable for checking a branch. Static
// files never reach a Function, so on the technical host they keep _headers' noindex. The host is
// matched exactly: a copy someone deploys from this repo gets its own pages.dev address and keeps it.
export const SITE = 'https://fprint.morgunov.tech';
const TECHNICAL_HOST = 'fingerprint-66l.pages.dev';

export function technicalHostRedirect(request) {
  const url = new URL(request.url);
  if (url.hostname !== TECHNICAL_HOST) return null;
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  return new Response(null, {
    status: 301,
    headers: {
      Location: SITE + url.pathname + url.search,
      'X-Robots-Tag': 'noindex',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

export async function onRequest({ request, next, env }) {
  const moved = request && technicalHostRedirect(request);
  if (moved) return moved;
  const response = await next();
  const build = env && env.CF_PAGES_COMMIT_SHA;
  if (!build) return response;
  const marked = new Response(response.body, response);
  marked.headers.set('X-Build', build);
  return marked;
}
