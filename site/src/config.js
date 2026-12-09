// Constants shared by the page modules. One version number names a release: the same string
// lives in worker/src/index.js (VERSION), worker/package.json, the top entry of CHANGELOG.md and
// the build mark in the footer of index.html and 404.html (a link to CHANGELOG.md on GitHub).
export const APP_VERSION = '4.3.0';

export const PERSONAL_URL = 'https://s.morgunov.tech';
export const CANONICAL_URL = 'https://fprint.morgunov.tech';

// The Worker answers on the site's own host (a route for fprint.morgunov.tech/api/*), so on the
// live site these calls are same-origin. The address is absolute rather than '/api' so a local
// copy on port 3000 still reaches the deployed Worker (CORS allows that origin).
export const WORKER_API = 'https://fprint.morgunov.tech';

export const LANGS = ['ru', 'en', 'uz'];
export const LOCALES = { ru: 'ru-RU', en: 'en-US', uz: 'uz-UZ' };

// The theme is the family chrome's: ds/v1/theme-init.js sets data-theme on <html> before first
// paint and ds/v1/chrome.js switches it and keeps the choice under the theme-preference key (both
// are copies of the design system's scripts). The language picked in the menu is kept the same
// way: ds/v1/chrome.js writes lang-preference and ds/v1/lang-init.js reads it on /. Both keys are
// per origin and stay in the browser — they are the two things the page stores.
