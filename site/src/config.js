// Constants shared by the page modules. One version number names a release: the same string
// lives in worker/src/index.js (VERSION), worker/package.json, the top entry of CHANGELOG.md and
// the build mark in the footer of index.html and 404.html (a link to CHANGELOG.md on GitHub).
export const APP_VERSION = '4.4.0';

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
// are copies of the design system's scripts). The key is per origin and stays in the browser — it
// is the one thing the page stores. No language is kept: ds/v1/lang-init.js opens / in the
// browser's language unless the reader came from a page of this site.
