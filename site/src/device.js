// Guesses about the device, OS and browser from the User-Agent, Client Hints and hardware signals.

/* ---- Browser ---- */

// The group whose instructions the recommendation cards show.
export function detectBrowserGroup() {
  if (navigator.brave && typeof navigator.brave.isBrave === 'function') return 'brave';
  const ua = navigator.userAgent || '';
  if (/Firefox\//i.test(ua) && !/Seamonkey/i.test(ua)) return 'firefox';
  if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) return 'safari';
  return 'chrome';
}

// The browsers the page names, in the order they are looked for: a browser built on another names
// both in its User-Agent, so its own token comes first — the order of BROWSERS in
// worker/src/whoami.js, which reads the same header. Every browser on iOS says "Safari/" and none
// says "Chrome/" or "Firefox/": Chrome is CriOS there, Firefox FxiOS, Edge EdgiOS. Until 4.7.5 the
// page knew none of the three, nor Samsung Internet, and called them Safari and Chrome.
// `stat` is the name the Worker counts the browser under where it is not the name shown; the key
// of a browser in /api/stats is "<that name> <major version>". Arc is null: the Worker sees
// only its "Chrome/" token.
const BROWSERS = [
  { regex: /Arc\/([\d.]+)/i, name: 'Arc', stat: null },
  { regex: /Edg(?:e|A|iOS)?\/([\d.]+)/i, name: 'Edge' },
  { regex: /OPR\/([\d.]+)|Opera\/([\d.]+)/i, name: 'Opera' },
  { regex: /Brave\/([\d.]+)/i, name: 'Brave' },
  { regex: /Vivaldi\/([\d.]+)/i, name: 'Vivaldi' },
  { regex: /YaBrowser\/([\d.]+)/i, name: 'Yandex Browser', stat: 'Yandex' },
  { regex: /SamsungBrowser\/([\d.]+)/i, name: 'Samsung Internet' },
  { regex: /Firefox\/([\d.]+)/i, name: 'Firefox' },
  { regex: /FxiOS\/([\d.]+)/i, name: 'Firefox', stat: 'Firefox iOS' },
  { regex: /CriOS\/([\d.]+)/i, name: 'Chrome', stat: 'Chrome iOS' },
  { regex: /Chrome\/([\d.]+)/i, name: 'Chrome' },
  { regex: /Version\/([\d.]+).*Safari\/([\d.]+)/i, name: 'Safari' },
  { regex: /Safari\/([\d.]+)/i, name: 'Safari' }
];

// Brave says "Chrome/" and nothing else in its User-Agent; only its own navigator.brave tells it
// apart, and only the page can read that — so the Worker counts it as Chrome and the page has no
// key of its own for it.
const isBrave = () => Boolean(navigator.brave && typeof navigator.brave.isBrave === 'function');

// { name, version, stat } for the User-Agent, the version being the major one; null for none of the list.
function browserFromUa(ua) {
  for (const { regex, name, stat } of BROWSERS) {
    const match = ua.match(regex);
    const version = match ? (match[1] || match[2] || '').split('.')[0] : '';
    if (!version) continue;
    if (name === 'Chrome' && stat === undefined && isBrave()) return { name: 'Brave', version, stat: null };
    return { name, version, stat: stat === undefined ? name : stat };
  }
  return null;
}

function probableBrowsers(b) {
  const ua = b.userAgent || '';
  const brands = Array.isArray(b.uaBrands) ? b.uaBrands.map(item => (item?.brand || '').toLowerCase()) : [];
  const out = [];
  if (/Arc\//i.test(ua) || brands.some(name => name.includes('arc'))) out.push('Arc');
  if (/Edg\//.test(ua)) out.push('Edge');
  if (/OPR\//.test(ua)) out.push('Opera');
  if (/YaBrowser\//.test(ua)) out.push('Yandex Browser');
  if (/Firefox\//.test(ua)) out.push('Firefox');
  if (/Chrome\//.test(ua) && !/Edg\/|OPR\/|YaBrowser\//.test(ua)) { out.push('Chrome'); if (navigator.brave) out.push('Brave'); }
  if (/Safari\//.test(ua) && !/Chrome\//.test(ua)) out.push('Safari');
  return out.length ? Array.from(new Set(out)).join(' / ') : '—';
}

// "Chrome 134", "Safari 17", … or '—'.
export function browserDisplayName(basic) {
  const found = browserFromUa(basic.userAgent || '');
  const guess = probableBrowsers(basic);
  const main = found?.name || (guess && guess !== '—' ? guess.split(' / ')[0] : null);
  let version = found?.version || basic.uaHighEntropy?.uaFullVersion || null;
  if (version && version.includes('.')) version = version.split('.')[0];
  if (main && version) return `${main} ${version}`;
  if (main) return main;
  return guess || '—';
}

// The key the Worker counts this browser under in /api/stats ("Chrome iOS 126", "Yandex 24"), or
// null when the Worker cannot tell it from another (Brave, Arc) or the User-Agent names none.
export function browserStatKey(basic) {
  const found = browserFromUa(basic.userAgent || '');
  return found?.stat ? `${found.stat} ${found.version}` : null;
}

/* ---- OS ---- */

function legacyOsFromUa(ua) {
  ua = ua || '';
  const mac = ua.match(/Mac OS X ([0-9_.]+)/i);
  if (mac) return 'macOS ' + mac[1].replace(/_/g, '.');
  const win = ua.match(/Windows NT ([0-9.]+)/i);
  if (win) {
    const map = { '10.0': 'Windows 10/11', '6.3': 'Windows 8.1', '6.2': 'Windows 8', '6.1': 'Windows 7' };
    return map[win[1]] || ('Windows NT ' + win[1]);
  }
  const ios = ua.match(/iPhone OS ([0-9_]+)/i) || ua.match(/CPU OS ([0-9_]+)/i);
  if (ios) return 'iOS ' + ios[1].replace(/_/g, '.');
  const android = ua.match(/Android ([0-9.]+)/i);
  if (android) return 'Android ' + android[1];
  if (/Linux/i.test(ua)) return 'Linux';
  return '';
}

// "macOS 15", "Windows 11", "iOS 17 (iPhone)", "Android 14 (arm)", "Linux (x86)", …
export function guessOSVersion(basic) {
  const ua = basic.userAgent || '';
  const platform = (basic.uaPlatform || basic.platform || '').toLowerCase();
  const hints = basic.uaHighEntropy || {};
  const pvString = hints.platformVersion || '';
  const pvMajor = Number.parseInt(pvString.split('.')[0] || '', 10);
  const legacy = legacyOsFromUa(ua);
  if (platform.includes('mac')) {
    // Chromium reports the macOS version itself in platformVersion ("14.6.1", "26.0").
    if (pvMajor >= 11) return `macOS ${pvMajor}`;
    if (pvMajor === 10) return `macOS ${pvString.split('.').slice(0, 2).join('.')}`;
    // Every browser freezes the UA at 10.15.7, so that version means nothing.
    if (legacy && !/Mac OS X 10[_.]15[_.]7/.test(ua)) return legacy;
    return 'macOS';
  }
  if (platform.includes('ios') || /iPhone|iPad|iPod/i.test(ua)) {
    const model = hints.model || (/iPad|iPhone|iPod/i.exec(ua)?.[0] || '').trim();
    const iosVersion = !Number.isNaN(pvMajor) && pvMajor > 0 ? `iOS ${pvMajor}` : (legacy || 'iOS');
    return model ? `${iosVersion} (${model})` : iosVersion;
  }
  if (platform.includes('android')) {
    const versionMatch = ua.match(/Android ([0-9.]+)/i);
    const versionLabel = versionMatch ? `Android ${versionMatch[1]}` : (legacy || 'Android');
    return hints.architecture ? `${versionLabel} (${hints.architecture})` : versionLabel;
  }
  if (platform.includes('windows')) {
    const map = { 15: 'Windows 11', 14: 'Windows 10', 13: 'Windows 8.1', 12: 'Windows 8', 11: 'Windows 7' };
    if (map[pvMajor]) return map[pvMajor];
    if (pvMajor > 15) return 'Windows 11';
    return legacy || 'Windows';
  }
  if (platform.includes('chrome os')) return 'ChromeOS';
  if (platform.includes('linux')) {
    if (legacy && legacy.toLowerCase().startsWith('linux')) return legacy;
    return hints.architecture ? `Linux (${hints.architecture})` : 'Linux';
  }
  return legacy || basic.uaPlatform || basic.platform || 'OS';
}

/* ---- Device ---- */

export function guessAppleChip(renderer) {
  const m = (renderer || '').match(/Apple\s+M(\d)(?:\s*(Pro|Max|Ultra))?/i);
  return m ? 'Apple M' + m[1] + (m[2] ? ' ' + m[2] : '') : null;
}

// {name} for Apple hardware (model names are the same in every language) or {id} for a device
// class that t.deviceNames translates; null when nothing can be said.
export function guessDevice(b) {
  const ua = (b.userAgent || '').toLowerCase();
  const cores = b.hw?.hardwareConcurrency || 0;
  const mem = b.hw?.deviceMemory || 0;
  const touch = b.touch?.maxTouchPoints || 0;
  const w = b.screen?.w || 0;
  const h = b.screen?.h || 0;
  const dpr = b.screen?.pixelRatio || 1;
  const isMac = /mac os x|macintosh/.test(ua) || /macos/i.test(b.uaPlatform || '');
  const isWin = /windows nt/.test(ua) || /windows/i.test(b.uaPlatform || '');
  const isLinux = /linux/.test(ua) && !/android/.test(ua);
  const isIOS = /iphone|ipad/.test(ua);
  const isAndroid = /android/.test(ua);
  const chip = guessAppleChip(b.gl?.renderer || '') || '';
  const hasBattery = !!(b.battery && b.battery.level != null && !b.battery.unavailable);

  if (isIOS) {
    if (/ipad/.test(ua) || w >= 768) return { name: w >= 1024 && dpr >= 2 ? 'iPad Pro' : 'iPad' };
    if (w >= 430 || h >= 932) return { name: 'iPhone 15 Pro Max' };
    if (w >= 393 || h >= 852) return { name: 'iPhone 15 Pro' };
    return { name: 'iPhone' };
  }
  if (isAndroid) {
    if (touch > 0 && w < 768) return { id: mem >= 8 ? 'androidFlagship' : 'androidPhone' };
    return { id: touch > 0 ? 'androidTablet' : 'androidDevice' };
  }
  if (isMac) {
    if (/ultra/i.test(chip)) return { name: `Mac Studio (${chip})` };
    if (/max/i.test(chip)) return { name: `MacBook Pro ${cores >= 14 ? '16' : '14'}″ (${chip})` };
    if (/pro/i.test(chip)) return { name: `MacBook Pro ${cores >= 12 ? '16' : '14'}″ (${chip})` };
    if (hasBattery) return { name: `MacBook Air${chip ? ` (${chip})` : cores >= 8 && mem >= 16 ? ' (Apple Silicon)' : ''}` };
    if (cores >= 8 && chip) return { name: `iMac (${chip})` };
    if (cores >= 20) return { name: 'Mac Pro' };
    return { name: chip ? `Mac (${chip})` : 'Mac' };
  }
  if (isWin) {
    if (cores >= 16 && mem >= 32) return { id: 'windowsWorkstation' };
    if (cores >= 16 && mem >= 16) return { id: 'windowsPowerful' };
    if (cores >= 8) return { id: 'windowsPc' };
    if (mem <= 4 || cores <= 4) return { id: hasBattery ? 'windowsLaptop' : 'windowsBudget' };
    return { id: hasBattery ? 'windowsLaptop' : 'windowsPc' };
  }
  if (isLinux) return { id: 'linux' };
  return null;
}

// The device guess as text in the page's language.
export function deviceDisplayName(device, t) {
  if (!device) return null;
  if (device.name) return device.name;
  return t.deviceNames?.[device.id] || device.id;
}

// 'phone', 'tablet', 'laptop' or 'desktop': picks the wording of the first step.
export function deviceKind(device, basic) {
  if (device?.id) {
    if (/Phone|Flagship/.test(device.id)) return 'phone';
    if (/Tablet/.test(device.id)) return 'tablet';
    if (/Laptop/.test(device.id)) return 'laptop';
    if (device.id === 'linux') return basic?.battery && basic.battery.level != null && !basic.battery.unavailable ? 'laptop' : 'desktop';
    return 'desktop';
  }
  const name = (device?.name || '').toLowerCase();
  if (/iphone/.test(name)) return 'phone';
  if (/ipad/.test(name)) return 'tablet';
  if (/macbook/.test(name)) return 'laptop';
  if (name) return 'desktop';
  const touch = basic?.touch?.maxTouchPoints || 0;
  const w = basic?.screen?.w || 0;
  if (touch > 0 && w < 768) return 'phone';
  if (touch > 0) return 'tablet';
  return basic?.battery && basic.battery.level != null && !basic.battery.unavailable ? 'laptop' : 'desktop';
}

// 'mac', 'ios', 'windows', 'android', 'chromeos', 'linux' or 'other'.
export function osFamilyOf(basic) {
  const ua = (basic?.userAgent || '').toLowerCase();
  const platform = (basic?.uaPlatform || basic?.platform || '').toLowerCase();
  if (/iphone|ipad|ipod/.test(ua) || platform.includes('ios')) return 'ios';
  if (/android/.test(ua) || platform.includes('android')) return 'android';
  if (/mac os x|macintosh/.test(ua) || platform.includes('mac')) return 'mac';
  if (/windows/.test(ua) || platform.includes('win')) return 'windows';
  if (/cros/.test(ua) || platform.includes('chrome os')) return 'chromeos';
  if (/linux/.test(ua) || platform.includes('linux')) return 'linux';
  return 'other';
}

// The company behind the operating system, as a key of t.vendors; null for Linux.
export function osVendorKey(family) {
  return { mac: 'apple', ios: 'apple', windows: 'microsoft', android: 'google', chromeos: 'google' }[family] || null;
}

// The company behind the browser, as a key of t.vendors; null when unknown.
export function browserVendorKey(browserName) {
  const name = (browserName || '').toLowerCase();
  if (name.startsWith('arc')) return 'arc';
  if (name.startsWith('edge')) return 'microsoft';
  if (name.startsWith('opera')) return 'opera';
  if (name.startsWith('yandex')) return 'yandex';
  if (name.startsWith('firefox')) return 'mozilla';
  if (name.startsWith('brave')) return 'brave';
  if (name.startsWith('samsung')) return 'samsung';
  if (name.startsWith('vivaldi')) return 'vivaldi';
  if (name.startsWith('chrome')) return 'google';
  if (name.startsWith('safari')) return 'apple';
  return null;
}

// "ANGLE (Apple, Apple M2, OpenGL)" → "Apple M2"; "ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)" → "NVIDIA, NVIDIA GeForce RTX 3060"
export function formatGpuRenderer(renderer) {
  if (!renderer) return '';
  const chip = guessAppleChip(renderer);
  if (chip) return chip;
  return renderer.replace(/^ANGLE \((.*)\)$/, '$1').replace(/Direct3D.+/i, '').replace(/OpenGL ES [0-9.]+/i, '').replace(/,\s*$/, '').trim();
}

/* ---- Places ---- */

export const COUNTRY_NAMES = {
  US: { ru: 'США', en: 'USA', uz: 'AQSH' },
  GB: { ru: 'Великобритания', en: 'UK', uz: 'Buyuk Britaniya' },
  RU: { ru: 'Россия', en: 'Russia', uz: 'Rossiya' },
  UZ: { ru: 'Узбекистан', en: 'Uzbekistan', uz: 'O‘zbekiston' },
  DE: { ru: 'Германия', en: 'Germany', uz: 'Germaniya' },
  FR: { ru: 'Франция', en: 'France', uz: 'Fransiya' },
  CN: { ru: 'Китай', en: 'China', uz: 'Xitoy' },
  IN: { ru: 'Индия', en: 'India', uz: 'Hindiston' },
  TR: { ru: 'Турция', en: 'Türkiye', uz: 'Turkiya' },
  KZ: { ru: 'Казахстан', en: 'Kazakhstan', uz: 'Qozog‘iston' },
  KG: { ru: 'Кыргызстан', en: 'Kyrgyzstan', uz: 'Qirg‘iziston' },
  TJ: { ru: 'Таджикистан', en: 'Tajikistan', uz: 'Tojikiston' }
};

export const CITY_NAMES = {
  Tashkent: { ru: 'Ташкент', uz: 'Toshkent' },
  Moscow: { ru: 'Москва', uz: 'Moskva' },
  Almaty: { ru: 'Алматы', uz: 'Olmaota' },
  Bishkek: { ru: 'Бишкек', uz: 'Bishkek' },
  'Saint Petersburg': { ru: 'Санкт-Петербург', uz: 'Sankt-Peterburg' }
};
