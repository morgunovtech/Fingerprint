// The supercookie test at step 6: which places of the browser still hold a mark of this page
// after the visitor clears cookies. Nothing is written until the visitor presses "Leave a mark".
//
// The mark is a random number (eight hex digits) and the time it was left. It goes to five places
// at once: a cookie, localStorage, IndexedDB, Cache Storage and the browser's HTTP cache (there only
// a file with no number in it, the fact of a visit: a page cannot put a number into a static file). It is sent to
// no one: the cookie travels, as every cookie does, with requests to this site's own host, where
// nothing reads or keeps it; the cache file is fetched without credentials. It lives for a day: the
// cookie expires by itself, an older copy elsewhere is removed the next time the page reads it, and
// an older cached file is ignored. "Remove the mark" erases it everywhere but the HTTP cache, which
// no page can empty.
//
// Reading takes no network and creates nothing: the IndexedDB open that would create the database
// is aborted, Cache Storage is asked with has() first, and the HTTP cache with only-if-cached.

export const MARK_NAME = 'fp_mark';
// The file the HTTP cache keeps, the same for everyone (site/supercookie-mark.txt; site/_headers lets it be cached
// for a day).
export const MARK_FILE = '/supercookie-mark.txt';
export const MARK_LIFETIME = 24 * 60 * 60 * 1000;
// In the order the page shows them.
export const MARK_STORES = ['cookie', 'localStorage', 'indexedDB', 'cacheStorage', 'httpCache'];

const ID = /^[0-9a-f]{8}$/;

function safe(fn) {
  try { return fn(); } catch (_) { return undefined; }
}

// What the functions below work with; the browser's own by default, a fake one in selftest.js.
export function browserEnv() {
  const w = typeof window === 'undefined' ? globalThis : window;
  return {
    doc: safe(() => w.document),
    cookieEnabled: safe(() => w.navigator?.cookieEnabled),
    local: safe(() => w.localStorage),
    idb: safe(() => w.indexedDB),
    caches: safe(() => w.caches),
    fetch: typeof w.fetch === 'function' ? w.fetch.bind(w) : null,
    Request: safe(() => w.Request) || globalThis.Request,
    Response: safe(() => w.Response) || globalThis.Response,
    origin: safe(() => w.location.origin) || '',
    secure: safe(() => w.location.protocol) === 'https:',
    now: Date.now()
  };
}

export function newMarkId() {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

// A mark read back: kept only if it is one of ours and younger than a day (either way round, for
// a clock that was moved).
export function freshMark(value, now) {
  let mark = value;
  if (typeof value === 'string') mark = safe(() => JSON.parse(value));
  if (!mark || !ID.test(mark.id) || !Number.isFinite(mark.t)) return null;
  return Math.abs(now - mark.t) < MARK_LIFETIME ? { id: mark.id, t: mark.t } : null;
}

const fileUrl = e => `${e.origin}${MARK_FILE}`;

/* ---- One place each: read, write, remove ---- */

const cookie = {
  available: e => Boolean(e.doc) && e.cookieEnabled !== false,
  async read(e) {
    const found = new RegExp(`(?:^|;\\s*)${MARK_NAME}=([0-9a-f]{8})(?:;|$)`).exec(e.doc.cookie || '');
    return found ? { id: found[1] } : null;
  },
  async write(e, mark) {
    e.doc.cookie = `${MARK_NAME}=${mark.id}; Max-Age=${MARK_LIFETIME / 1000}; Path=/; SameSite=Strict${e.secure ? '; Secure' : ''}`;
  },
  async remove(e) {
    e.doc.cookie = `${MARK_NAME}=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; Path=/; SameSite=Strict${e.secure ? '; Secure' : ''}`;
  }
};

const localStore = {
  available: e => Boolean(e.local),
  async read(e) {
    const raw = e.local.getItem(MARK_NAME);
    if (raw == null) return null;
    const mark = freshMark(raw, e.now);
    if (!mark) e.local.removeItem(MARK_NAME);
    return mark;
  },
  async write(e, mark) { e.local.setItem(MARK_NAME, JSON.stringify(mark)); },
  async remove(e) { e.local.removeItem(MARK_NAME); }
};

// Opens the mark's database; without create, a database that does not exist yet is not made: the
// upgrade that would make it is aborted, and the open gives null. Any other failure is thrown.
function idbOpen(idb, create) {
  return new Promise((resolve, reject) => {
    const req = idb.open(MARK_NAME, 1);
    let missing = false;
    req.onupgradeneeded = () => {
      if (create) req.result.createObjectStore('mark');
      else { missing = true; req.transaction.abort(); }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => (missing ? resolve(null) : reject(req.error || new Error('open failed')));
    req.onblocked = () => reject(new Error('blocked'));
  });
}

function idbDelete(idb) {
  return new Promise(resolve => {
    const req = idb.deleteDatabase(MARK_NAME);
    req.onsuccess = req.onerror = req.onblocked = () => resolve();
  });
}

const indexedDb = {
  available: e => Boolean(e.idb && typeof e.idb.open === 'function'),
  async read(e) {
    const db = await idbOpen(e.idb, false);
    if (!db) return null;
    const value = await new Promise((resolve, reject) => {
      const req = db.transaction('mark', 'readonly').objectStore('mark').get('mark');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('read failed'));
    }).finally(() => db.close());
    const mark = freshMark(value, e.now);
    if (!mark) await idbDelete(e.idb);
    return mark;
  },
  async write(e, mark) {
    const db = await idbOpen(e.idb, true);
    await new Promise((resolve, reject) => {
      const tx = db.transaction('mark', 'readwrite');
      tx.objectStore('mark').put({ id: mark.id, t: mark.t }, 'mark');
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () => reject(tx.error || new Error('write failed'));
    }).finally(() => db.close());
  },
  remove: e => idbDelete(e.idb)
};

const cacheStorage = {
  available: e => Boolean(e.caches && typeof e.caches.open === 'function'),
  async read(e) {
    if (!(await e.caches.has(MARK_NAME))) return null;
    const cache = await e.caches.open(MARK_NAME);
    const res = await cache.match(fileUrl(e));
    const mark = res ? freshMark(await res.text(), e.now) : null;
    if (!mark) await e.caches.delete(MARK_NAME);
    return mark;
  },
  async write(e, mark) {
    const cache = await e.caches.open(MARK_NAME);
    await cache.put(fileUrl(e), new e.Response(JSON.stringify(mark), { headers: { 'Content-Type': 'application/json' } }));
  },
  remove: e => e.caches.delete(MARK_NAME)
};

// The HTTP cache keeps a static file with no number in it. only-if-cached answers from the cache or fails, never
// from the network; a browser that does not know the mode (its Request refuses or drops it) cannot
// be asked.
function cachedFileRequest(e) {
  const req = safe(() => new e.Request(fileUrl(e), { cache: 'only-if-cached', mode: 'same-origin', credentials: 'omit' }));
  return req && req.cache === 'only-if-cached' ? req : null;
}

const httpCache = {
  available: e => Boolean(e.fetch && e.Request && e.origin && cachedFileRequest(e)),
  // A miss rejects the fetch just as a failure would, so both mean the file is not there.
  async read(e) {
    const res = await e.fetch(fileUrl(e), { cache: 'only-if-cached', mode: 'same-origin', credentials: 'omit' }).catch(() => null);
    if (!res || !res.ok) return null;
    const date = Date.parse(res.headers.get('date') || '');
    if (Number.isFinite(date) && Math.abs(e.now - date) >= MARK_LIFETIME) return null;
    return { id: null };
  },
  async write(e) {
    const res = await e.fetch(fileUrl(e), { cache: 'reload', credentials: 'omit' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  },
  // No page can take a file out of the browser's cache.
  remove: async () => {}
};

const PLACES = { cookie, localStorage: localStore, indexedDB: indexedDb, cacheStorage, httpCache };

/* ---- The test ---- */

// {store: {state: 'kept', id} | {state: 'gone'} | {state: 'unavailable'}} for every place; id is
// null for the HTTP cache, which keeps only the fact of a visit. A place that cannot be read is
// "unavailable", not "gone": the page cannot say that it forgot.
export async function readMarks(e = browserEnv()) {
  const out = {};
  for (const key of MARK_STORES) {
    const place = PLACES[key];
    if (!safe(() => place.available(e))) { out[key] = { state: 'unavailable' }; continue; }
    out[key] = await place.read(e).then(
      mark => (mark ? { state: 'kept', id: mark.id } : { state: 'gone' }),
      () => ({ state: 'unavailable' })
    );
  }
  return out;
}

// Writes one new mark to every place that takes it; returns the mark.
export async function leaveMark(e = browserEnv()) {
  const mark = { id: newMarkId(), t: e.now };
  for (const key of MARK_STORES) {
    const place = PLACES[key];
    if (!safe(() => place.available(e))) continue;
    await place.write(e, mark).catch(err => console.warn(`mark: ${key} refused`, err?.name || err));
  }
  return mark;
}

// Erases the mark from every place a page can reach: all but the HTTP cache.
export async function removeMark(e = browserEnv()) {
  for (const key of MARK_STORES) {
    const place = PLACES[key];
    if (!safe(() => place.available(e))) continue;
    await Promise.resolve().then(() => place.remove(e)).catch(() => {});
  }
}

export function keptStores(marks) {
  return marks ? MARK_STORES.filter(key => marks[key]?.state === 'kept') : [];
}
