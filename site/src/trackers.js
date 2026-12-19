// The ad-blocker check (three bait elements plus the DNT and GPC signals).

// Each bait is a hidden element with the class names ad blockers hide; after half a second the
// element is either still laid out or hidden by a cosmetic filter. Nothing is loaded from anywhere.
function baitTest(id, setup) {
  return new Promise(resolve => {
    const el = document.createElement('div');
    setup(el);
    el.style.cssText = 'width:1px;height:1px;position:absolute;left:-9999px;top:-9999px';
    document.body.appendChild(el);
    setTimeout(() => {
      let blocked = false;
      try {
        const cs = window.getComputedStyle(el);
        blocked = el.offsetHeight === 0 || el.clientHeight === 0 || cs.display === 'none' || cs.visibility === 'hidden';
      } catch (_) { /* treat as not blocked */ }
      document.body.removeChild(el);
      resolve({ id, blocked });
    }, 500);
  });
}

export async function runTrackerTests() {
  const results = [];
  results.push(await baitTest('pixel', el => { el.className = 'ad_banner ad-banner adsbygoogle'; }));
  results.push(await baitTest('analytics', el => { el.id = 'google_ads_frame'; el.className = 'adsbox'; el.innerHTML = '&nbsp;'; }));
  results.push(await baitTest('iframe', el => { el.className = 'ad-placement sponsored-banner'; el.innerHTML = '<span>ad</span>'; }));
  results.push({ id: 'dnt', blocked: navigator.doNotTrack === '1' || window.doNotTrack === '1' });
  results.push({ id: 'gpc', blocked: navigator.globalPrivacyControl === true });
  return results;
}

// True when at least one bait element was hidden: an ad blocker or a privacy browser is at work.
export function blockerDetected(results) {
  return Array.isArray(results) && results.some(r => ['pixel', 'analytics', 'iframe'].includes(r.id) && r.blocked);
}

// The rows of the check and its verdict, as a fragment the walk inserts.
export function trackerRows(results, t) {
  const frag = document.createDocumentFragment();
  const tt = t.trackers;
  let blockedCount = 0;
  for (const r of results) {
    const meta = tt[r.id];
    if (!meta) continue;
    if (r.blocked) blockedCount++;
    const row = document.createElement('div');
    row.className = 'tracker-row';
    const badge = document.createElement('span');
    badge.className = 'tracker-badge ' + (r.blocked ? 'tracker-badge--blocked' : 'tracker-badge--open');
    badge.textContent = r.blocked ? meta.blocked : meta.open;
    const name = document.createElement('span');
    name.className = 'tracker-name';
    name.textContent = meta.name;
    row.appendChild(badge);
    row.appendChild(name);
    frag.appendChild(row);
  }
  const verdict = document.createElement('p');
  verdict.className = 'tracker-verdict';
  verdict.textContent = typeof tt.verdict === 'function' ? tt.verdict(blockedCount, results.length) : '';
  frag.appendChild(verdict);
  return frag;
}
