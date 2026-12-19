/**
 * Cloudflare Worker — Fingerprint API
 *
 * Served at https://fprint.morgunov.tech/api/, a route on the site's own host. The original
 * workers.dev address is off since 4.0.0 (worker/wrangler.toml).
 *
 * Routes:
 *   GET  /api/scan?target=example.com   — report for a domain (DNS, certificates, security headers)
 *   GET  /api/scan?target=8.8.8.8       — report for an IP (geolocation, reverse DNS, blocklists)
 *   GET  /api/scan?target=…&only=geolocation — the geolocation part alone: what the page's step 3 shows
 *   GET  /api/whoami                     — what the server sees about the caller, as JSON; the page's own call counts a check
 *   GET  /api/check                      — the same, as plain text unless Accept asks for JSON
 *   GET  /api/stats                      — anonymous aggregate counters, filled by the page's calls of /api/whoami
 *   GET  /api/health                     — status and VERSION; answered before the rate limit, with no KV call
 *   GET  /api/speedtest/ping             — "pong" for the latency test
 *   GET  /api/speedtest/download?size=N  — random bytes for the download test (100 KB to 25 MB)
 *   POST /api/speedtest/upload           — accepts any body, returns its size and server time
 *   OPTIONS *                            — CORS preflight
 */

import { collectFingerprint, cleanTarget, isScannableHost } from './collector.js';
import { buildWhoami, isPageCheck, whoamiText } from './whoami.js';
import { failure } from './log.js';
import { clientIp, rateLimit } from '../../functions/_lib/edge.js';

// One version for the release: the same number as APP_VERSION in site/src/config.js,
// worker/package.json and the top entry of CHANGELOG.md.
const VERSION = '4.7.5';
// The longest ?target= the scan reads: room for a pasted address with its path and query.
const MAX_TARGET_LENGTH = 2048;

const RATE_LIMIT_PER_MINUTE = 60;
// The parts of a report ?only= can ask for by themselves. One today: the page shows nothing else.
const SCAN_PARTS = ['geolocation'];
// A table of counters holds at most this many keys: the stats are one KV value, read and written
// whole on every counted check.
const MAX_STAT_KEYS = 200;

const ENDPOINTS = {
  scan: 'GET /api/scan?target=example.com',
  whoami: 'GET /api/whoami',
  check: 'GET /api/check',
  stats: 'GET /api/stats',
  health: 'GET /api/health',
  speedtest: 'GET /api/speedtest/ping, GET /api/speedtest/download?size=N, POST /api/speedtest/upload',
};

/* ---- Anonymous visit stats: aggregate counters in KV, read by /api/stats ---- */

// Called only for the check the page itself makes (isPageCheck in whoami.js): until 4.2.1 every
// request for /api/whoami was counted, and most of them were curl, the uptime monitor and crawlers.
// A read-modify-write of one KV key: concurrent visits can lose an increment, so the counters
// are approximate. They are decoration ("X% of visitors"), not analytics.
//
// What a caller writes into a table is bounded. The browser's name and the OS come from the fixed
// lists of whoami.js; the version is whatever follows the name in the User-Agent, so it is counted
// only when it is a number of one to four digits ("Chrome 134") — anything else counts the browser
// without a version ("Chrome"), the key a browser with no version always had. A table that already
// holds MAX_STAT_KEYS keys makes room for a new one by dropping its least-counted key (the oldest
// of them): a table that only refused new keys could be filled once, by hand, and would never
// count a new browser version again.
async function trackVisitStats(whoami, env) {
  if (!env.CACHE) return;
  try {
    const stats = (await env.CACHE.get('stats', 'json')) || { total_visits: 0, browsers: {}, os: {}, countries: {}, tls_versions: {} };
    stats.total_visits++;
    const bump = (table, key) => {
      if (!key) return;
      if (!Object.hasOwn(table, key)) {
        const keys = Object.keys(table);
        if (keys.length >= MAX_STAT_KEYS) delete table[keys.reduce((least, k) => (table[k] < table[least] ? k : least), keys[0])];
      }
      table[key] = (table[key] || 0) + 1;
    };
    const { browser, version, os } = whoami.ua_parsed || {};
    bump(stats.browsers, browser ? (/^\d{1,4}$/.test(version || '') ? `${browser} ${version}` : browser) : null);
    bump(stats.os, os);
    bump(stats.countries, whoami.geo?.country);
    bump(stats.tls_versions, whoami.network?.tlsVersion);
    await env.CACHE.put('stats', JSON.stringify(stats));
  } catch (e) {
    console.warn('stats tracking error:', failure(e));
  }
}

/* ---- Responses ---- */

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const isAllowed = allowed.includes(origin) || allowed.includes('*');
  return {
    'Access-Control-Allow-Origin': isAllowed ? origin : allowed[0] || '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
}

// Every JSON answer is about one caller at one moment (an address, a report, a counter), so no
// browser and no proxy keeps it: the text answers and the download said no-store before 4.7.5 too.
function jsonResponse(data, status, request, env) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...corsHeaders(request, env) },
  });
}

function textResponse(text, request, env, type = 'text/plain; charset=utf-8') {
  return new Response(text, {
    status: 200,
    headers: { 'Content-Type': type, 'Cache-Control': 'no-store', ...corsHeaders(request, env) },
  });
}

// crypto.getRandomValues fills at most 65536 bytes per call, so the body streams in chunks.
function randomBytes(size) {
  return new ReadableStream({
    start(controller) {
      let remaining = size;
      while (remaining > 0) {
        const buf = new Uint8Array(Math.min(65536, remaining));
        crypto.getRandomValues(buf);
        controller.enqueue(buf);
        remaining -= buf.length;
      }
      controller.close();
    },
  });
}

/* ---- Rate limit: a per-IP counter in KV that expires after a minute ---- */

// The counter and the address it is kept under are the family's (functions/_lib/edge.js, a copy of
// https://s.morgunov.tech/kit/v1/edge.js): the key is the address Cloudflare saw the request come
// from, never a header the caller chooses.
//
// A counter that cannot be read limits nobody: when KV fails (an outage, the day's quota spent)
// the call is let through, as it is when there is no binding at all. Until 4.7.5 every path but
// /api/health failed with the read's exception for as long as KV would not answer.
async function rateLimited(request, env, ctx) {
  try {
    return !(await rateLimit(env.CACHE, `rl:${clientIp(request)}`, RATE_LIMIT_PER_MINUTE, 60, promise => ctx.waitUntil(promise)));
  } catch (e) {
    console.warn('rate limit error:', failure(e));
    return false;
  }
}

const api = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }
    // Before the rate limit, on purpose: every call the limit lets through writes its counter to
    // KV, and the uptime monitor asks /api/health every five minutes — some 290 writes a day out of
    // the 1,000 the free plan gives the whole account. The answer costs nothing to make: it reads
    // and writes no KV key (kv_status says only whether the binding exists) and calls no upstream.
    if (pathname === '/api/health') {
      return jsonResponse({
        status: 'ok',
        version: VERSION,
        timestamp: new Date().toISOString(),
        kv_status: env.CACHE ? 'connected' : 'not configured',
      }, 200, request, env);
    }
    if (pathname.startsWith('/api/') && await rateLimited(request, env, ctx)) {
      return jsonResponse({ error: 'Rate limit exceeded', retry_after: 60 }, 429, request, env);
    }

    if (pathname === '/api/whoami') {
      const w = await buildWhoami(request);
      if (env.CACHE && isPageCheck(request)) ctx.waitUntil(trackVisitStats(w, env));
      return jsonResponse(w, 200, request, env);
    }

    if (pathname === '/api/check') {
      const w = await buildWhoami(request);
      if ((request.headers.get('Accept') || '').includes('application/json')) return jsonResponse(w, 200, request, env);
      return textResponse(whoamiText(w), request, env);
    }

    if (pathname === '/api/stats') {
      if (!env.CACHE) return jsonResponse({ error: 'KV not configured' }, 503, request, env);
      try {
        const stats = await env.CACHE.get('stats', 'json');
        return jsonResponse(stats || { total_visits: 0 }, 200, request, env);
      } catch (e) {
        // A fixed code, never the exception's own text: that is the runtime's, not the caller's.
        console.warn('stats read error:', failure(e));
        return jsonResponse({ error: 'stats-unavailable' }, 500, request, env);
      }
    }

    if (pathname === '/api/speedtest/ping') {
      return textResponse('pong', request, env, 'text/plain');
    }
    if (pathname === '/api/speedtest/download' && request.method === 'GET') {
      const size = Math.min(25_000_000, Math.max(100_000, Number.parseInt(url.searchParams.get('size') || '2000000', 10) || 0));
      return new Response(randomBytes(size), {
        status: 200,
        headers: {
          'Content-Type': 'application/octet-stream',
          'Content-Length': String(size),
          'Cache-Control': 'no-store',
          'X-Payload-Size': String(size),
          ...corsHeaders(request, env),
        },
      });
    }
    if (pathname === '/api/speedtest/upload' && request.method === 'POST') {
      const start = Date.now();
      const body = await request.arrayBuffer();
      return jsonResponse({ bytes: body.byteLength, server_elapsed_ms: Date.now() - start, timestamp: new Date().toISOString() }, 200, request, env);
    }

    if (pathname === '/api/scan' && request.method === 'GET') {
      const target = url.searchParams.get('target');
      if (!target) {
        return jsonResponse({ error: 'Missing "target" parameter. Usage: /api/scan?target=example.com' }, 400, request, env);
      }
      // The raw value is capped before any work on it; then only the host counts: its path, query,
      // port and userinfo are dropped, and what is left must be a name or an IP ("/", "https://",
      // "user:pass@" leave nothing). The answer never repeats the raw value.
      if (target.length > MAX_TARGET_LENGTH || !isScannableHost(cleanTarget(target))) {
        return jsonResponse({ error: 'Invalid target. Provide a domain or an IP address.' }, 400, request, env);
      }
      // ?only=geolocation asks for that part alone: no reverse record, no blocklists, no
      // certificate or header checks. The page's step 3 sends it — it shows the provider, the
      // connection type and the AS number and nothing else of the report. Without the parameter
      // the report is the full one, as before; any other value is a mistake, not "everything".
      const only = url.searchParams.get('only');
      if (only !== null && !SCAN_PARTS.includes(only)) {
        return jsonResponse({ error: 'Invalid "only" parameter. The one value is "geolocation".' }, 400, request, env);
      }
      try {
        return jsonResponse(await collectFingerprint(target, env, { only }), 200, request, env);
      } catch (e) {
        console.error('scan error:', failure(e));
        return jsonResponse({ error: 'scan-failed' }, 500, request, env);
      }
    }

    return jsonResponse({ error: 'Not found', endpoints: ENDPOINTS }, 404, request, env);
  },
};

// The API answers the page and scripts, not search: Google found /api/whoami, /api/stats,
// /api/speedtest/ping and /api/scan in the page's code and listed them in Search Console
// (as 404 before the route on this host, 2026-10). Every answer, an error too, says noindex.
// Not a Disallow in robots.txt: Googlebot renders the page and needs these calls to see it.
export default {
  async fetch(request, env, ctx) {
    const res = await api.fetch(request, env, ctx);
    res.headers.set('X-Robots-Tag', 'noindex');
    return res;
  },
};
