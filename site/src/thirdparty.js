// Tests with third-party services, after step 6: a DNS leak test through bash.ws, an IPv6 check
// through ipify and a WebRTC check with Cloudflare's STUN server. These are the only requests of
// the page to hosts other than its own and s.morgunov.tech, and they go out only from the button
// "Yes, run them" (app.js, handleThirdParty), never at start-up; the block names every host and what
// it sees before the button. The consent is not stored: a reload asks again. The answers stay in
// memory, like everything else the page computes. Requests carry no cookies and no Referer.

import { fetchWithTimeout } from './network.js?v=4.6.0';

export const BASH_WS = 'https://bash.ws';
export const IPV6_URL = 'https://api6.ipify.org?format=json';
export const IPV4_URL = 'https://api.ipify.org?format=json';
export const STUN_URL = 'stun:stun.cloudflare.com:3478';
// bash.ws counts the DNS lookups of 1.<id>.bash.ws … 10.<id>.bash.ws; its own test makes ten.
export const DNS_LOOKUPS = 10;

// Every service the block contacts, in the order the block lists them; the words are i18n's
// thirdParty.services[key].
export const SERVICES = [
  { key: 'dns', name: 'bash.ws', hosts: ['bash.ws', `1–${DNS_LOOKUPS}.<id>.bash.ws`], policy: 'https://bash.ws/privacy' },
  { key: 'ipv6', name: 'ipify', hosts: ['api6.ipify.org', 'api.ipify.org'], policy: 'https://www.ipify.org/' },
  { key: 'stun', name: 'Cloudflare STUN', hosts: ['stun.cloudflare.com'], policy: 'https://www.cloudflare.com/privacypolicy/' }
];

// Public DNS resolvers by their network (ASN): a resolver there is the visitor's (or the browser's)
// choice, not a leak to the provider.
export const PUBLIC_RESOLVERS = { 15169: 'Google', 13335: 'Cloudflare', 19281: 'Quad9', 42: 'Quad9', 36692: 'OpenDNS', 212772: 'AdGuard', 34939: 'NextDNS', 13238: 'Yandex' };

const quiet = { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' };

/* ---- DNS leak: bash.ws ---- */

export function asnOf(value) {
  const match = /^(?:AS)?(\d+)\b/i.exec(String(value ?? '').trim());
  return match ? Number(match[1]) : null;
}

// bash.ws answers [{ip, country, country_name, asn, org, type: ip|dns|conclusion}]. The page keeps
// the visitor's address as bash.ws saw it and the resolvers; bash.ws's own English conclusion is
// not shown — the verdict is the page's (dnsVerdict).
export function parseDnsLeak(entries) {
  if (!Array.isArray(entries)) return { status: 'noAnswer' };
  const pick = entry => ({
    ip: String(entry.ip || ''),
    asn: asnOf(entry.asn),
    org: String(entry.org || '').trim() || String(entry.asn || '').replace(/^AS\d+\s*/i, '').trim(),
    country: String(entry.country || '').toUpperCase()
  });
  const you = entries.find(entry => entry?.type === 'ip');
  const seen = new Set();
  const resolvers = entries.filter(entry => entry?.type === 'dns' && entry.ip && !seen.has(entry.ip) && seen.add(entry.ip)).map(pick);
  if (!resolvers.length) return { status: 'noAnswer' };
  return { status: 'done', ip: you ? pick(you) : null, resolvers };
}

export async function runDnsLeakTest({ timeout = 8000, lookupTimeout = 4000 } = {}) {
  try {
    const id = (await (await fetchWithTimeout(`${BASH_WS}/id`, { ...quiet, timeout })).text()).trim();
    if (!/^[0-9a-z]{6,64}$/i.test(id)) return { status: 'noAnswer' };
    // Only the lookups matter: the connections that follow them fail, and that is expected.
    await Promise.allSettled(Array.from({ length: DNS_LOOKUPS }, (_, i) =>
      fetchWithTimeout(`https://${i + 1}.${id}.bash.ws/`, { ...quiet, mode: 'no-cors', timeout: lookupTimeout })));
    const entries = await (await fetchWithTimeout(`${BASH_WS}/dnsleak/test/${id}?json`, { ...quiet, timeout })).json();
    return parseDnsLeak(entries);
  } catch (_) {
    return { status: 'noAnswer' };
  }
}

// Who resolves the visitor's site names, grouped by network:
//   same   — only the network of the visitor's own IP (the provider, or the VPN when it is on);
//   public — a public resolver (Google, Cloudflare, Quad9…), besides or instead of that network;
//   other  — another network as well, with no sign of a VPN: usually the provider's or the
//            router's resolvers, a leak only if a VPN is on;
//   leak   — the same with a VPN seen at step 3: the classic DNS leak past the tunnel;
//   noAnswer — bash.ws did not answer or saw no lookup: never reported as "no leak".
// own: the visitor's other addresses and networks the page knows (the Worker's at step 3, ipify's
// IPv4 and IPv6) — a visitor with IPv4 at one provider and IPv6 at another has both as "yours".
export function dnsVerdict(result, { vpn = false, own = {} } = {}) {
  if (result?.status !== 'done') return { kind: 'noAnswer' };
  const ownAsns = new Set([result.ip?.asn, ...(own.asns || []).map(asnOf)].filter(a => a != null));
  const ownIps = [result.ip?.ip, ...(own.ips || [])].filter(Boolean);
  const groups = [];
  for (const resolver of result.resolvers) {
    const key = resolver.asn ?? resolver.org;
    let group = groups.find(g => g.key === key);
    if (!group) groups.push(group = { key, asn: resolver.asn, org: resolver.org || (resolver.asn ? `AS${resolver.asn}` : resolver.ip), countries: [], ips: [] });
    group.ips.push(resolver.ip);
    if (resolver.country && !group.countries.includes(resolver.country)) group.countries.push(resolver.country);
  }
  const name = g => (g.countries.length ? `${g.org} (${g.countries.join(', ')})` : g.org);
  const same = groups.filter(g => (g.asn != null && ownAsns.has(g.asn)) || g.ips.some(ip => ownIps.some(o => sameAddress(ip, o))));
  const pub = groups.filter(g => !same.includes(g) && PUBLIC_RESOLVERS[g.asn]);
  const other = groups.filter(g => !same.includes(g) && !pub.includes(g));
  // yours: every network of the visitor's own that looked up names, or the network bash.ws saw.
  const base = { yours: (same.length ? same.map(g => g.org).join(', ') : result.ip?.org) || null, same: same.map(name), public: pub.map(name), other: other.map(name) };
  if (other.length) return { kind: vpn ? 'leak' : 'other', ...base };
  if (pub.length) return { kind: 'public', ...base };
  return { kind: 'same', ...base };
}

/* ---- IPv6: ipify ---- */

// api6.ipify.org answers over IPv6 only, api.ipify.org over IPv4 only. No IPv6 answer with an IPv4
// one means there is no IPv6; no answer at all means the service is unreachable — not "no IPv6".
export async function runIpv6Test({ timeout = 6000 } = {}) {
  const ask = url => fetchWithTimeout(url, { ...quiet, timeout }).then(resp => resp.json())
    .then(data => (typeof data?.ip === 'string' && data.ip ? data.ip.trim() : null)).catch(() => null);
  const [v6, v4] = await Promise.all([ask(IPV6_URL), ask(IPV4_URL)]);
  if (v6?.includes(':')) return { status: 'done', v6, v4 };
  if (v4) return { status: 'done', v6: null, v4 };
  return { status: 'noAnswer' };
}

export function ipv6Verdict(result, { vpn = false } = {}) {
  if (result?.status !== 'done') return { kind: 'noAnswer' };
  if (!result.v6) return { kind: 'none', v4: result.v4 };
  return { kind: vpn ? 'vpn' : 'both', v6: result.v6, v4: result.v4 || null };
}

/* ---- WebRTC with a public STUN server ---- */

// The STUN server answers with the address it saw: the srflx ("server reflexive") candidate. That
// is the address any site using WebRTC can learn, past a VPN that does not route it.
export async function runStunTest({ timeout = 5000 } = {}) {
  const RTCPeer = globalThis.RTCPeerConnection;
  if (!RTCPeer) return { status: 'off' };
  const found = new Set();
  let pc = null;
  try {
    pc = new RTCPeer({ iceServers: [{ urls: STUN_URL }] });
    try { pc.createDataChannel('stun'); } catch (_) { /* ignore */ }
    const gathered = new Promise(resolve => {
      const timer = setTimeout(resolve, timeout);
      pc.onicecandidate = event => {
        const line = event.candidate?.candidate;
        if (!line) { clearTimeout(timer); resolve(); return; }
        const parts = line.split(' ');
        if (/\styp srflx(\s|$)/.test(line) && parts[4] && /^[0-9a-f.:]+$/i.test(parts[4])) found.add(parts[4].toLowerCase());
      };
    });
    await pc.setLocalDescription(await pc.createOffer());
    await gathered;
  } catch (_) {
    return { status: 'noAnswer' };
  } finally {
    try { pc?.close(); } catch (_) { /* ignore */ }
  }
  return found.size ? { status: 'done', ips: [...found] } : { status: 'noAnswer' };
}

// The first four groups of an IPv6 address (its /64): a device changes the rest for privacy, so
// two addresses of one device differ there and only there.
export function ipv6Prefix(address) {
  const raw = String(address || '').toLowerCase().split('%')[0];
  if (!raw.includes(':')) return null;
  const [head, tail = ''] = raw.split('::');
  const left = head ? head.split(':') : [];
  const right = raw.includes('::') ? (tail ? tail.split(':') : []) : [];
  const groups = raw.includes('::') ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right] : left;
  return groups.slice(0, 4).map(g => g.replace(/^0+(?=.)/, '')).join(':');
}

function sameAddress(a, b) {
  if (!a || !b) return false;
  if (a.includes(':') !== b.includes(':')) return false;
  return a.includes(':') ? ipv6Prefix(a) === ipv6Prefix(b) : a === b;
}

// refs: the addresses sites see — the Worker's at step 3, bash.ws's, ipify's. An srflx address is
// compared with the references of its own family (IPv4 with IPv4, IPv6 by its /64); one with no
// reference of its family is shown but not judged.
export function stunVerdict(result, refs = []) {
  if (result?.status === 'off') return { kind: 'off' };
  if (result?.status !== 'done') return { kind: 'noAnswer' };
  const known = [...new Set(refs.filter(Boolean).map(ip => String(ip).toLowerCase()))];
  const judged = result.ips.filter(ip => known.some(ref => ref.includes(':') === ip.includes(':')));
  const foreign = judged.filter(ip => !known.some(ref => sameAddress(ip, ref)));
  if (foreign.length) return { kind: 'leak', ips: foreign, seen: known };
  if (!judged.length) return { kind: 'unchecked', ips: result.ips };
  return { kind: 'match', ips: result.ips };
}
