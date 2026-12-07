// The deployed commit as the X-Build header of the page, the family's production proof (the site
// sends the same header): Cloudflare Pages gives every build CF_PAGES_COMMIT_SHA, and `land` checks
// that the live header is the merged commit. site/_routes.json runs Functions on the two pages
// only (/ and /en/), so the scripts and the stylesheet never wake a Function. A build without the
// variable (wrangler pages dev) sends no header rather than a wrong one.
export async function onRequest({ next, env }) {
  const response = await next();
  const build = env && env.CF_PAGES_COMMIT_SHA;
  if (!build) return response;
  const marked = new Response(response.body, response);
  marked.headers.set('X-Build', build);
  return marked;
}
