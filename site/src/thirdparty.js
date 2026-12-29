// Tests with third-party services, after step 6: a DNS leak test through ipleak.net, an IPv6 check
// through ipify and a WebRTC check with Cloudflare's STUN server. They go out only from the button
// "Yes, run them" (app.js, handleThirdParty), never at start-up; the block names every host and what
// it sees before the button. The page asks other hosts in one more case: the public IP services of
// network.js, when the Worker does not answer the button of step 3. The consent is not stored: a
// reload asks again. The answers stay in memory, like everything else the page computes. Requests
// carry no cookies and no Referer.

import { fetchWithTimeout } from './network.js?v=4.8.0';

export const IPLEAK = 'https://ipleak.net';
export const IPV6_URL = 'https://api6.ipify.org?format=json';
export const IPV4_URL = 'https://api.ipify.org?format=json';
export const STUN_URL = 'stun:stun.cloudflare.com:3478';
// ipleak.net counts the DNS lookups of <session>-1.ipleak.net … <session>-10.ipleak.net.
export const DNS_LOOKUPS = 10;
// At most this many resolvers are named (one /json/<ip> request each); a resolver past it is still
// counted in the verdict by its address.
export const MAX_NAMED = 8;

// Every service the block contacts, in the order the block lists them; the words are i18n's
// thirdParty.services[key].
export const SERVICES = [
  // ipleak.net is AirVPN's and has no policy of its own: the link is AirVPN's privacy notice.
  { key: 'dns', name: 'ipleak.net', hosts: ['ipleak.net', `<id>-1…${DNS_LOOKUPS}.ipleak.net`], policy: 'https://airvpn.org/privacy/' },
  { key: 'ipv6', name: 'ipify', hosts: ['api6.ipify.org', 'api.ipify.org'], policy: 'https://www.ipify.org/' },
  { key: 'stun', name: 'Cloudflare STUN', hosts: ['stun.cloudflare.com'], policy: 'https://www.cloudflare.com/privacypolicy/' }
];

// Public DNS resolvers by their network (ASN): a resolver there is the visitor's (or the browser's)
// choice, not a leak to the provider.
export const PUBLIC_RESOLVERS = { 15169: 'Google', 13335: 'Cloudflare', 19281: 'Quad9', 42: 'Quad9', 36692: 'OpenDNS', 212772: 'AdGuard', 34939: 'NextDNS', 13238: 'Yandex' };

const quiet = { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' };

/* ---- DNS leak: ipleak.net ---- */

export function asnOf(value) {
  const match = /^(?:AS)?(\d+)\b/i.exec(String(value ?? '').trim());
  return match ? Number(match[1]) : null;
}

const ADDRESS = /^[0-9a-f:.]{3,45}$/i;

// A session of 40 letters and digits, as ipleak.net's own page makes: every lookup of
// <session>-<n>.ipleak.net is counted under it.
export function dnsSession() {
  const abc = 'abcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(40)), b => abc[b % abc.length]).join('');
}

// /dnsdetection/ answers {session, ip: {<resolver address>: hits}}, the hits of the whole session so
// far; the resolvers are every address any answer of this session named.
export function resolverIps(answers, session) {
  const ips = [];
  for (const answer of answers) {
    if (!answer || typeof answer.ip !== 'object' || (session && answer.session && answer.session !== session)) continue;
    for (const ip of Object.keys(answer.ip)) if (ADDRESS.test(ip) && !ips.includes(ip)) ips.push(ip);
  }
  return ips;
}

// /json/ and /json/<ip> answer {ip, as_number, isp_name, country_code, …}.
export function parseIpInfo(info, fallbackIp = '') {
  const ip = String(info?.ip || info?.query_text || fallbackIp || '');
  if (!ip) return null;
  return { ip, asn: asnOf(info?.as_number), org: String(info?.isp_name || '').trim(), country: String(info?.country_code || '').toUpperCase() };
}

export async function runDnsLeakTest({ timeout = 8000, lookupTimeout = 5000 } = {}) {
  try {
    const session = dnsSession();
    const json = (url, ms) => fetchWithTimeout(url, { ...quiet, timeout: ms }).then(resp => resp.json());
    const answers = await Promise.allSettled(Array.from({ length: DNS_LOOKUPS }, (_, i) =>
      json(`https://${session}-${i + 1}.ipleak.net/dnsdetection/`, lookupTimeout)));
    const ips = resolverIps(answers.filter(a => a.status === 'fulfilled').map(a => a.value), session);
    if (!ips.length) return { status: 'noAnswer' };
    // Names of the networks; an address ipleak.net cannot name is kept as it is.
    const name = ip => json(`${IPLEAK}/json/${ip}`, timeout).then(info => parseIpInfo(info, ip)).catch(() => null);
    const [you, ...named] = await Promise.all([
      json(`${IPLEAK}/json/`, timeout).then(info => parseIpInfo(info)).catch(() => null),
      ...ips.slice(0, MAX_NAMED).map(name)
    ]);
    const resolvers = ips.map((ip, i) => named[i] || { ip, asn: null, org: '', country: '' });
    return { status: 'done', ip: you, resolvers };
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
//   noAnswer — ipleak.net did not answer or saw no lookup: never reported as "no leak".
// own: the visitor's other addresses and networks the page knows (the Worker's at step 3, ipify's
// IPv4 and IPv6) — a visitor with IPv4 at one provider and IPv6 at another has both as "yours".
export function dnsVerdict(result, { vpn = false, own = {} } = {}) {
  if (result?.status !== 'done') return { kind: 'noAnswer' };
  const ownAsns = new Set([result.ip?.asn, ...(own.asns || []).map(asnOf)].filter(a => a != null));
  const ownIps = [result.ip?.ip, ...(own.ips || [])].filter(Boolean);
  const groups = [];
  for (const resolver of result.resolvers) {
    const key = resolver.asn ?? (resolver.org || resolver.ip);
    let group = groups.find(g => g.key === key);
    if (!group) groups.push(group = { key, asn: resolver.asn, org: resolver.org || (resolver.asn ? `AS${resolver.asn}` : resolver.ip), countries: [], ips: [] });
    group.ips.push(resolver.ip);
    if (resolver.country && !group.countries.includes(resolver.country)) group.countries.push(resolver.country);
  }
  const name = g => (g.countries.length ? `${g.org} (${g.countries.join(', ')})` : g.org);
  const same = groups.filter(g => (g.asn != null && ownAsns.has(g.asn)) || g.ips.some(ip => ownIps.some(o => sameAddress(ip, o))));
  const pub = groups.filter(g => !same.includes(g) && PUBLIC_RESOLVERS[g.asn]);
  const other = groups.filter(g => !same.includes(g) && !pub.includes(g));
  // yours: every network of the visitor's own that looked up names, or the network ipleak.net saw.
  const base = { yours: (same.length ? same.map(g => g.org).join(', ') : result.ip?.org) || null, same: same.map(name), public: pub.map(name), other: other.map(name) };
  if (other.length) return { kind: vpn ? 'leak' : 'other', ...base };
  if (pub.length) return { kind: 'public', ...base };
  return { kind: 'same', ...base };
}

/* ---- IPv6: ipify ---- */

// api6.ipify.org answers over IPv6 only, api.ipify.org over IPv4 only. A browser with no IPv6
// cannot reach the first at all — the request fails at once, as a network error (a TypeError) —
// while the second answers: that, and only that, is "no IPv6". A refusal (ipify answers 429 to an
// address that asks too often), a timeout or an answer that is no address says nothing about the
// reader's network: the service did not answer. Until 4.7.5 each of them read as "no IPv6".
export async function runIpv6Test({ timeout = 6000 } = {}) {
  const ask = url => fetchWithTimeout(url, { ...quiet, timeout }).then(resp => resp.json())
    .then(data => ({ ip: typeof data?.ip === 'string' && data.ip ? data.ip.trim() : null }))
    .catch(e => ({ ip: null, unreachable: e?.name === 'TypeError' }));
  const [six, four] = await Promise.all([ask(IPV6_URL), ask(IPV4_URL)]);
  if (six.ip?.includes(':')) return { status: 'done', v6: six.ip, v4: four.ip };
  if (six.unreachable && four.ip) return { status: 'done', v6: null, v4: four.ip };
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

// refs: the addresses sites see — the Worker's at step 3, ipleak.net's, ipify's. An srflx address is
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
