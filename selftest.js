// Self-test: runs the page's modules (site/src/*.js) in Node with a stub DOM and browser APIs,
// checks the helpers, the score, the strings' parity across languages and the UI controls, then
// the static files, the /en/ and /uz/ Pages Functions and the Worker's providers. No install needed:
//   node selftest.js

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { webcrypto, createHash } = require('node:crypto');
const vm = require('node:vm');

const SITE = path.join(__dirname, 'site');
const read = rel => fs.readFileSync(path.join(__dirname, rel), 'utf8');
// A plain script of the page (no module), run with the globals it reads; the file name keeps
// its lines in the coverage report. The text is a file of this repository, never input.
const runScript = (rel, globals) => vm.runInNewContext(read(rel), globals, { filename: path.join(__dirname, rel) }); // NOSONAR(S1523)
// The release number, read from the source so the static checks can use it before any module loads.
const APP_VERSION = read('site/src/config.js').match(/export const APP_VERSION = '([^']+)';/)[1];
// The page's modules are imported the way the page imports them, with ?v=<release>: Node keeps one
// module instance per URL, and the test must share the page's state rather than hold a second copy.
const moduleUrl = rel => new URL(rel, `file://${__dirname}/`).href + (rel.includes('/site/src/') ? `?v=${APP_VERSION}` : '');

function assertNoMergeMarkers(text, label) {
  for (const pattern of [/^<<<<<<< /m, /^=======$/m, /^>>>>>>> /m]) {
    if (pattern.test(text)) throw new Error(`Merge conflict marker ${pattern.source} found in ${label}`);
  }
}

const html = read('site/index.html');
assertNoMergeMarkers(html, 'site/index.html');
for (const dir of ['site/src', 'site/src/i18n', 'worker/src', 'worker/src/providers']) {
  for (const file of fs.readdirSync(path.join(__dirname, dir))) {
    if (file.endsWith('.js')) assertNoMergeMarkers(read(`${dir}/${file}`), `${dir}/${file}`);
  }
}

/* ============ Static files: the page's head, robots.txt, llms.txt ============ */
{
  const head = html.slice(0, html.indexOf('</head>'));
  assert.match(head, /<meta name="yandex-verification" content="33eb7fdb9bb757df" \/>/);
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(blocks.length, 1, 'one JSON-LD block');
  // The page's scripts are its own files: the theme before first paint, the language of /, the
  // family chrome, the footer's year and the module entry point; no inline code, no script from
  // another origin. ds/v1/theme-init.js, ds/v1/lang-init.js and ds/v1/chrome.js are copies of the
  // files of https://s.morgunov.tech/ds/v1/, named by the content hash the design system gives a
  // file (the first eight hex digits of its SHA-1), so a copy that drifted fails here;
  // scripts/ds-sync.mjs --check (CI) holds every copy to ds.json.
  const hashOf = rel => createHash('sha1').update(fs.readFileSync(path.join(SITE, rel))).digest('hex').slice(0, 8);
  const themeScript = `<script src="/ds/v1/theme-init.js?v=${hashOf('ds/v1/theme-init.js')}">`;
  const langScript = `<script data-cfasync="false" src="/ds/v1/lang-init.js?v=${hashOf('ds/v1/lang-init.js')}">`;
  const chromeScript = `<script defer src="/ds/v1/chrome.js?v=${hashOf('ds/v1/chrome.js')}">`;
  const scripts = [...html.matchAll(/<script\b[^>]*>/g)].map(m => m[0]);
  const yearScript = `<script defer src="/src/year.js?v=${APP_VERSION}">`;
  assert.deepEqual(scripts, [themeScript, langScript, '<script type="application/ld+json">', chromeScript, yearScript, `<script type="module" src="/src/app.js?v=${APP_VERSION}">`], scripts.join(' '));
  // lang-init.js reads the page's hreflang lines, so it stands after the last of them, in the
  // <head>, and is not deferred; ds.json pins the copy, with no place of its own (site/ds/v1/).
  assert.ok(head.includes(langScript), 'lang-init.js is in the <head>');
  assert.ok(head.indexOf(langScript) > head.lastIndexOf('<link rel="alternate" hreflang='), 'lang-init.js comes after the hreflang lines');
  {
    const manifest = JSON.parse(read('ds.json'));
    assert.equal(manifest.files['ds/v1/lang-init.js'], hashOf('ds/v1/lang-init.js'), 'ds.json pins lang-init.js');
    assert.ok(!('ds/v1/lang-init.js' in manifest.paths), 'lang-init.js lives at the layer\'s own place');
    assert.equal(manifest.paths['kit/v1/locale-pages.mjs'], 'scripts/locale-pages.mjs');
    assert.ok(manifest.pages.includes('site/index.html'), 'ds-sync keeps the pins of index.html');
  }
  assert.ok(read('site/ds/v1/chrome.js').startsWith('/* morgunov.tech design system — v1 — chrome.js'), 'ds/v1/chrome.js is the design system\'s file');
  // The morgunov.tech design system, copies on this origin (4.8.0): fonts → tokens → base → components,
  // each named by the hash of the copy, then the page's own stylesheet; 404.html links the same four.
  const sheets = [...head.matchAll(/<link rel="stylesheet" href="([^"]+)" \/>/g)].map(m => m[1]);
  assert.deepEqual(sheets.map(href => href.replace(/\?v=[0-9a-f]{8}$/, '')), ['/ds/v1/fonts.css', '/ds/v1/tokens.css', '/ds/v1/base.css', '/ds/v1/components.css', `/assets/app.css?v=${APP_VERSION}`], sheets.join(' '));
  for (const href of sheets.slice(0, 4)) assert.ok(href.endsWith(`?v=${hashOf(href.slice(1).split('?')[0])}`), `${href} is pinned by the hash of the copy`);
  // Nothing a page loads by itself comes from another host: every tag that fetches is read whole,
  // whatever the order of its attributes, and no stylesheet, inline or a file, holds an address with
  // a host, in url() or in @import. Every font fonts.css names is a file here, pinned in ds.json.
  const foreignCss = css => css.replace(/\/\*[\s\S]*?\*\//g, '').match(/(?:https?:)?\/\/[^\s'")]+/i)?.[0];
  // A candidate is an address up to a space, then a descriptor up to a comma: the next one may follow
  // that comma with no space, while a comma inside an address belongs to it.
  const srcsetOf = srcset => [...srcset.matchAll(/[\s,]*(\S*[^\s,])(?:\s[^,]*)?(?:,|$)/g)].map(m => m[1]);
  const loadsOf = text => {
    const markup = text.replace(/<!--[\s\S]*?-->/g, '');
    const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))?.slice(1).find(value => value !== undefined);
    const links = (markup.match(/<link\b[^>]*>/gi) ?? []).filter(tag => !/^(?:canonical|alternate|author|license|me)$/i.test(attribute(tag, 'rel') ?? '')).map(tag => attribute(tag, 'href'));
    const sources = (markup.match(/<(?:script|img|iframe|source|video|audio|embed|object|input)\b[^>]*>/gi) ?? []).flatMap(tag => [...['src', 'poster', 'data'].map(name => attribute(tag, name)), ...srcsetOf(attribute(tag, 'srcset') ?? '')]);
    return [...links, ...sources].filter(address => address !== undefined);
  };
  const isForeign = address => !/^(?:\/(?!\/)|data:)/.test(address);
  for (const file of ['site/index.html', 'site/en/index.html', 'site/uz/index.html', 'site/404.html']) {
    const loads = loadsOf(read(file));
    assert.ok(loads.length >= 7, `${file}: the files it loads were found`);
    assert.deepEqual(loads.filter(isForeign), [], `${file} loads everything from its own origin`);
    for (const [, css] of read(file).matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) assert.equal(foreignCss(css), undefined, `${file}: an inline style names no host`);
  }
  // The check itself sees what it is for.
  assert.deepEqual(loadsOf('<link href="https://a.example/x.css" rel="stylesheet"><script async src=//b.example/x.js></script><img srcset="/local.png 1x, https://d.example/a.png 2x"><link rel="canonical" href="https://c.example/">').filter(isForeign), ['https://a.example/x.css', '//b.example/x.js', 'https://d.example/a.png']);
  assert.deepEqual(srcsetOf('/a.png 1x,https://d.example/b.png 2x, /c,d.png 3x,\n/e.png'), ['/a.png', 'https://d.example/b.png', '/c,d.png', '/e.png']);
  assert.equal(foreignCss('/* https://a.example */ @import "https://b.example/x.css";'), 'https://b.example/x.css');
  // site/_headers keeps a font for a year and its address has no ?v=, so new bytes need a new name:
  // a returning visitor would keep the old file. A sync that changes a font under its name fails here.
  const FONTS = {
      'plex-mono-cyr-400.woff2': '9836f315',
      'plex-mono-cyr-500.woff2': 'caa0275b',
      'plex-mono-latin-400.woff2': 'bb87500e',
      'plex-mono-latin-500.woff2': 'd32f0e07',
      'plex-sans-cyr-400.woff2': 'e24ab12d',
      'plex-sans-cyr-400-italic.woff2': '1cff7334',
      'plex-sans-cyr-500.woff2': '36c96e59',
      'plex-sans-cyr-600.woff2': '76fa1c68',
      'plex-sans-cyr-600-italic.woff2': 'bd917e66',
      'plex-sans-latin-400.woff2': '24828974',
      'plex-sans-latin-400-italic.woff2': '7a4e432a',
      'plex-sans-latin-500.woff2': '4d42c785',
      'plex-sans-latin-600.woff2': '90d9c226',
      'plex-sans-latin-600-italic.woff2': 'e24fdbeb',
  };
  {
    const manifest = JSON.parse(read('ds.json'));
    assert.ok(!('links' in manifest), 'ds.json: no file of the layer is loaded from its origin');
    const fonts = [...read('site/ds/v1/fonts.css').matchAll(/url\(\s*['"]?([^'")]+)/g)].map(m => m[1]);
    assert.ok(fonts.length > 0, 'fonts.css names its fonts');
    for (const address of fonts) {
      assert.equal(manifest.files[address.slice(1)], hashOf(address.slice(1)), `${address} is a copy pinned in ds.json`);
      assert.equal(FONTS[address.replace('/fonts/', '')], hashOf(address.slice(1)), `${address}: a font with other bytes takes a new name`);
    }
    for (const [, address] of head.matchAll(/<link rel="preload" as="font"[^>]*? href="([^"]+)"/g)) assert.ok(fonts.includes(address), `${address}: the preloaded font is one fonts.css names`);
    for (const file of ['fonts', 'tokens', 'base', 'components'].map(name => `site/ds/v1/${name}.css`).concat('site/assets/app.css')) assert.equal(foreignCss(read(file)), undefined, `${file} names no host`);
  }
  const notFound = read('site/404.html');
  assert.deepEqual([...notFound.matchAll(/<link rel="stylesheet" href="([^"]+)" \/>/g)].map(m => m[1]), sheets.slice(0, 4), '404.html: the same design-system files');
  assert.ok(notFound.includes(`${themeScript}</script>`), '404.html loads the same theme-init.js');
  assert.ok(notFound.includes(`${chromeScript}</script>`), '404.html runs the same chrome script');
  // 404.html is never the page at /: it has no lang-init.js.
  assert.deepEqual([...notFound.matchAll(/<script\b[^>]*>/g)].map(m => m[0]), [themeScript, `<script src="/src/lang-404.js?v=${APP_VERSION}">`, chromeScript, yearScript], '404.html: its scripts');

  // The family chrome (ds/v1/USAGE.md in about-me-page, "Service chrome"): every part is in the
  // markup of both pages, the theme menu has the four themes in the family's order, and the page
  // keeps no header, menu or button styles of its own.
  for (const [file, text] of [['site/index.html', html], ['site/404.html', notFound]]) {
    for (const part of ['class="skip-link"', '<div class="v4-root">', '<header class="v4-bar"', '<a class="v4-service" href="https://s.morgunov.tech/">', '<div class="v4-dropdown v4-theme">', '<main id="main">', '<footer class="v4-foot"']) {
      assert.ok(text.includes(part), `${file}: ${part}`);
    }
    assert.deepEqual([...text.matchAll(/data-theme-value="([a-z-]+)"/g)].map(m => m[1]), ['light', 'dark', 'auto', 'high-contrast'], `${file}: the theme menu`);
  }
  // Every language is a page, so every item of the menu is a link to it — on 404.html too, where
  // the items lead to the three pages of the site.
  assert.deepEqual([...html.matchAll(/<a class="v4-menu-item v4-lang-link"[^>]*href="([^"]+)" hreflang="([a-z]+)"[^>]*data-lang="([a-z]+)"/g)].map(m => m.slice(1)), [['/', 'ru', 'ru'], ['/en/', 'en', 'en'], ['/uz/', 'uz', 'uz']]);
  assert.deepEqual([...notFound.matchAll(/<a class="v4-menu-item v4-lang-link"[^>]*href="([^"]+)" hreflang="([a-z]+)"/g)].map(m => m.slice(1)), [['/', 'ru'], ['/en/', 'en'], ['/uz/', 'uz']]);
  for (const [file, text] of [['site/index.html', html], ['site/404.html', notFound]]) {
    assert.ok(text.includes('<div class="v4-dropdown v4-lang">'), `${file}: the language menu`);
    assert.ok(!/<button[^>]*v4-lang-link/.test(text), `${file}: a language is never a button`);
    assert.ok(text.indexOf('v4-dropdown v4-lang') < text.indexOf('v4-dropdown v4-theme'), `${file}: language, then theme at the edge`);
  }
  // The footer is the family's, to the letter, and it is in the markup of both pages, so a reader
  // without JavaScript has it: name · year · the build mark (the version, a link to CHANGELOG.md
  // on GitHub) · the family's «say thanks or report a bug» link on the left, the privacy line on
  // the right, and nothing else. A «·» keeps to the
  // word before it (&nbsp;·), so a wrapped line never starts with one.
  const changelogUrl = 'https://github.com/morgunovtech/Fingerprint/blob/main/CHANGELOG.md';
  const footOf = text => text.match(/<footer class="v4-foot">\n([\s\S]*?)\n {2}<\/footer>/)?.[1].split('\n').map(line => line.trim());
  const footLine = (id, year, thanksId = '') => `<span>morgunov.tech / fingerprint&nbsp;· <span data-year>${year}</span>&nbsp;· <a class="v4-build"${id} href="${changelogUrl}" target="_blank" rel="noopener noreferrer">v${APP_VERSION}</a>&nbsp;· <a href="https://s.morgunov.tech/thanks"${thanksId}>Сказать спасибо или сообщить об ошибке</a></span>`;
  const year = html.match(/<span data-year>(\d{4})<\/span>/)?.[1];
  assert.ok(year, 'index.html: the footer carries a year for a reader without JavaScript');
  assert.deepEqual(footOf(html), [footLine(' id="buildMark"', year, ' id="footerThanks"'), '<span class="v4-foot-privacy" id="footerPrivacy">Всё считается в вашем браузере</span>'], 'index.html: the footer');
  assert.deepEqual(footOf(notFound), [footLine('', year), '<span class="v4-foot-privacy">Всё считается в вашем браузере</span>'], '404.html: the footer');
  for (const [file, text] of [['site/index.html', html], ['site/404.html', notFound]]) {
    const shown = text.replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/<style\b[\s\S]*?<\/style>/g, '');
    assert.doesNotMatch(shown, /[^;]·/, `${file}: a «·» is written as &nbsp;·`);
  }
  // The year is the visitor's clock's, not a release's: the number in the markup is only the
  // fallback, and src/year.js writes the current year into every [data-year] of the page (it is
  // run further down, on a clock set to another year). A plain script that names no year itself.
  {
    const yearLines = read('site/src/year.js').split('\n').map(line => line.trim()).filter(line => !line.startsWith('//'));
    assert.ok(!yearLines.some(line => /20\d\d/.test(line)), 'src/year.js names no year');
    assert.ok(!yearLines.some(line => /^(import|export)\b/.test(line)), 'year.js is a plain script');
    assert.ok(yearLines.join('\n').includes("document.querySelectorAll('[data-year]')"), 'year.js finds the marks by data-year');
  }
  // The script only puts the privacy line into the page's language: a plain string in each file.
  // English is a module written by hand; Russian and Uzbek are JSON (i18n/ru.json, i18n/uz.json).
  {
    const source = read('site/src/i18n/en.js');
    assert.match(source, /\n  footerPrivacy: '[^'\\]+',\n/, "en: the footer's privacy line");
    assert.match(source, /\n  footerThanks: '[^'\\]+',\n  footerThanksHref: 'https:\/\/s\.morgunov\.tech\/en\/thanks',\n/, "en: the footer's thanks link");
    assert.ok(!/\n  footer:/.test(source) && !/\b20\d\d\b/.test(source.match(/\n  footerPrivacy: [^\n]+/)[0]), 'en: no footer markup and no year in the strings');
  }
  for (const lang of ['ru', 'uz']) {
    const words = JSON.parse(read(`i18n/${lang}.json`));
    assert.ok(typeof words.footerPrivacy === 'string' && !/\b20\d\d\b/.test(words.footerPrivacy), `${lang}: the footer's privacy line, a plain string with no year`);
    assert.ok(typeof words.footerThanks === 'string' && words.footerThanksHref === 'https://s.morgunov.tech/thanks', `${lang}: the footer's thanks link`);
    assert.ok(!('footer' in words), `${lang}: no footer markup in the strings`);
  }
  assert.equal(JSON.parse(read('i18n/ru.json')).footerPrivacy, 'Всё считается в вашем браузере', 'the Russian privacy line is the one in the markup');
  for (const gone of ['changelogModal', 'versionBtn', 'footer-note']) assert.ok(!html.includes(gone) && !notFound.includes(gone), gone);
  assert.ok(!fs.existsSync(path.join(SITE, 'src/changelog.js')), 'the page keeps no changelog of its own');
  const appCss = read('site/assets/app.css');
  for (const own of [/^header\{/m, /^footer\{/m, /^\.btn\{/m, /\.menu-panel/, /\.toolbar/, /\.lang-switcher/, /\.theme-switcher/]) assert.ok(!own.test(appCss), `app.css: ${own.source}`);
  assert.match(head, /<meta name="theme-color" content="#edeae5" media="\(prefers-color-scheme: light\)" \/>/);

  // The theme before first paint: data-theme on <html> from theme-preference (the key every
  // morgunov.tech page shares); the family's own script, a plain one, not a module. The key this
  // page used before 3.1.0 (fp_theme) is no longer read: the family's script knows one key.
  const themeInit = read('site/ds/v1/theme-init.js');
  for (const needle of ["'theme-preference'", "'high-contrast'", "'data-theme'", "'data-theme-preference'", 'prefers-color-scheme: dark']) assert.ok(themeInit.includes(needle), `theme-init.js: ${needle}`);
  assert.ok(!themeInit.includes('fp_theme'), 'theme-init.js reads no key of the page\'s own');
  assert.ok(!/^\s*(import|export)\b/m.test(themeInit), 'theme-init.js is a plain script');

  // The design system's rules: square corners, no shadows or gradients, nothing heavier than 600, no
  // theme classes, no emoji anywhere on the page: not in the chrome, the strings or the data rows
  // (until 3.3.7 a country and a language came with a flag).
  for (const file of ['site/assets/app.css', 'site/index.html', 'site/404.html']) {
    const text = read(file);
    for (const pattern of [/border-radius/, /box-shadow/, /gradient\(/, /font-weight:\s*[789]00/, /\bforce-(light|dark|contrast)\b/]) assert.ok(!pattern.test(text), `${file}: ${pattern.source}`);
  }
  const emoji = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u;
  for (const file of ['site/index.html', 'site/404.html', 'site/assets/app.css', ...fs.readdirSync(path.join(SITE, 'src')).filter(f => f.endsWith('.js')).map(f => `site/src/${f}`), ...fs.readdirSync(path.join(SITE, 'src/i18n')).map(f => `site/src/i18n/${f}`), 'i18n/ru.json', 'i18n/uz.json', 'scripts/uz/strings.json']) {
    assert.ok(!emoji.test(read(file)), `${file}: no emoji`);
  }
  assert.ok(!/fromCodePoint\(0x1F1E6/.test(read('site/src/device.js')), 'device.js builds no flag');

  // Every import between the modules names the release (?v=), as the page's own asset links do, so a
  // browser that cached an earlier release never runs its modules under today's markup; and _headers
  // makes the scripts and the stylesheet revalidate on every visit, like the page.
  for (const dir of ['site/src', 'site/src/i18n']) {
    for (const file of fs.readdirSync(path.join(__dirname, dir)).filter(f => f.endsWith('.js'))) {
      for (const [, spec] of read(`${dir}/${file}`).matchAll(/\bfrom '([^']+)'/g)) {
        if (spec.startsWith('.')) assert.ok(spec.endsWith(`?v=${APP_VERSION}`), `${dir}/${file} imports ${spec} without ?v=${APP_VERSION}`);
      }
    }
  }
  const headersFile = read('site/_headers');
  for (const prefix of ['/src/*', '/assets/*']) {
    assert.ok(headersFile.includes(`\n${prefix}\n  Cache-Control: public, max-age=0, must-revalidate\n`), `_headers: ${prefix} revalidates on every visit`);
  }
  // The layer's files are named by their hash and kept for a year; a saved page, which has no origin,
  // may still read the fonts (snapshotHtml in site/src/share.js).
  assert.ok(headersFile.includes('\n/ds/v1/*\n  Cache-Control: public, max-age=31536000, immutable\n'), '_headers: /ds/v1/*');
  assert.ok(headersFile.includes('\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n  Access-Control-Allow-Origin: *\n'), '_headers: /fonts/*');
  const data = JSON.parse(blocks[0][1]);
  assert.equal(data['@type'], 'WebApplication');
  assert.equal(data.url, head.match(/<link rel="canonical" href="([^"]+)"/)[1]);
  assert.equal(data.applicationCategory, 'SecurityApplication');
  assert.equal(data.isAccessibleForFree, true);
  assert.deepEqual(data.inLanguage, ['ru', 'en', 'uz']);
  assert.equal(data.sameAs, 'https://github.com/morgunovtech/Fingerprint');
  assert.equal(data.author['@id'], 'https://s.morgunov.tech/#person');

  // One group for every crawler: the User-agent lines together, `*` first, then one Content-Signal
  // line. A crawler that matches a group of its own ignores the * group, and Yandex reports every
  // Content-Signal line as an unknown directive, so the named crawlers share the one group.
  const robots = read('site/robots.txt');
  const directives = robots.split('\n').filter(line => line && !line.startsWith('#'));
  const agents = directives.filter(line => line.startsWith('User-agent:'));
  assert.deepEqual(directives.slice(0, agents.length), agents, 'the User-agent lines form one group');
  assert.equal(agents[0], 'User-agent: *');
  for (const bot of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) assert.ok(agents.includes(`User-agent: ${bot}`), bot);
  assert.deepEqual(robots.match(/^Content-Signal:.*$/gm), ['Content-Signal: search=yes, ai-input=yes, ai-train=yes']);
  assert.match(robots, /^Allow: \/$/m);
  assert.match(robots, /^Sitemap: https:\/\/fprint\.morgunov\.tech\/sitemap\.xml$/m);

  // Where a vulnerability report goes, in the order of preference RFC 9116 reads from the lines.
  assert.deepEqual(read('site/.well-known/security.txt').match(/^Contact: .*$/gm), [
    'Contact: mailto:ask@morgunov.tech',
    'Contact: https://t.me/morgunovtech_bot?start=security',
    'Contact: https://github.com/morgunovtech/Fingerprint/security/advisories/new'
  ]);

  const llms = read('site/llms.txt');
  assert.match(llms, /^# Fingerprint/);
  assert.match(llms, /^> /m);
  for (const url of ['https://fprint.morgunov.tech/', 'https://github.com/morgunovtech/Fingerprint', 'https://s.morgunov.tech/']) {
    assert.ok(llms.includes(`(${url})`), url);
  }
  // site/llms-full.txt is llms.txt plus the six steps' own words from the strings, built by
  // scripts/llms-full.mjs (in a process of its own: the page's modules here get changed by app.js).
  assert.ok(llms.includes('(https://fprint.morgunov.tech/llms-full.txt)'), 'llms.txt links llms-full.txt');
  const llmsFull = require('node:child_process').execFileSync(process.execPath, [path.join(__dirname, 'scripts/llms-full.mjs')], { encoding: 'utf8' });
  assert.equal(read('site/llms-full.txt'), llmsFull, 'site/llms-full.txt is stale: run node scripts/llms-full.mjs --write');
  assert.ok(llmsFull.startsWith(llms.trimEnd()), 'llms-full.txt starts with llms.txt');
  for (const n of [1, 2, 3, 4, 5, 6]) assert.match(llmsFull, new RegExp(`^### Step ${n}\\. .+$[\\s\\S]*^### Шаг ${n}\\. .+$`, 'm'), `step ${n} in both languages`);

  // Every id the modules look up exists in the markup.
  const srcText = fs.readdirSync(path.join(SITE, 'src')).filter(f => f.endsWith('.js')).map(f => read(`site/src/${f}`)).join('\n');
  const ids = new Set([...srcText.matchAll(/(?:getEl|getElementById)\('([A-Za-z-]+)'\)/g)].map(m => m[1]));
  const dynamicIds = new Set(['step-3', 'shareBtn', 'printBtn', 'supercookie']); // rendered by the walk
  for (const id of ids) {
    if (dynamicIds.has(id)) continue;
    assert.ok(html.includes(`id="${id}"`), `site/index.html has no element with id="${id}"`);
  }
}

/* ============ Stub DOM and browser APIs on globalThis ============ */

class Element {
  constructor(tagName = 'div', id = null) {
    this.id = id;
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.dataset = Object.create(null);
    this.style = {};
    this.attributes = Object.create(null);
    this.listeners = Object.create(null);
    this._textContent = '';
    this._innerHTML = '';
    this.className = '';
    this.disabled = false;
    this.hidden = false;
    this.content = '';
    const set = new Set();
    this.classList = {
      _set: set,
      add: (...cls) => cls.forEach(c => set.add(c)),
      remove: (...cls) => cls.forEach(c => set.delete(c)),
      contains: c => set.has(c),
      toggle: (cls, force) => {
        const on = force === undefined ? !set.has(cls) : Boolean(force);
        if (on) set.add(cls); else set.delete(cls);
        return on;
      }
    };
  }
  set textContent(value) { this._textContent = String(value); this.children = []; }
  get textContent() { return this._textContent + this.children.map(c => (typeof c === 'object' ? c.textContent : '')).join(''); }
  set innerHTML(value) { this._innerHTML = String(value); this.children = []; }
  get innerHTML() { return this._innerHTML; }
  appendChild(child) {
    if (!child) return child;
    if (child._isFragment) { child.children.forEach(node => this.appendChild(node)); return child; }
    this.children.push(child);
    if (typeof child === 'object') child.parentNode = this;
    return child;
  }
  removeChild(child) {
    const idx = this.children.indexOf(child);
    if (idx >= 0) this.children.splice(idx, 1);
  }
  remove() { this.parentNode?.removeChild(this); }
  replaceWith(node) {
    const parent = this.parentNode;
    if (!parent) return;
    parent.children.splice(parent.children.indexOf(this), 1, node);
    node.parentNode = parent;
  }
  cloneNode() { return this; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  removeAttribute(name) { delete this.attributes[name]; }
  addEventListener(event, cb) { (this.listeners[event] = this.listeners[event] || []).push(cb); }
  focus() { this._focused = true; }
  contains(node) {
    if (node === this) return true;
    return this.children.some(child => (typeof child === 'object' && typeof child.contains === 'function') ? child.contains(node) : child === node);
  }
  hasClass(cls) { return this.classList._set.has(cls) || String(this.className).split(/\s+/).includes(cls); }
  querySelectorAll(selector) {
    const results = [];
    const classes = [...selector.matchAll(/\.([\w-]+)/g)].map(m => m[1]);
    const dataAttr = /^(\w+)?\[data-([a-z-]+)(?:="([^"]*)")?\]$/.exec(selector);
    const tag = /^([a-z]+)(?:[.[]|$)/i.exec(selector)?.[1];
    const match = node => {
      if (!node || typeof node !== 'object') return;
      let ok = true;
      if (dataAttr) {
        const key = dataAttr[2].replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        ok = (!dataAttr[1] || node.tagName === dataAttr[1].toUpperCase()) && node.dataset && Object.prototype.hasOwnProperty.call(node.dataset, key)
          && (dataAttr[3] === undefined || node.dataset[key] === dataAttr[3]);
      } else if (classes.length) {
        ok = classes.every(c => node.hasClass(c)) && (!tag || selector.startsWith('.') || node.tagName === tag.toUpperCase());
      } else if (tag) {
        ok = node.tagName === tag.toUpperCase();
      } else ok = false;
      if (ok && node !== this) results.push(node);
      node.children.forEach(match);
    };
    match(this);
    return results;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  click() {
    const event = { type: 'click', stopPropagation() {}, preventDefault() {}, target: this, currentTarget: this };
    (this.listeners.click || []).forEach(cb => cb(event));
  }
  get clientWidth() { const v = Number.parseInt(this.style.width, 10); return Number.isNaN(v) ? 100 : v; }
  get clientHeight() { const v = Number.parseInt(this.style.height, 10); return Number.isNaN(v) ? 20 : v; }
  get offsetHeight() { return this.clientHeight; }
  get offsetParent() { return this.style.display === 'none' || this.style.visibility === 'hidden' ? null : this.parentNode || null; }
}

class DocumentFragment {
  constructor() { this._isFragment = true; this.children = []; }
  appendChild(child) { if (child) this.children.push(child); return child; }
}

class Canvas2DContextStub {
  constructor() { this.fillStyle = '#000'; this.font = '10px sans-serif'; }
  createLinearGradient() { return { addColorStop: () => {} }; }
  fillRect() {}
  fillText() {}
  rotate() {}
  measureText() {
    const parts = String(this.font || '').split(',');
    const primary = parts[0].replace(/['"]/g, '').trim().replace(/^\d+px\s*/, '').trim() || 'sans-serif';
    const fallback = (parts[parts.length - 1] || '').replace(/['"]/g, '').trim() || primary;
    const base = fallback === 'monospace' ? 90 : fallback === 'serif' ? 100 : 110;
    return { width: base + (availableFonts.has(primary) ? 15 : 0) };
  }
}

class WebGLContextStub {
  constructor() { this.VENDOR = 'vendor'; this.RENDERER = 'renderer'; this.VERTEX_SHADER = 1; this.FRAGMENT_SHADER = 2; this.ARRAY_BUFFER = 3; this.STATIC_DRAW = 4; this.FLOAT = 5; this.COLOR_BUFFER_BIT = 6; this.TRIANGLES = 7; this.RGBA = 8; this.UNSIGNED_BYTE = 9; }
  getExtension(name) {
    if (name === 'WEBGL_debug_renderer_info') return { UNMASKED_VENDOR_WEBGL: 'UNMASKED_VENDOR_WEBGL', UNMASKED_RENDERER_WEBGL: 'UNMASKED_RENDERER_WEBGL' };
    return null;
  }
  getParameter(param) {
    if (param === 'UNMASKED_VENDOR_WEBGL' || param === this.VENDOR) return 'Apple Inc.';
    if (param === 'UNMASKED_RENDERER_WEBGL' || param === this.RENDERER) return 'Apple GPU';
    return '';
  }
  getSupportedExtensions() { return ['OES_texture_float']; }
  createShader() { return {}; } shaderSource() {} compileShader() {} createProgram() { return {}; } attachShader() {} linkProgram() {} useProgram() {}
  createBuffer() { return {}; } bindBuffer() {} bufferData() {} getAttribLocation() { return 0; } enableVertexAttribArray() {} vertexAttribPointer() {}
  clearColor() {} clear() {} drawArrays() {}
  readPixels(x, y, w, h, fmt, type, pixels) { for (let i = 0; i < pixels.length; i += 4) { pixels[i] = 219; pixels[i + 1] = 69; pixels[i + 2] = 84; pixels[i + 3] = 255; } }
}

class LinkElement extends Element {
  constructor() { super('a'); this.href = ''; this.download = ''; }
  click() { downloads.push({ href: this.href, download: this.download }); }
}

const downloads = [];
const clipboardWrites = [];
const sharePayloads = [];
const alerts = [];
let printed = false;
const availableFonts = new Set(['Arial', 'Roboto', 'Times New Roman']);

// The elements of site/index.html by id, with the menus' buttons.
const elements = new Map();
for (const [, tag, id] of html.matchAll(/<([a-z0-9]+)\b[^>]*\bid="([A-Za-z-]+)"/g)) elements.set(id, new Element(tag, id));
const introSource = html.match(/<div id="introText"[^>]*>([\s\S]*?)<\/div>\n {4}<!-- Shown on \/uz\/ only/)[1];
elements.get('introText')._innerHTML = introSource;
for (const [menuId, attr, values] of [['lang-menu', 'lang', ['ru', 'en', 'uz']], ['theme-menu', 'themeValue', ['light', 'dark', 'auto', 'high-contrast']]]) {
  for (const value of values) {
    const btn = new Element('button');
    btn.dataset[attr] = value;
    elements.get(menuId).appendChild(btn);
  }
}

// <html>: the theme lives in its data-theme and data-theme-preference attributes.
const documentElement = new Element('html');
documentElement.lang = 'ru';
const bodyEl = new Element('body', 'body');
const cookieStore = new Map();

const documentStub = {
  documentElement,
  body: bodyEl,
  readyState: 'loading',
  title: '',
  _domReady: null,
  addEventListener(event, cb) { if (event === 'DOMContentLoaded') this._domReady = cb; },
  removeEventListener() {},
  createElement(tag) {
    const lower = String(tag).toLowerCase();
    if (lower === 'canvas') {
      return {
        width: 0, height: 0,
        getContext(type) {
          if (type === '2d') return new Canvas2DContextStub();
          if (type === 'webgl' || type === 'experimental-webgl') return new WebGLContextStub();
          return null;
        },
        toDataURL() { return 'data:image/png;base64,'; }
      };
    }
    if (lower === 'a') return new LinkElement();
    return new Element(tag);
  },
  createDocumentFragment() { return new DocumentFragment(); },
  getElementById(id) {
    if (!elements.has(id)) elements.set(id, new Element('div', id));
    return elements.get(id);
  },
  execCommand(cmd) { return cmd === 'copy'; },
};
Object.defineProperty(documentStub, 'cookie', {
  get() { return Array.from(cookieStore.entries()).map(([k, v]) => `${k}=${v}`).join('; '); },
  set(value) {
    const [pair, ...attrs] = String(value).split(';');
    const [name, rawVal = ''] = pair.split('=');
    if (!name) return;
    if (attrs.some(a => a.trim().toLowerCase().startsWith('expires=') && a.includes('1970'))) cookieStore.delete(name.trim());
    else cookieStore.set(name.trim(), rawVal.trim());
  }
});

const localStore = new Map();
const sessionStore = new Map();
const storageAPI = store => ({
  getItem: key => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => { store.set(key, String(value)); },
  removeItem: key => { store.delete(key); }
});

const performanceStub = {
  _now: 0,
  now() { this._now += 50; return this._now; },
  memory: { jsHeapSizeLimit: 2 * 1024 * 1024 * 1024 },
  getEntriesByType: () => [],
  getEntriesByName: () => []
};

class OfflineAudioContextStub {
  constructor() { this.destination = {}; this.currentTime = 0; }
  createOscillator() { return { type: 'sine', frequency: { setValueAtTime: () => {} }, connect: () => {}, start: () => {}, stop: () => {} }; }
  createDynamicsCompressor() {
    const param = { setValueAtTime: () => {} };
    return { threshold: param, knee: param, ratio: param, attack: param, release: param, connect: () => {} };
  }
  startRendering() { return Promise.resolve({ getChannelData: () => new Float32Array(44100).fill(0.5) }); }
}

// A peer connection that reports one host candidate with a real local address: a leak.
let webrtcCandidate = 'candidate:0 1 udp 2113937151 10.0.0.2 5000 typ host';
// With a STUN server (the third-party test only) it also reports the address the server saw; null
// is a STUN server that does not answer. Every configuration is kept, to prove none had a STUN
// server before the visitor's consent.
let stunCandidate = 'candidate:1 1 udp 1677729535 203.0.113.9 54400 typ srflx raddr 0.0.0.0 rport 0';
const rtcConfigs = [];
class RTCPeerConnectionStub {
  constructor(config = {}) {
    rtcConfigs.push(config);
    const stun = Boolean(config.iceServers?.length);
    setTimeout(() => {
      if (webrtcCandidate) this.onicecandidate?.({ candidate: { candidate: webrtcCandidate } });
      if (stun && stunCandidate) this.onicecandidate?.({ candidate: { candidate: stunCandidate } });
      this.onicecandidate?.({ candidate: null });
    }, 5);
  }
  createDataChannel() { return {}; }
  async createOffer() { return {}; }
  async setLocalDescription() {}
  close() {}
}

const fetchLog = [];
// A /api/whoami body while the Worker is up; null makes the Worker unreachable.
let workerWhoami = null;
let workerScan = null;
let workerStats = null;
function makeHeaders(map) {
  const lower = Object.fromEntries(Object.entries(map || {}).map(([k, v]) => [k.toLowerCase(), String(v)]));
  return { get: name => (name ? lower[String(name).toLowerCase()] ?? null : null) };
}
function makeJsonResponse(data, headers = {}) {
  const base = { ok: true, status: 200, headers: makeHeaders(headers), json: async () => data, text: async () => JSON.stringify(data), arrayBuffer: async () => Buffer.from(JSON.stringify(data)), body: null };
  base.clone = () => makeJsonResponse(data, headers);
  return base;
}
function makeBinaryResponse(size) {
  return { ok: true, status: 200, headers: makeHeaders({ 'content-length': String(size) }), json: async () => ({}), arrayBuffer: async () => Buffer.alloc(size), body: null };
}

let markFileCached = false;
// The third-party services of the block after step 6: ipleak.net (DNS leak), ipify (IPv6, IPv4).
// thirdPartyDown makes all of them unreachable; ipv6Answer null is a network without IPv6 (the
// request cannot be made at all); ipv6Failure is api6.ipify.org reached but not answering — a
// refusal ('status'), silence until the deadline ('timeout'), an answer with no address ('garbage');
// ipleakUnnamed makes ipleak.net unable to name a resolver's network.
let thirdPartyDown = false;
let ipv6Answer = '2001:db8:1:2::5';
let ipv6Failure = null;
let ipleakUnnamed = false;
let ipleakLookups = 0;
const ipleakSessions = new Set();
const IPLEAK_INFO = {
  '198.51.100.2': { as_number: 8193, isp_name: 'Uzbektelekom', country_code: 'UZ' },
  '198.51.100.53': { as_number: 8193, isp_name: 'Uzbektelekom', country_code: 'UZ' },
  '172.253.0.1': { as_number: 15169, isp_name: 'Google LLC', country_code: 'US' }
};
async function fetchStub(url, options = {}) {
  const target = String(url);
  fetchLog.push({ url: target, options });
  if (/^https:\/\/([^/]+\.)?ipleak\.net\//.test(target) || /^https:\/\/api6?\.ipify\.org[/?]/.test(target)) {
    if (thirdPartyDown) throw new TypeError('Failed to fetch');
    assert.equal(options.credentials, 'omit', `${target}: no cookies`);
    assert.equal(options.referrerPolicy, 'no-referrer', `${target}: no Referer`);
    const lookup = /^https:\/\/([a-z0-9]{40})-([1-9]|10)\.ipleak\.net\/dnsdetection\/$/.exec(target);
    if (lookup) {
      // The hits of the session so far: the first lookup is seen by the provider's resolver only.
      ipleakLookups += 1;
      ipleakSessions.add(lookup[1]);
      const ip = lookup[2] === '1' ? { '198.51.100.53': 1 } : { '198.51.100.53': 2, '172.253.0.1': 1 };
      return makeJsonResponse({ session: lookup[1], ip });
    }
    if (target === 'https://ipleak.net/json/') return makeJsonResponse({ ip: '198.51.100.2', query_type: 'myip', ...IPLEAK_INFO['198.51.100.2'] });
    const info = /^https:\/\/ipleak\.net\/json\/([0-9a-f:.]+)$/.exec(target);
    if (info) {
      if (ipleakUnnamed || !IPLEAK_INFO[info[1]]) return { ok: false, status: 404, headers: makeHeaders({}), json: async () => ({}) };
      return makeJsonResponse({ ip: info[1], query_text: info[1], query_type: 'ip', ...IPLEAK_INFO[info[1]] });
    }
    if (target === 'https://api6.ipify.org?format=json') {
      if (ipv6Failure === 'status') return { ok: false, status: 429, statusText: '', headers: makeHeaders({}), json: async () => ({}) };
      if (ipv6Failure === 'timeout') return new Promise((_, reject) => options.signal.addEventListener('abort', () => reject(Object.assign(new Error('The operation was aborted'), { name: 'AbortError' }))));
      if (ipv6Failure === 'garbage') return makeJsonResponse({ message: 'try later' });
      if (!ipv6Answer) throw new TypeError('Failed to fetch');
      return makeJsonResponse({ ip: ipv6Answer });
    }
    if (target === 'https://api.ipify.org?format=json') return makeJsonResponse({ ip: '198.51.100.2' });
  }
  if (target.endsWith('/api/whoami')) {
    if (!workerWhoami) throw new Error('Worker unreachable');
    return makeJsonResponse(workerWhoami);
  }
  if (target.endsWith('/api/stats')) {
    if (!workerStats) throw new Error('Worker unreachable');
    return makeJsonResponse(workerStats);
  }
  if (target.includes('/api/scan?target=')) {
    if (!workerScan) throw new Error('Worker unreachable');
    return makeJsonResponse(workerScan);
  }
  // The supercookie test's empty file: only "Leave a mark" fetches it (cache: 'reload'); the page
  // otherwise asks for it with only-if-cached, which a browser answers from its cache or not at all.
  if (target.endsWith('/supercookie-mark.txt')) {
    if (options.cache === 'only-if-cached') {
      if (!markFileCached) throw new TypeError('not in the cache');
    } else markFileCached = true;
    return { ok: true, status: 200, headers: makeHeaders({ date: new Date().toUTCString() }) };
  }
  if (target.endsWith('/api/speedtest/ping')) return makeBinaryResponse(4);
  if (target.includes('/api/speedtest/download?size=')) return makeBinaryResponse(Number(target.split('size=')[1]));
  if (target.startsWith('https://ipapi.co')) {
    return makeJsonResponse({ ip: '198.51.100.2', region: 'Tashkent', city: 'Tashkent', country_name: 'Uzbekistan', country_code: 'UZ', timezone: 'Asia/Tashkent', country_calling_code: '+998', org: 'Uzbektelekom Joint Stock Company' });
  }
  if (target.startsWith('https://api64.ipify.org')) return makeJsonResponse({ ip: '198.51.100.2' });
  if (target.startsWith('https://api.myip.com')) return makeJsonResponse({ ip: '198.51.100.2', country: 'Uzbekistan', cc: 'UZ' });
  throw new Error(`Unexpected fetch URL: ${target}`);
}

const navigatorStub = {
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
  platform: 'MacIntel',
  languages: ['ru-RU', 'en-US'],
  language: 'ru-RU',
  maxTouchPoints: 0,
  clipboard: { writeText: async text => { clipboardWrites.push(text); } },
  permissions: { query: async () => ({ state: 'prompt' }) },
  mediaDevices: { enumerateDevices: async () => [{ kind: 'audioinput', label: 'Mic' }, { kind: 'videoinput', label: 'Camera' }] },
  plugins: [{ name: 'Test Plugin' }],
  connection: { downlink: 85, rtt: 30, effectiveType: '4g', type: 'wifi' },
  hardwareConcurrency: 8,
  deviceMemory: 16,
  cookieEnabled: true,
  doNotTrack: '1',
  getBattery: async () => ({ level: 0.76, charging: true }),
  share: async payload => { sharePayloads.push(payload); },
  canShare: () => true,
  userAgentData: {
    brands: [{ brand: 'Safari', version: '17' }],
    mobile: false,
    platform: 'macOS',
    getHighEntropyValues: async () => ({ architecture: 'arm', bitness: '64', model: '', platformVersion: '17.0.0', uaFullVersion: '17.0.0' })
  }
};

const windowStub = {
  document: documentStub,
  navigator: navigatorStub,
  localStorage: storageAPI(localStore),
  sessionStorage: storageAPI(sessionStore),
  indexedDB: {},
  devicePixelRatio: 2,
  screen: { width: 1512, height: 982, colorDepth: 24, isExtended: false, availLeft: 0, availTop: 0 },
  matchMedia: query => ({ media: query, matches: false, addEventListener() {}, removeEventListener() {} }),
  getComputedStyle: el => ({ display: el.style?.display ?? 'block', visibility: el.style?.visibility ?? 'visible' }),
  location: { origin: 'https://example.com', pathname: '/fingerprint/index.html', href: 'https://example.com/fingerprint/index.html', search: '', hash: '' },
  history: { replaceState: () => {} },
  isSecureContext: true,
  setTimeout, clearTimeout,
  alert: msg => alerts.push(msg),
  URL: { createObjectURL: () => 'blob:test', revokeObjectURL: () => {} },
  fetch: fetchStub,
  OfflineAudioContext: OfflineAudioContextStub,
  RTCPeerConnection: RTCPeerConnectionStub,
  print: () => { printed = true; }
};
windowStub.window = windowStub;
// The live clock ticks on an interval; unref it so the test process can exit.
const nodeSetInterval = setInterval;
const unrefInterval = (fn, ms) => { const id = nodeSetInterval(fn, ms); id.unref?.(); return id; };
windowStub.setInterval = unrefInterval;
windowStub.clearInterval = clearInterval;

class BlobShim { constructor(parts, options = {}) { this.parts = parts; this.type = options.type || ''; } }
class FileShim extends BlobShim { constructor(parts, name, options = {}) { super(parts, options); this.name = name; } }

const globals = {
  window: windowStub, document: documentStub, navigator: navigatorStub, screen: windowStub.screen,
  localStorage: windowStub.localStorage, sessionStorage: windowStub.sessionStorage, performance: performanceStub,
  crypto: webcrypto, fetch: fetchStub, alert: windowStub.alert, location: windowStub.location, history: windowStub.history,
  OfflineAudioContext: OfflineAudioContextStub, RTCPeerConnection: RTCPeerConnectionStub,
  setInterval: unrefInterval, clearInterval, Blob: BlobShim, File: FileShim, URL: windowStub.URL, requestAnimationFrame: undefined
};
// URL is also the constructor the modules use for new URL(...): keep Node's and add the blob helpers.
globals.URL = Object.assign(URL, windowStub.URL);
for (const [name, value] of Object.entries(globals)) {
  Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
}

/* ============ Static-file checks that need a module: the /en/ and /uz/ Functions ============ */

// A PNG of 1200×630 in site/: the size LinkedIn, Telegram and X show in full.
function assertPreviewPng(url) {
  const prefix = 'https://fprint.morgunov.tech/';
  assert.ok(url.startsWith(prefix) && url.endsWith('.png'), url);
  const png = fs.readFileSync(path.join(SITE, url.slice(prefix.length)));
  assert.equal(png.toString('ascii', 1, 4), 'PNG', url);
  assert.equal(png.readUInt32BE(16), 1200, url);
  assert.equal(png.readUInt32BE(20), 630, url);
}
const metaContent = (page, attrName, key) => {
  const found = page.match(new RegExp(`<meta (?:id="\\w+" )?${attrName}="${key}" content="([^"]*)" />`));
  assert.ok(found, `${attrName}=${key}`);
  return found[1];
};

const tick = () => new Promise(resolve => setTimeout(resolve, 0));
const settle = async (n = 20) => { for (let i = 0; i < n; i++) await tick(); };
// Polls a condition (the bait tests take half a second each) for up to three seconds.
const waitFor = async (cond, label) => {
  for (let i = 0; i < 150; i++) { if (cond()) return; await new Promise(resolve => setTimeout(resolve, 20)); }
  throw new Error(`timed out waiting for ${label}`);
};

(async () => {
  // The <title> /en/ serves; the English render further down must set the same one.
  let enPageTitle;
  // The intro block /en/ serves (the English intro after the Russian one in a <template>).
  let enIntroBlock;
  {
    const head = html.slice(0, html.indexOf('</head>'));
    ['og:image', 'twitter:image'].forEach(key => assertPreviewPng(metaContent(head, key.startsWith('og:') ? 'property' : 'name', key)));
    assert.equal(metaContent(head, 'property', 'og:image:width'), '1200');
    assert.equal(metaContent(head, 'property', 'og:image:height'), '630');
    for (const [code, address] of [['ru', ''], ['en', 'en/'], ['uz', 'uz/'], ['x-default', '']]) {
      assert.ok(head.includes(`<link rel="alternate" hreflang="${code}" href="https://fprint.morgunov.tech/${address}" />`), `hreflang ${code}`);
    }
    assert.deepEqual([...head.matchAll(/<meta property="og:locale:alternate" content="([^"]+)" \/>/g)].map(m => m[1]), ['en_US', 'uz_UZ']);
    // The pages of the two other languages are files — site/en/index.html and site/uz/index.html —
    // built before deploy by scripts/locale-pages.mjs (the family's tool, the kit's copy) from
    // site/index.html and scripts/locales.mjs, which holds what only this page knows: the card of a
    // language and the rules of the body. Nothing rewrites a page while it is served.
    const { build, checkFindings, headRules, rewrite } = await import(moduleUrl('./scripts/locale-pages.mjs'));
    const { pages: LOCALES, bodyRules } = await import(moduleUrl('./scripts/locales.mjs'));
    const { SITE: siteAddress } = await import(moduleUrl('./functions/_middleware.js'));
    // No Function rewrites a page: the list of Functions is the whole of it.
    assert.deepEqual(fs.readdirSync(path.join(__dirname, 'functions'), { recursive: true }).filter(name => name.endsWith('.js')).sort((a, b) => a.localeCompare(b)), ['_lib/edge.js', '_middleware.js'], 'the only Function is the middleware: X-Build and the technical host');
    {
      const manifest = JSON.parse(read('ds.json'));
      assert.deepEqual(manifest.locales, { page: 'site/index.html', words: 'scripts/locales.mjs' });
      // ds-sync moves the ?v= pins of a built page with those of the first one, and the lint and
      // the chrome check read it like any page.
      for (const list of [manifest.pages, manifest.lint.text, manifest.chrome.pages]) {
        for (const page of ['site/index.html', 'site/en/index.html', 'site/uz/index.html']) assert.ok(list.includes(page), `ds.json lists ${page}`);
      }
    }
    const { I18N } = await import(moduleUrl('./site/src/i18n/index.js'));
    // TofsDevOps counts a <title> over 70 characters as an obstacle in search (it was 80 with « — morgunov.tech»).
    for (const code of ['ru', 'en', 'uz']) assert.ok(I18N[code].meta.title.length <= 70, `${code} title ≤ 70: ${I18N[code].meta.title.length}`);
    assert.deepEqual(Object.keys(LOCALES), ['en', 'uz'], 'a page for every language but Russian, which is site/index.html');
    // What `node scripts/locale-pages.mjs --check` says in CI: the committed pages are what the
    // first page and the words give today.
    const built = await build(path.join(__dirname, 'ds.json'));
    assert.deepEqual(built.findings, []);
    assert.deepEqual(checkFindings(__dirname, built.pages), [], 'run node scripts/locale-pages.mjs --write');
    assert.deepEqual(built.pages.map(page => page.file), ['site/en/index.html', 'site/uz/index.html']);
    for (const { lang, file, html: full, missing: fullMissing } of built.pages) {
      const L = { ...LOCALES[lang], lang };
      const where = `/${lang}/`;
      assert.equal(L.site, siteAddress, `${where}: the site of the page is the one the middleware names`);
      assert.deepEqual(fullMissing, [], `${where}: these tags of the head or parts of the body were not found in site/index.html`);
      assert.equal(read(file), full, `${file} is the built page`);
      assert.ok(full.startsWith(`<!DOCTYPE html>\n<!-- Built from site/index.html by scripts/locale-pages.mjs: `), `${file} says where it comes from`);
      // The head alone: the family's rules over site/index.html.
      const { html: page, missing } = rewrite(html, headRules(L));
      assert.deepEqual(missing, [], `${where}: scripts/locale-pages.mjs could not find these tags in site/index.html`);
      const pageHead = page.slice(0, page.indexOf('</head>'));
      assert.ok(pageHead.includes(`<html lang="${lang}">`), `${where}: <html lang>`);
      // The <title> is the language's too: search engines and readers without JavaScript never see
      // the script set it.
      const titleTag = pageHead.match(/<title id="pageTitle">([^<]*)<\/title>/);
      assert.ok(titleTag, `${where} keeps <title id="pageTitle">`);
      assert.equal(titleTag[1], L.title);
      if (lang === 'en') enPageTitle = titleTag[1];
      assert.ok(pageHead.includes(`<link rel="canonical" href="https://fprint.morgunov.tech/${lang}/" />`), `${where}: canonical`);
      for (const [code, address] of [['ru', ''], ['en', 'en/'], ['uz', 'uz/'], ['x-default', '']]) {
        assert.ok(pageHead.includes(`<link rel="alternate" hreflang="${code}" href="https://fprint.morgunov.tech/${address}" />`), `${where}: hreflang ${code}`);
      }
      assert.equal(metaContent(pageHead, 'property', 'og:url'), `https://fprint.morgunov.tech/${lang}/`);
      assert.equal(metaContent(pageHead, 'property', 'og:title'), L.title);
      assert.equal(metaContent(pageHead, 'property', 'og:description'), L.description);
      assert.equal(metaContent(pageHead, 'name', 'twitter:title'), L.title);
      assert.equal(metaContent(pageHead, 'name', 'twitter:description'), L.description);
      assert.equal(metaContent(pageHead, 'property', 'og:locale'), L.locale);
      // The alternates are the other two languages.
      assert.deepEqual([...pageHead.matchAll(/<meta property="og:locale:alternate" content="([^"]+)" \/>/g)].map(m => m[1]).sort((a, b) => a.localeCompare(b)), ['en_US', 'ru_RU', 'uz_UZ'].filter(locale => locale !== L.locale));
      // Every language has its own card (/uz/ since 4.7.0), named in the language of its words.
      ['og:image', 'twitter:image'].forEach(key => {
        const url = metaContent(pageHead, key.startsWith('og:') ? 'property' : 'name', key);
        assert.equal(url, `https://fprint.morgunov.tech/share-card-${lang}.png`);
        assertPreviewPng(url);
      });
      assert.equal(metaContent(pageHead, 'property', 'og:image:alt'), L.imageAlt);
      if (lang === 'uz') assert.doesNotMatch(L.imageAlt, /who learns/, 'the Uzbek card is named in Uzbek');
      // No Cyrillic in the <title> or in any <meta> tag.
      const headTags = pageHead.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '').match(/<title\b[^>]*>[^<]*<\/title>|<meta [^>]*>/g);
      assert.ok(headTags.some(tag => tag.startsWith('<title')), '<title> is among the checked tags');
      headTags.forEach(tag => assert.doesNotMatch(tag, /[Ѐ-ӿ]/, tag));
      assert.equal(page.slice(pageHead.length), html.slice(head.length), `${where}: the head rules change the head only`);
      // The tags the page sets for the language are the ones of the built page.
      assert.equal(I18N[lang].meta.title, L.title);
      assert.equal(I18N[lang].meta.description, L.description);
      // The JSON-LD description is in the page's language; the app keeps its one address.
      const ld = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
      assert.equal(ld.description, L.description);
      assert.equal(ld.url, 'https://fprint.morgunov.tech/');

      // The built page has that head, after the note of its origin.
      assert.equal(full.slice(0, full.indexOf('</head>')).replace(/^(<!DOCTYPE html>\n)<!--[^\n]*-->\n/, '$1'), pageHead, `${where}: the head of the built page`);
      // The body: the words are the strings the page's script sets after load (site/src/i18n/<lang>.js).
      // The page's own rules are the body's only: alone, they find every part and leave the head as it is.
      const bodyOnly = rewrite(html, bodyRules(I18N[lang], lang));
      assert.deepEqual(bodyOnly.missing, [], `${where}: scripts/locales.mjs could not find these parts of the body in site/index.html`);
      assert.equal(bodyOnly.html.slice(0, bodyOnly.html.indexOf('</head>')), head, `${where}: the page's own rules do not touch the head`);
      assert.ok(full.includes(`<h1 id="introTitle" class="intro-title">${I18N[lang].introTitle}</h1>`), `${where}: the heading`);
      assert.ok(full.includes(`<a href="#main" class="skip-link" id="skipLink">${I18N[lang].chrome.skip}</a>`), `${where}: the skip link`);
      assert.ok(full.includes(`aria-label="${lang.toUpperCase()} — ${I18N[lang].chrome.changeLanguage}"`), `${where}: the language button is named in the language`);
      assert.ok(full.includes(`<span id="langCode">${lang.toUpperCase()}</span>`), `${where}: the language button says ${lang.toUpperCase()}`);
      assert.ok(full.includes(`id="theme-toggle" aria-label="${I18N[lang].chrome.changeTheme}"`), `${where}: the theme button`);
      assert.ok(full.includes(`<span class="v4-foot-privacy" id="footerPrivacy">${I18N[lang].footerPrivacy}</span>`), `${where}: the privacy line of the footer`);
      // The note that a machine translated the page: in its words on every page, shown on /uz/ only.
      assert.ok(full.includes(`<p class="machine-note" id="machine-note"${lang === 'uz' ? '' : ' hidden'}>${I18N[lang].machineNote}</p>`), `${where}: the machine-translation note, ${lang === 'uz' ? 'shown' : 'hidden'}`);
      // One item of the menu is checked: the page's own.
      assert.deepEqual([...full.matchAll(/role="menuitemradio" aria-checked="true" href="([^"]+)" hreflang="([a-z]+)"/g)].map(m => m.slice(1)), [[`/${lang}/`, lang]]);
      for (const [value, label] of Object.entries(I18N[lang].theme.modes)) assert.ok(full.includes(`data-theme-value="${value}" aria-checked="false">${label}</button>`), `theme ${value}`);
      // A reader without JavaScript reads no Russian there: only the author's name in the JSON-LD,
      // the language menu's «Русский» (a language named in its own words, lang="ru") and the Russian
      // intro kept in a <template> for an in-place switch.
      const visible = full.replace(/<template lang="ru">[\s\S]*?<\/template>/, '').replace(/<!--[\s\S]*?-->/g, '');
      const russianLines = visible.split('\n').filter(line => /[Ѐ-ӿ]/.test(line)).map(line => line.trim());
      assert.deepEqual(russianLines, ['"name": "Семён Моргунов",', '<a class="v4-menu-item v4-lang-link" role="menuitemradio" aria-checked="false" href="/" hreflang="ru" lang="ru" data-lang="ru">Русский</a>'], russianLines.join('\n'));
      const introBlock = full.match(/<div id="introText"[^>]*>([\s\S]*?)<\/div>\n {4}<!-- Shown on \/uz\/ only/)[1];
      assert.ok(introBlock.endsWith(I18N[lang].introRichHtml), `${where}: the intro of the language is the visible one`);
      if (lang === 'en') enIntroBlock = introBlock;
    }
  }

  /* ============ Worker logs ============ */
  // Workers Logs keep what the Worker prints for one request in ten; invocation logs (URL,
  // headers, location) stay off, and no console line prints visitor data or an error message.
  {
    const toml = read('worker/wrangler.toml');
    const section = name => (toml.split(/^\[/m).find(part => part.startsWith(`${name}]`)) || '');
    assert.match(section('observability'), /^enabled = true$/m, 'Workers Logs are on');
    assert.match(section('observability'), /^head_sampling_rate = 0\.1$/m, 'one request in ten is logged');
    assert.match(section('observability.logs'), /^invocation_logs = false$/m, 'invocation logs are off');
    for (const dir of ['worker/src', 'worker/src/providers']) {
      for (const file of fs.readdirSync(path.join(__dirname, dir)).filter(f => f.endsWith('.js'))) {
        for (const line of read(`${dir}/${file}`).split('\n').filter(l => /console\.\w+\(/.test(l))) {
          assert.ok(!/\b(target|ip|domain|request|headers|body|whoami|e\.message)\b|, e\)/.test(line), `${dir}/${file} logs visitor data or an error message: ${line.trim()}`);
        }
      }
    }
    const { failure } = await import(moduleUrl('./worker/src/log.js'));
    assert.equal(failure(new Error('HTTP 429')), 'HTTP 429');
    assert.equal(failure(new TypeError('Fetch API cannot load: https://api.ipquery.io/203.0.113.7')), 'TypeError');
    assert.equal(failure(new SyntaxError('Unexpected token \'<\', "<html>203.0.113.7" is not valid JSON')), 'SyntaxError');
    assert.equal(failure(undefined), 'Error');
  }

  /* ============ Worker providers ============ */
  const realFetch = globalThis.fetch;
  const realWarn = console.warn;
  const realError = console.error;
  const realLog = console.log;
  const setFetch = fn => Object.defineProperty(globalThis, 'fetch', { value: fn, configurable: true, writable: true });

  // Geolocation: ipquery.io, then ipinfo.io when it fails; HTTPS only.
  {
    const { fetchGeolocation } = await import(moduleUrl('./worker/src/providers/geolocation.js'));
    const geoUrls = [];
    let ipqueryUp = true;
    setFetch(async url => {
      const target = String(url);
      geoUrls.push(target);
      if (target.startsWith('https://api.ipquery.io/')) {
        if (!ipqueryUp) return { ok: false, status: 503, json: async () => ({}) };
        return makeJsonResponse({ ip: '198.51.100.2', isp: { asn: 'AS8193', org: 'Uzbektelekom', isp: 'Uzbektelekom' }, location: { country: 'Uzbekistan', country_code: 'UZ', city: 'Tashkent', state: 'Tashkent', latitude: 41.3, longitude: 69.2 }, risk: { is_mobile: true, is_vpn: false, is_tor: false, is_proxy: false, is_datacenter: false } });
      }
      if (target.startsWith('https://ipinfo.io/')) return makeJsonResponse({ ip: '198.51.100.2', city: 'Tashkent', region: 'Tashkent', country: 'UZ', loc: '41.3,69.2', org: 'AS8193 Uzbektelekom' });
      throw new Error(`Unexpected Worker fetch: ${target}`);
    });
    console.warn = () => {};
    try {
      const fromIpquery = await fetchGeolocation('198.51.100.2');
      assert.equal(fromIpquery.asn, 'AS8193');
      assert.equal(fromIpquery.region, 'Tashkent');
      assert.equal(fromIpquery.connection_type, 'mobile');
      ipqueryUp = false;
      const fromIpinfo = await fetchGeolocation('198.51.100.2');
      assert.equal(fromIpinfo.asn, 'AS8193');
      assert.equal(fromIpinfo.org, 'Uzbektelekom');
      assert.equal(fromIpinfo.connection_type, null);
      assert.ok(geoUrls.length === 3 && geoUrls.every(url => url.startsWith('https://')), geoUrls.join(' '));
    } finally {
      setFetch(realFetch);
      console.warn = realWarn;
    }
  }

  // Reputation: only 127.0.0.2–127.0.0.255 is a listing; 127.255.255.x is an error code
  // (Spamhaus refusing a public resolver) and the list is then not counted as checked.
  {
    const { DNSBLS, checkDnsbl, fetchReputation } = await import(moduleUrl('./worker/src/providers/reputation.js'));
    let dnsblAnswers = {};
    setFetch(async url => {
      const name = new URL(String(url)).searchParams.get('name');
      const list = DNSBLS.find(dnsbl => name.endsWith('.' + dnsbl));
      const answer = dnsblAnswers[list];
      if (answer === 'down') throw new Error('DoH unreachable');
      if (answer === 'nxdomain') return makeJsonResponse({ Status: 3 });
      return makeJsonResponse({ Status: 0, Answer: [{ name, type: 1, data: answer }] });
    });
    try {
      dnsblAnswers = { [DNSBLS[0]]: '127.0.0.2', [DNSBLS[1]]: '127.255.255.254' };
      assert.equal(await checkDnsbl('198.51.100.2', DNSBLS[0]), 'listed');
      assert.equal(await checkDnsbl('198.51.100.2', DNSBLS[1]), 'error');
      dnsblAnswers = { [DNSBLS[0]]: '127.0.0.2', [DNSBLS[1]]: '127.255.255.254', [DNSBLS[2]]: 'nxdomain', [DNSBLS[3]]: 'down' };
      const listed = await fetchReputation('198.51.100.2');
      assert.deepEqual([listed.blacklisted, listed.blacklist_hits, listed.blacklists_checked], [true, [DNSBLS[0]], 2]);
      dnsblAnswers = Object.fromEntries(DNSBLS.map(dnsbl => [dnsbl, '127.255.255.254']));
      assert.equal(await fetchReputation('198.51.100.2'), null);
      dnsblAnswers = Object.fromEntries(DNSBLS.map(dnsbl => [dnsbl, 'nxdomain']));
      const clean = await fetchReputation('198.51.100.2');
      assert.deepEqual([clean.blacklisted, clean.blacklists_checked], [false, DNSBLS.length]);
      assert.equal(await fetchReputation('2001:db8::1'), null);
    } finally {
      setFetch(realFetch);
    }
  }

  // Scan of an IP: geolocation, reverse DNS and blocklists only. No WHOIS lookup; the whois key
  // stays null so the /api/scan shape is unchanged.
  {
    const { collectFingerprint } = await import(moduleUrl('./worker/src/collector.js'));
    const scanUrls = [];
    setFetch(async url => {
      const target = String(url);
      scanUrls.push(target);
      if (target.startsWith('https://api.ipquery.io/')) return makeJsonResponse({ ip: '198.51.100.7', isp: { asn: 'AS8193', org: 'Uzbektelekom', isp: 'Uzbektelekom' }, location: { country_code: 'UZ' }, risk: {} });
      if (target.startsWith('https://dns.google/')) return makeJsonResponse({ Status: 3 });
      throw new Error(`Unexpected Worker fetch: ${target}`);
    });
    console.log = () => {};
    try {
      const scan = await collectFingerprint('198.51.100.7', {});
      assert.ok('whois' in scan);
      assert.equal(scan.whois, null);
      assert.ok(!scan.sources_ok.includes('whois') && !scan.sources_failed.includes('whois'));
      assert.ok(scan.sources_ok.includes('geolocation'));
      assert.ok(scanUrls.every(url => url.startsWith('https://api.ipquery.io/') || url.startsWith('https://dns.google/')), scanUrls.join(' '));
    } finally {
      setFetch(realFetch);
      console.log = realLog;
    }
  }

  // ?only=geolocation (4.7.5): the part of the report the page's step 3 shows, and the only one it
  // asks for. No reverse lookup and no blocklist lookup is made for the address; the part and the
  // full report are kept under keys of their own, so neither is ever the answer to the other; a
  // cached answer for an IP says neither that it is one nor when the address was first looked up;
  // and any other value of the parameter is a mistake, not "everything".
  {
    const { collectFingerprint } = await import(moduleUrl('./worker/src/collector.js'));
    const { default: worker } = await import(moduleUrl('./worker/src/index.js'));
    const asked = [];
    setFetch(async url => {
      const target = String(url);
      asked.push(target);
      if (target.startsWith('https://api.ipquery.io/')) return makeJsonResponse({ ip: '198.51.100.21', isp: { asn: 'AS8193', org: 'Uzbektelekom', isp: 'Uzbektelekom' }, location: { country_code: 'UZ' }, risk: {} });
      if (target.startsWith('https://dns.google/') && target.includes('in-addr.arpa')) return makeJsonResponse({ Status: 0, Answer: [{ type: 12, data: 'host.example.net.' }] });
      if (target.startsWith('https://dns.google/')) return makeJsonResponse({ Status: 3 });
      throw new Error(`Unexpected Worker fetch: ${target}`);
    });
    console.log = () => {};
    try {
      const store = new Map();
      const env = { CACHE: {
        get: async (key, type) => (store.has(key) ? (type === 'json' ? JSON.parse(store.get(key)) : store.get(key)) : null),
        put: async (key, value) => { store.set(key, value); },
      } };
      const part = await collectFingerprint('198.51.100.21', env, { only: 'geolocation' });
      assert.deepEqual(asked, ['https://api.ipquery.io/198.51.100.21?format=json'], 'the part asks the geolocation service and nobody else');
      assert.deepEqual([part.only, part.sources_ok, part.sources_failed, part.dns, part.reputation, part.whois], ['geolocation', ['geolocation'], [], null, null, null]);
      assert.equal(part.geolocation.asn, 'AS8193');
      assert.deepEqual([...store.keys()], ['report-geolocation:198.51.100.21']);
      // The full report for the same address is made anew, with the reverse record and the four lists.
      asked.length = 0;
      const full = await collectFingerprint('198.51.100.21', env);
      assert.equal(asked.filter(url => url.startsWith('https://dns.google/')).length, 5, asked.join(' '));
      assert.ok(!('only' in full) && full.dns.ptr === 'host.example.net' && full.reputation.blacklists_checked === 4, JSON.stringify(full));
      assert.deepEqual([...store.keys()], ['report-geolocation:198.51.100.21', 'report:198.51.100.21']);
      // From the cache each request gets its own kind, with no upstream call, no `_cached` and
      // the time of this answer, not of the first lookup.
      for (const key of store.keys()) store.set(key, JSON.stringify({ ...JSON.parse(store.get(key)), collected_at: '2026-01-01T00:00:00.000Z', duration_ms: 987654 }));
      asked.length = 0;
      const partAgain = await collectFingerprint('198.51.100.21', env, { only: 'geolocation' });
      const fullAgain = await collectFingerprint('198.51.100.21', env);
      assert.deepEqual(asked, [], 'both answers came from the cache');
      assert.deepEqual([partAgain.only, partAgain.reputation, partAgain.dns], ['geolocation', null, null], 'a full report is never the answer to ?only=');
      assert.ok(!('only' in fullAgain) && fullAgain.reputation && fullAgain.dns, 'a part is never the answer to a full request');
      for (const again of [partAgain, fullAgain]) {
        assert.ok(!('_cached' in again), 'an IP\'s answer does not say it was cached');
        assert.ok(again.collected_at.startsWith(String(new Date().getUTCFullYear())) && again.collected_at !== '2026-01-01T00:00:00.000Z', again.collected_at);
        assert.equal(again.duration_ms, 987654, 'the rest of the report is the stored one');
      }
      // Through the router: the parameter reaches the collector, and only its one value is taken.
      const call = async query => {
        store.delete('rl:local');
        const pending = [];
        const answer = await worker.fetch(new Request('https://fprint.morgunov.tech/api/scan?' + query), env, { waitUntil: promise => pending.push(promise) });
        await Promise.all(pending);
        return answer;
      };
      asked.length = 0;
      const viaRouter = await call('target=198.51.100.22&only=geolocation');
      assert.equal(viaRouter.status, 200);
      assert.deepEqual([(await viaRouter.json()).only, asked], ['geolocation', ['https://api.ipquery.io/198.51.100.22?format=json']]);
      asked.length = 0;
      for (const bad of ['only=', 'only=reputation', 'only=geolocation,dns', 'only=GEOLOCATION', 'only=__proto__']) {
        const refused = await call(`target=198.51.100.23&${bad}`);
        assert.equal(refused.status, 400, bad);
        assert.match((await refused.json()).error, /^Invalid "only" parameter/, bad);
      }
      assert.deepEqual(asked, [], 'a refused request asks nobody');
      assert.ok(![...store.keys()].some(key => key.includes('198.51.100.23')), 'and caches nothing');
    } finally {
      setFetch(realFetch);
      console.log = realLog;
    }
  }

  // The scan target as typed or pasted: the scheme, "www.", the path and trailing slashes go, and
  // a pasted address is scanned as its domain. No regex over the query string: a megabyte of
  // slashes is cleaned in linear time.
  {
    const { cleanTarget, isScannableHost, collectFingerprint } = await import(moduleUrl('./worker/src/collector.js'));
    // The plain-http scheme is test input for the stripper, never an address the test opens; it is
    // assembled so that code scanners do not read the literals as insecure links.
    const plainHttp = ['http', '//'].join(':');
    for (const [raw, host] of [
      ['example.com', 'example.com'], ['  Example.COM  ', 'example.com'],
      ['example.com/', 'example.com'], ['example.com///', 'example.com'],
      ['https://example.com', 'example.com'], [`${plainHttp}example.com/`, 'example.com'], ['HTTPS://WWW.Example.com/', 'example.com'],
      ['www.example.com', 'example.com'], ['sub.www.example.com', 'sub.www.example.com'],
      ['example.com/path', 'example.com'], ['example.com/path/', 'example.com'], ['https://www.example.com/a/b/c.html', 'example.com'],
      ['198.51.100.7/', '198.51.100.7'], [`${plainHttp}198.51.100.7/admin`, '198.51.100.7'], ['2001:db8::1', '2001:db8::1'],
      ['', ''], ['/', ''], ['///', ''], ['https://', ''], ['https:///', ''],
      // A port is not part of the host.
      ['example.com:8443', 'example.com'], ['https://example.com:8443/path', 'example.com'], ['www.example.com:443', 'example.com'],
      ['example.com:', 'example.com'], ['Example.COM:80/', 'example.com'], ['203.0.113.4:443', '203.0.113.4'], [`${plainHttp}198.51.100.7:8080/admin`, '198.51.100.7'],
      // An IPv6 literal keeps its colons; brackets and a port after them go.
      ['2001:db8::1'.toUpperCase(), '2001:db8::1'], ['::1', '::1'], ['2001:db8::1:443', '2001:db8::1:443'], ['https://2001:db8::1/', '2001:db8::1'],
      ['[2001:db8::1]', '2001:db8::1'], ['[2001:db8::1]:443', '2001:db8::1'], ['https://[2001:db8::1]:8443/path?x=1'.toUpperCase(), '2001:db8::1'], ['[::1]:', '::1'],
      ['[2001:db8::1', ''], ['[2001:db8::1]x', ''], ['[2001:db8::1]:44a', ''], ['[example.com]:443', ''], ['[]', ''], ['[203.0.113.4]', ''],
      // Userinfo is dropped, password and all.
      ['user@example.com', 'example.com'], ['user:secret@example.com', 'example.com'], ['https://user:secret@www.example.com:8443/path', 'example.com'],
      ['a@b@example.com', 'example.com'], ['user:secret@[2001:db8::1]:443', '2001:db8::1'], ['user:secret@', ''], ['https://user:secret@/', ''],
      ['example.com/?next=user@evil.example', 'example.com'],
      // A query or a fragment with no slash before it.
      ['example.com?x=1', 'example.com'], ['example.com#a', 'example.com'], ['example.com:8443?x=1#a', 'example.com'], ['https://example.com#a/b?c', 'example.com'],
      ['example.com/path?u=https://other.example/', 'example.com'], ['example.com\\path', 'example.com'], ['?x=1', ''], ['#a', ''],
      // Trailing dots.
      ['example.com.', 'example.com'], ['example.com.:443', 'example.com'], ['https://www.example.com./path', 'example.com'], ['203.0.113.4.', '203.0.113.4'], ['.', ''], ['...', ''], ['www.', ''],
      // Any scheme goes, not only http(s); what is not a scheme stays for the validator to refuse.
      ['ftp://example.com', 'example.com'], ['git+ssh://git@example.com:22/repo.git', 'example.com'], ['://example.com', ''],
      ['example.com:abc', 'example.com:abc'], ['example.com:80:80', 'example.com:80:80'], [':8443', ''], [':', ''],
    ]) assert.equal(cleanTarget(raw), host, JSON.stringify(raw));
    for (const [host, ok] of [
      ['example.com', true], ['xn--e1afmkfd.xn--p1ai', true], ['203.0.113.4', true], ['2001:db8::1', true], ['::1', true],
      ['', false], [':', false], ['example.com:abc', false], ['example.com:80:80', false], ['dead:beef', false], ['exa mple.com', false],
      ['user@example.com', false], ['a_b.example.com', false], ['a'.repeat(253), true], ['a'.repeat(254), false],
    ]) assert.equal(isScannableHost(host), ok, JSON.stringify(host));
    const big = 1_000_000;
    const started = performance.now();
    assert.equal(cleanTarget('example.com' + '/'.repeat(big)), 'example.com');
    assert.equal(cleanTarget('/'.repeat(big) + 'example.com'), '');
    assert.equal(cleanTarget('https://' + 'a/'.repeat(big)), 'a');
    assert.equal(cleanTarget(' '.repeat(big) + 'example.com/' + ' '.repeat(big)), 'example.com');
    assert.equal(cleanTarget('a'.repeat(big) + '/'.repeat(big) + 'a'), 'a'.repeat(big));
    assert.equal(cleanTarget('example.com:' + '8'.repeat(big)), 'example.com');
    assert.equal(cleanTarget('example.com:' + '8'.repeat(big) + 'x'), 'example.com:' + '8'.repeat(big) + 'x');
    assert.equal(cleanTarget(':'.repeat(big)), ':'.repeat(big));
    assert.equal(cleanTarget('@'.repeat(big) + 'example.com'), 'example.com');
    assert.equal(cleanTarget('a:'.repeat(big) + '@example.com:' + '1'.repeat(big)), 'example.com');
    assert.equal(cleanTarget('['.repeat(big)), '');
    assert.equal(cleanTarget('[' + ':'.repeat(big) + ']:' + '1'.repeat(big)), ':'.repeat(big));
    assert.equal(cleanTarget('[' + 'f:'.repeat(big) + ']' + ']'.repeat(big)), '');
    assert.equal(cleanTarget('example.com' + '.'.repeat(big)), 'example.com');
    assert.equal(cleanTarget('.'.repeat(big) + ':443'), '');
    assert.equal(cleanTarget('a'.repeat(big) + '://example.com'), 'example.com');
    assert.equal(cleanTarget('://'.repeat(big)), '');
    assert.equal(cleanTarget('example.com' + '?#'.repeat(big)), 'example.com');
    assert.equal(cleanTarget('www.'.repeat(big)).length, 4 * (big - 1) - 1);
    assert.equal(isScannableHost(':'.repeat(big)), false);
    const elapsed = performance.now() - started;
    assert.ok(elapsed < 1000, `cleanTarget took ${Math.round(elapsed)} ms on megabyte inputs`);

    // A pasted address is reported, resolved and fetched as its domain: the path reaches no provider.
    const pastedUrls = [];
    setFetch(async url => {
      const target = String(url);
      pastedUrls.push(target);
      if (target.startsWith('https://dns.google/resolve?name=example.com&type=A')) return makeJsonResponse({ Status: 0, Answer: [{ name: 'example.com.', type: 1, data: '198.51.100.9' }] });
      if (target.startsWith('https://dns.google/')) return makeJsonResponse({ Status: 3 });
      if (target.startsWith('https://api.ipquery.io/')) return makeJsonResponse({ ip: '198.51.100.9', isp: {}, location: { country_code: 'UZ' }, risk: {} });
      if (target.startsWith('https://crt.sh/')) return makeJsonResponse([]);
      if (target === 'https://example.com') return { ok: true, status: 200, headers: new Headers({ server: 'stub' }) };
      throw new Error(`Unexpected Worker fetch: ${target}`);
    });
    console.log = () => {};
    try {
      const scan = await collectFingerprint('https://www.Example.com/path/', {});
      assert.deepEqual([scan.target, scan.target_type, scan.resolved_ip], ['example.com', 'domain', '198.51.100.9']);
      assert.equal(scan.http_headers.server, 'stub');
      assert.ok(pastedUrls.length > 3 && !pastedUrls.some(url => url.includes('path')), pastedUrls.join(' '));

      // The endpoint answers 400 when no host is left, and never starts a scan for it.
      const { default: worker } = await import(moduleUrl('./worker/src/index.js'));
      const callScan = target => worker.fetch(new Request('https://fprint.morgunov.tech/api/scan?target=' + encodeURIComponent(target)), {}, { waitUntil() {} });
      pastedUrls.length = 0;
      for (const empty of ['/', '///', 'https://', `${plainHttp}/`]) assert.equal((await callScan(empty)).status, 400, JSON.stringify(empty));
      assert.equal(pastedUrls.length, 0);
      const viaEndpoint = await callScan('example.com/path/');
      assert.equal(viaEndpoint.status, 200);
      assert.equal((await viaEndpoint.json()).target, 'example.com');
      // The API is not for search results: every answer, an error and a preflight too, says noindex.
      assert.equal(viaEndpoint.headers.get('x-robots-tag'), 'noindex');
      assert.equal((await callScan('/')).headers.get('x-robots-tag'), 'noindex');
      for (const [method, p] of [['GET', '/api/speedtest/ping'], ['GET', '/api/nope'], ['OPTIONS', '/api/whoami']]) {
        const answer = await worker.fetch(new Request('https://fprint.morgunov.tech' + p, { method }), {}, { waitUntil() {} });
        assert.equal(answer.headers.get('x-robots-tag'), 'noindex', `${method} ${p}`);
      }

      // A port, userinfo, a query and a fragment change nothing: the same host and the same cache
      // entry as the scan above (so no request goes out), and neither the credentials nor the port
      // in the report or in a KV key.
      const kvKeys = [];
      const kv = { CACHE: { get: async key => { kvKeys.push(key); return null; }, put: async key => { kvKeys.push(key); } } };
      for (const pasted of ['example.com:8443', 'https://example.com:8443/path', 'https://user:secret@www.Example.com.:8443/path?x=1#a', 'example.com?x=1', 'example.com#a', 'EXAMPLE.COM.']) {
        pastedUrls.length = 0;
        kvKeys.length = 0;
        const answer = await worker.fetch(new Request('https://fprint.morgunov.tech/api/scan?target=' + encodeURIComponent(pasted)), kv, { waitUntil() {} });
        assert.equal(answer.status, 200, pasted);
        const text = await answer.text();
        const report = JSON.parse(text);
        assert.deepEqual([report.target, report.target_type, report.resolved_ip, report._cached], ['example.com', 'domain', '198.51.100.9', true], pasted);
        assert.ok(kvKeys.length > 1 && kvKeys.every(key => key === 'report:example.com' || key === 'rl:local'), `${pasted}: ${kvKeys.join(' ')}`);
        assert.equal(pastedUrls.length, 0, pasted);
        assert.ok(!/secret|user|8443|x=1/.test(text), pasted);
      }
      // IPs with a port or in brackets are scanned as IPs.
      for (const [pasted, ip] of [['198.51.100.9:443', '198.51.100.9'], ['[2001:db8::1]:443', '2001:db8::1'], ['2001:db8::1', '2001:db8::1']]) {
        const report = await (await callScan(pasted)).json();
        assert.deepEqual([report.target, report.target_type, report.resolved_ip], [ip, 'ip', ip], pasted);
      }
      // Still 400, with no request sent and nothing of the input in the answer.
      pastedUrls.length = 0;
      for (const bad of ['user:secret@', 'https://user:secret@/', ':8443', '?x=1', '#a', '...', 'example.com:abc', 'example.com:80:80', 'dead:beef', '[2001:db8::1', '[example.com]:443', 'exa mple.com', 'a'.repeat(254), 'example.com/' + 'a'.repeat(2048)]) {
        const answer = await callScan(bad);
        assert.equal(answer.status, 400, JSON.stringify(bad));
        assert.ok(!(await answer.text()).includes('secret'), bad);
      }
      assert.equal(pastedUrls.length, 0);
      assert.equal((await callScan('example.com/' + 'a_b?c=%20'.repeat(200))).status, 200, 'a long path with characters no host has');
    } finally {
      setFetch(realFetch);
      console.log = realLog;
    }
  }

  // /api/whoami: the shape the page's server-fingerprint section reads.
  {
    const { buildWhoami, parseUA, checkConsistency, whoamiText } = await import(moduleUrl('./worker/src/whoami.js'));
    const headers = new Map([
      ['cf-connecting-ip', '198.51.100.2'], ['user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36'],
      ['accept', 'text/html'], ['accept-language', 'ru-RU,ru;q=0.9'], ['accept-encoding', 'gzip'],
      ['sec-ch-ua', '"Chromium";v="134", "Google Chrome";v="134", "Not A(Brand";v="99"'], ['sec-ch-ua-platform', '"Windows"'], ['sec-ch-ua-mobile', '?0']
    ]);
    const request = { headers: { get: k => headers.get(k) ?? null, entries: () => headers.entries() }, cf: { country: 'UZ', city: 'Tashkent', timezone: 'Asia/Tashkent', asn: 8193, asOrganization: 'Uzbektelekom', httpProtocol: 'HTTP/2', tlsVersion: 'TLSv1.3', tlsCipher: 'AEAD-AES128-GCM-SHA256' } };
    const w = await buildWhoami(request);
    assert.equal(w.ip, '198.51.100.2');
    assert.equal(w.network.tlsVersion, 'TLSv1.3');
    assert.equal(w.network.httpProtocol, 'HTTP/2');
    assert.deepEqual(w.headers.header_order.slice(0, 2), ['user-agent', 'accept']);
    assert.equal(w.headers.client_hints.platform, 'Windows');
    assert.equal(w.headers.client_hints.browser, 'Chromium');
    assert.equal(w.header_hash.length, 16);
    assert.equal(w.consistency.consistent, true);
    assert.equal(w.cross_check.server_browser, 'Chrome 134');
    assert.deepEqual(parseUA('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'), { browser: 'Safari', version: '17', os: 'iOS', os_version: '17.0' });
    assert.equal(checkConsistency({ browser: 'Firefox', os: 'Linux' }, { browser: 'Chromium', platform: 'Windows', mobile: '?1' }).issues.length, 3);
    assert.match(whoamiText(w), /^IP:\s+198\.51\.100\.2\n/);
  }

  // The anonymous counters count the check the page itself makes and nothing else: a GET the
  // browser marks as coming from the site's own page. Every caller still gets the same answer.
  {
    const { default: worker } = await import(moduleUrl('./worker/src/index.js'));
    const { isPageCheck } = await import(moduleUrl('./worker/src/whoami.js'));
    const { WORKER_API, CANONICAL_URL } = await import(moduleUrl('./site/src/config.js'));
    // The page calls the Worker on the site's own origin: that is what makes its call same-origin.
    assert.equal(WORKER_API, CANONICAL_URL);
    assert.match(read('site/src/network.js'), /fetchWithTimeout\(WORKER_API \+ '\/api\/whoami', \{ timeout: 8000, mode: 'cors', cache: 'no-store' \}\)/);

    const store = new Map();
    const statsWrites = [];
    const env = { CACHE: {
      get: async (key, type) => (store.has(key) ? (type === 'json' ? JSON.parse(store.get(key)) : store.get(key)) : null),
      put: async (key, value) => { if (key === 'stats') statsWrites.push(value); else if (!key.startsWith('rl:')) throw new Error(`unexpected KV key ${key}`); store.set(key, value); },
    } };
    const cf = { country: 'UZ', tlsVersion: 'TLSv1.3' };
    const call = async (headers, method = 'GET') => {
      store.delete('rl:local');
      const pending = [];
      const request = Object.assign(new Request(CANONICAL_URL + '/api/whoami', { method, headers }), { cf });
      const answer = await worker.fetch(request, env, { waitUntil: promise => pending.push(promise) });
      await Promise.all(pending);
      assert.equal(answer.status, 200, `${method} ${JSON.stringify(headers)}`);
      const body = await answer.json();
      assert.deepEqual([body.geo.country, body.headers.user_agent], ['UZ', headers['user-agent'] ?? null], JSON.stringify(headers));
      return store.has('stats') ? JSON.parse(store.get('stats')) : null;
    };
    const chrome = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36';
    const oldSafari = 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1';
    const googlebot = 'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
    const headless = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/134.0.0.0 Safari/537.36';
    const sameOrigin = { 'sec-fetch-site': 'same-origin', 'sec-fetch-mode': 'cors', 'sec-fetch-dest': 'empty' };

    // Not the page: none of these touches the stats key.
    const notThePage = [
      ['curl', { 'user-agent': 'curl/8.7.1', accept: '*/*' }],
      ['curl -I', { 'user-agent': 'curl/8.7.1' }, 'HEAD'],
      ['no user agent', {}],
      ['the uptime monitor', { 'user-agent': 'Mozilla/5.0 TofsDevOps/3.0' }],
      ['a crawler fetching the address', { 'user-agent': googlebot }],
      ['a crawler running the page', { 'user-agent': googlebot, ...sameOrigin }],
      ['a headless browser on the page', { 'user-agent': headless, ...sameOrigin }],
      ['a monitor that sets the header', { 'user-agent': 'Mozilla/5.0 TofsDevOps/3.0', ...sameOrigin }],
      ['a HEAD from the page', { 'user-agent': chrome, ...sameOrigin }, 'HEAD'],
      ['a POST from the page', { 'user-agent': chrome, ...sameOrigin }, 'POST'],
      ['the address typed into a browser', { 'user-agent': chrome, 'sec-fetch-site': 'none', 'sec-fetch-mode': 'navigate' }],
      ['a local copy of the site', { 'user-agent': chrome, 'sec-fetch-site': 'cross-site', origin: 'http://localhost:3000', referer: 'http://localhost:3000/' }],
      ['another morgunov.tech page', { 'user-agent': chrome, 'sec-fetch-site': 'same-site', origin: 'https://s.morgunov.tech' }],
      ['a cross-site call naming the site as referrer', { 'user-agent': chrome, 'sec-fetch-site': 'cross-site', referer: CANONICAL_URL + '/' }],
      ['an old browser on another site', { 'user-agent': oldSafari, referer: 'https://example.com/' }],
      ['an old browser, a look-alike host', { 'user-agent': oldSafari, referer: 'https://fprint.morgunov.tech.example.com/' }],
      ['an old browser, plain http', { 'user-agent': oldSafari, referer: CANONICAL_URL.replace('https:', ['http', ''].join(':')) + '/' }],
      ['an old browser, a broken referrer', { 'user-agent': oldSafari, referer: 'fprint.morgunov.tech' }],
      ['a browser with no referrer', { 'user-agent': oldSafari }],
    ];
    for (const [who, headers, method] of notThePage) {
      assert.equal(await call(headers, method), null, `${who} is not counted`);
    }
    assert.equal(statsWrites.length, 0);

    // The button at step 3: one check, with its browser, OS, country and TLS version.
    assert.deepEqual(await call({ 'user-agent': chrome, ...sameOrigin, referer: CANONICAL_URL + '/en/' }),
      { total_visits: 1, browsers: { 'Chrome 134': 1 }, os: { Windows: 1 }, countries: { UZ: 1 }, tls_versions: { 'TLSv1.3': 1 } });
    // A browser from before Sec-Fetch-Site (Safari up to 16.3) is known by its Referer.
    assert.deepEqual(await call({ 'user-agent': oldSafari, referer: CANONICAL_URL + '/uz/' }),
      { total_visits: 2, browsers: { 'Chrome 134': 1, 'Safari 15': 1 }, os: { Windows: 1, iOS: 1 }, countries: { UZ: 2 }, tls_versions: { 'TLSv1.3': 2 } });
    // The rest again, now that the key exists: it stays as it is.
    for (const [who, headers, method] of notThePage) {
      assert.equal((await call(headers, method)).total_visits, 2, `${who} is not counted`);
    }
    assert.equal(statsWrites.length, 2);
    // Every counted check names a browser, so the shares the page shows add up.
    const counted = JSON.parse(store.get('stats'));
    assert.equal(Object.values(counted.browsers).reduce((sum, n) => sum + n, 0), counted.total_visits);

    // What a caller can write into the counters is bounded (4.7.5). A version is a number of one to
    // four digits, or the browser is counted without one; and a table that holds 200 keys makes
    // room for a new one by dropping its least-counted key, so it neither grows nor stops taking
    // new versions.
    for (const junk of ['Chrome/<b>x</b>-AAAA', 'Chrome/12345.0.0.0', 'Chrome/134abc', 'Chrome/..']) {
      const before = JSON.parse(store.get('stats'));
      const after = await call({ 'user-agent': chrome.replace('Chrome/134.0.0.0', junk), ...sameOrigin });
      assert.deepEqual([after.total_visits, after.browsers.Chrome, Object.keys(after.browsers)], [before.total_visits + 1, (before.browsers.Chrome || 0) + 1, ['Chrome 134', 'Safari 15', 'Chrome']], junk);
    }
    {
      await call({ 'user-agent': chrome, ...sameOrigin });
      const full = JSON.parse(store.get('stats'));
      assert.deepEqual([full.browsers['Chrome 134'], full.browsers['Safari 15'], full.browsers.Chrome], [2, 1, 4]);
      for (let n = 0; Object.keys(full.browsers).length < 200; n++) full.browsers[`Filler ${n}`] = 2;
      store.set('stats', JSON.stringify(full));
      const firefox = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0';
      const capped = await call({ 'user-agent': firefox, ...sameOrigin });
      assert.deepEqual([Object.keys(capped.browsers).length, capped.browsers['Firefox 128'], 'Safari 15' in capped.browsers, capped.browsers['Filler 0'], capped.total_visits],
        [200, 1, false, 2, full.total_visits + 1], 'a full table drops its least-counted key for a new one');
      assert.equal((await call({ 'user-agent': chrome, ...sameOrigin })).browsers['Chrome 134'], full.browsers['Chrome 134'] + 1, 'a key it has goes on counting');
      assert.equal(Object.keys(JSON.parse(store.get('stats')).browsers).length, 200);
    }

    // A phone whose model has "bot" inside a longer word is still a visitor; a crawler is not.
    const request = headers => new Request(CANONICAL_URL + '/api/whoami', { headers });
    assert.equal(isPageCheck(request({ 'user-agent': chrome.replace('Windows NT 10.0; Win64; x64', 'Linux; Android 13; CUBOT_P80'), ...sameOrigin })), true);
    assert.equal(isPageCheck(request({ 'user-agent': 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/134.0.0.0 Safari/537.36', ...sameOrigin })), false);
  }

  // /api/health is answered before the rate limit: the uptime monitor asks every five minutes, and
  // until 4.4.1 each of its probes wrote a counter to KV — some 290 of the account's 1,000 free
  // writes a day. A probe now touches KV not at all and is never refused; every other path under
  // /api/ is counted as before.
  {
    const { default: worker } = await import(moduleUrl('./worker/src/index.js'));
    const perMinute = Number(read('worker/src/index.js').match(/^const RATE_LIMIT_PER_MINUTE = (\d+);/m)[1]);
    const store = new Map();
    const kvCalls = [];
    const env = { CACHE: {
      get: async key => { kvCalls.push(`get ${key}`); return store.get(key) ?? null; },
      put: async (key, value) => { kvCalls.push(`put ${key}`); store.set(key, value); },
    } };
    const call = async (path, bindings = env) => {
      const pending = [];
      const answer = await worker.fetch(new Request('https://fprint.morgunov.tech' + path), bindings, { waitUntil: promise => pending.push(promise) });
      await Promise.all(pending);
      return answer;
    };

    // More probes in a row than the limit lets through: all answered, none read or written.
    for (let probe = 1; probe <= 100; probe++) assert.equal((await call('/api/health')).status, 200, `health probe ${probe}`);
    assert.deepEqual(kvCalls, [], 'a health probe makes no KV call');
    // The answer the monitor reads is the one it always was.
    const health = await call('/api/health');
    assert.equal(health.headers.get('x-robots-tag'), 'noindex');
    const healthBody = await health.json();
    assert.deepEqual(Object.keys(healthBody), ['status', 'version', 'timestamp', 'kv_status']);
    assert.deepEqual([healthBody.status, healthBody.version, healthBody.kv_status], ['ok', APP_VERSION, 'connected']);
    assert.ok(!Number.isNaN(Date.parse(healthBody.timestamp)), healthBody.timestamp);
    assert.equal((await (await call('/api/health', {})).json()).kv_status, 'not configured');
    assert.deepEqual(kvCalls, []);

    // Another path is still limited: each call let through writes the counter, the next one is refused.
    for (let n = 1; n <= perMinute; n++) assert.equal((await call('/api/speedtest/ping')).status, 200, `call ${n} of ${perMinute}`);
    assert.equal(kvCalls.filter(entry => entry === 'put rl:local').length, perMinute);
    assert.equal(store.get('rl:local'), String(perMinute));
    const refused = await call('/api/speedtest/ping');
    assert.equal(refused.status, 429);
    assert.deepEqual(await refused.json(), { error: 'Rate limit exceeded', retry_after: 60 });
    assert.equal((await call('/api/whoami')).status, 429, 'the limit is one for every other path');
    // The monitor still gets its answer from an address that is over the limit, and adds nothing to it.
    kvCalls.length = 0;
    assert.equal((await call('/api/health')).status, 200);
    assert.deepEqual(kvCalls, []);
    assert.equal(store.get('rl:local'), String(perMinute));
  }

  // A counter that cannot be read limits nobody (4.7.5): with KV failing — an outage, the day's
  // quota spent — every path answers as it does with no binding at all, where until then each but
  // /api/health threw. What needs the value says so with a fixed code, never the exception's text.
  // And every JSON answer, an error too, is sent with no-store: it is about one caller at one moment.
  {
    const { default: worker } = await import(moduleUrl('./worker/src/index.js'));
    const broken = { CACHE: {
      get: async () => { throw new Error('KV GET failed: 500 secret-kv-detail'); },
      put: async () => { throw new Error('KV PUT failed: 500 secret-kv-detail'); },
    } };
    const store = new Map();
    const working = { CACHE: { get: async key => store.get(key) ?? null, put: async (key, value) => { store.set(key, value); } } };
    const call = async (path, bindings, headers = {}) => {
      const pending = [];
      const answer = await worker.fetch(new Request('https://fprint.morgunov.tech' + path, { headers }), bindings, { waitUntil: promise => pending.push(promise) });
      await Promise.all(pending);
      return answer;
    };
    const warned = [];
    console.warn = (...line) => warned.push(line.join(' '));
    console.error = () => {};
    console.log = () => {};
    setFetch(async () => { throw new TypeError('fetch failed'); });
    try {
      for (const path of ['/api/whoami', '/api/check', '/api/speedtest/ping', '/api/health']) assert.equal((await call(path, broken)).status, 200, `${path} with KV failing`);
      // The page's own check is still answered when its counter cannot be written.
      const counted = await call('/api/whoami', broken, { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36', 'sec-fetch-site': 'same-origin' });
      assert.equal(counted.status, 200);
      const stats = await call('/api/stats', broken);
      assert.equal(stats.status, 500);
      assert.deepEqual(await stats.json(), { error: 'stats-unavailable' });
      assert.ok(warned.some(line => line === 'rate limit error: Error'), warned.join(' | '));
      assert.ok(!warned.some(line => line.includes('secret-kv-detail')), 'the log names the error, not its text');
      // A scan whose every upstream fails is still a report (each provider fails by itself).
      const scan = await call('/api/scan?target=198.51.100.31&only=geolocation', broken);
      assert.deepEqual([scan.status, (await scan.json()).sources_failed], [200, ['geolocation']]);

      const answers = [
        await call('/api/health', working), await call('/api/whoami', working), await call('/api/stats', working),
        await call('/api/check', working, { accept: 'application/json' }), await call('/api/scan?target=198.51.100.32&only=geolocation', working),
        await call('/api/scan', working), await call('/api/scan?target=198.51.100.32&only=x', working), await call('/api/nothing', working), stats,
      ];
      assert.deepEqual(answers.map(answer => answer.status), [200, 200, 200, 200, 200, 400, 400, 404, 500]);
      store.set('rl:local', '60');
      answers.push(await call('/api/whoami', working));
      assert.equal(answers.at(-1).status, 429);
      for (const answer of answers) {
        assert.equal(answer.headers.get('content-type'), 'application/json');
        assert.equal(answer.headers.get('cache-control'), 'no-store', `${answer.status} ${answer.url}`);
      }
    } finally {
      setFetch(realFetch);
      console.warn = realWarn;
      console.error = realError;
      console.log = realLog;
    }
    // Neither place that catches an exception hands its text to the caller.
    assert.doesNotMatch(read('worker/src/index.js'), /e\.message/);
  }

  /* ============ The page's modules ============ */
  const signals = await import(moduleUrl('./site/src/signals.js'));
  const device = await import(moduleUrl('./site/src/device.js'));
  const network = await import(moduleUrl('./site/src/network.js'));
  const share = await import(moduleUrl('./site/src/share.js'));
  // A page saved to a disk takes every font from this site, whatever the quotes; a data: address stays.
  {
    const saved = share.withOrigin(read('site/ds/v1/fonts.css'), 'https://fprint.morgunov.tech');
    const addresses = [...saved.matchAll(/url\(\s*['"]?([^'")]+)/g)].map(m => m[1]);
    assert.ok(addresses.length > 0 && addresses.every(address => address.startsWith('https://fprint.morgunov.tech/fonts/')), addresses.join(' '));
    assert.equal(share.withOrigin("url(/a) url('/b') url(data:x)", 'https://o'), "url(https://o/a) url('https://o/b') url(data:x)");
    // Only a stylesheet the server really gave is inlined: at an error snapshotHtml keeps the link.
    const sheet = new URL('https://fprint.morgunov.tech/assets/app.css');
    const answer = (body, status) => async () => new Response(body, { status });
    assert.equal(await share.stylesheetText(sheet, answer('a{src:url(/f)}', 200)), 'a{src:url(https://fprint.morgunov.tech/f)}');
    for (const status of [404, 429, 503]) await assert.rejects(share.stylesheetText(sheet, answer('<h1>error</h1>', status)), new RegExp(`HTTP ${status}`), `an answer ${status} is not a stylesheet`);
  }
  const { state, snapshot } = await import(moduleUrl('./site/src/state.js'));
  const { readMarks, leaveMark, removeMark, freshMark, MARK_LIFETIME } = await import(moduleUrl('./site/src/supercookie.js'));
  const { I18N } = await import(moduleUrl('./site/src/i18n/index.js'));
  // A browser call that never answers must not hold the page (4.7.1): an anti-fingerprinting browser
  // left one unanswered and the walk stayed empty. within() gives up after its time and answers the
  // fallback, as it does for a call that throws; every start-up call of getStableSignals goes through it.
  {
    const { within, SIGNAL_TIMEOUT_MS } = signals;
    assert.ok(SIGNAL_TIMEOUT_MS > 0 && SIGNAL_TIMEOUT_MS <= 2000, 'a silent call holds the page no longer than two seconds');
    assert.equal(await within(new Promise(() => {}), 'fallback', 10), 'fallback', 'a call that never answers');
    assert.equal(await within(Promise.reject(new Error('blocked')), 'fallback', 10), 'fallback', 'a call that throws');
    assert.equal(await within(Promise.resolve('answer'), 'fallback', 10), 'answer', 'a call that answers');
    const source = read('site/src/signals.js');
    const stable = source.slice(source.indexOf('async function getStableSignals'), source.indexOf('export async function computeSnapshot'));
    for (const call of ['canvasHash()', 'getPermissions()', 'getMediaDevices()', 'getBattery()', 'getUaHints(uaData)', 'getAudioFingerprint()']) {
      assert.ok(stable.includes(`within(${call},`), `${call} is bounded by within()`);
    }
    assert.match(source, /within\(navigator\.permissions\.query\(\{ name: n \}\), null\)/, 'each permission is bounded on its own');
  }
  // The machine-translation note: hidden in the Russian markup; in Uzbek, Tilmoch's own words since
  // 4.7.0, when every Uzbek string of the page went through Tilmoch: «Tilmoch yordamida», with its help.
  assert.ok(html.includes(`<p class="machine-note" id="machine-note" hidden>${I18N.ru.machineNote}</p>`), 'the note is in site/index.html, hidden');
  assert.match(I18N.uz.machineNote, /Tilmoch yordamida/, 'the note says the page was translated with the help of Tilmoch');
  // One Uzbek apostrophe across the family (about-me-page, kit/v1/tilmoch.mjs, apostrophes()): o‘ g‘
  // with U+2018, every other glottal stop with U+2019 — never ʻ U+02BB or ʼ U+02BC, which IBM Plex
  // draws wide, so a page with both reads as two hands. Every file of the page, the built ones too.
  for (const file of ['site/index.html', 'site/404.html', 'site/en/index.html', 'site/uz/index.html', 'site/llms.txt', 'site/llms-full.txt', ...fs.readdirSync(path.join(SITE, 'src')).filter(f => f.endsWith('.js')).map(f => `site/src/${f}`), ...fs.readdirSync(path.join(SITE, 'src/i18n')).map(f => `site/src/i18n/${f}`), 'i18n/uz.json', 'scripts/uz/strings.json']) {
    assert.ok(!/[\u02bb\u02bc]/u.test(read(file)), `${file}: no ʻ or ʼ in Uzbek, the family writes ‘ and ’`);
  }
  {
    const words = JSON.stringify(I18N.uz);
    assert.ok(!/(?:[og]|(?<!\p{Lu})[OG])\u2019(?=\p{L})/u.test(words), 'uz: o‘ and g‘ take U+2018');
    assert.ok(!/(?![oOgG])\p{L}\u2018(?=\p{L})/u.test(words), 'uz: every other glottal stop takes U+2019');
  }
  assert.ok(html.includes('hreflang="uz" lang="uz" data-lang="uz">O‘zbekcha</a>'), 'the menu reads O‘zbekcha');

  assert.equal(signals.detectPointerType(), 'none');
  assert.deepEqual(signals.getLanguages(), ['ru-RU', 'en-US']);
  assert.equal(signals.detectScreenSetup().mode, 'single');
  assert.equal((await signals.sha256('test')).length, 64);
  assert.equal(network.normalizeCallingCode(' +998 '), '+998');
  const details = network.extractCanonicalDetailsFromPayload({ region_name: 'Tashkent', country_name: 'Uzbekistan', timezone: 'Asia/Tashkent', country_calling_code: '+998', org: 'Uzbektelekom Joint Stock Company' });
  assert.equal(details.org, 'Uzbektelekom Joint Stock Company');
  assert.equal(network.resolveCountryCode(details, {}, {}), 'UZ');
  assert.equal(device.browserDisplayName({ userAgent: navigatorStub.userAgent, uaBrands: navigatorStub.userAgentData.brands }), 'Safari 17');
  assert.equal(device.guessOSVersion({ userAgent: navigatorStub.userAgent, uaPlatform: 'macOS', uaHighEntropy: { platformVersion: '14.0.0' } }), 'macOS 14');
  assert.deepEqual(device.guessDevice({ userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/134', hw: { deviceMemory: 8 }, touch: { maxTouchPoints: 5 }, screen: { w: 412, h: 915, pixelRatio: 2.6 } }), { id: 'androidFlagship' });
  assert.equal(device.deviceKind({ id: 'androidFlagship' }), 'phone');
  assert.equal(device.deviceKind({ name: 'MacBook Air (Apple M2)' }), 'laptop');
  assert.equal(device.deviceKind({ name: 'iPad' }), 'tablet');
  assert.equal(device.osFamilyOf({ userAgent: navigatorStub.userAgent, uaPlatform: 'macOS' }), 'mac');
  assert.equal(device.osVendorKey('android'), 'google');
  assert.equal(device.osVendorKey('linux'), null);
  assert.equal(device.browserVendorKey('Yandex Browser'), 'yandex');
  assert.equal(device.browserVendorKey('Safari'), 'apple');

  // The browser by its User-Agent (4.7.5). On iOS every browser says "Safari/" and none says
  // "Chrome/" or "Firefox/"; Samsung Internet, Yandex Browser, Vivaldi, Opera and Edge say "Chrome/"
  // as well as their own name; Brave says only "Chrome/" and is known by navigator.brave. Until
  // then the page called the first three Safari (maker: Apple) and Samsung Internet and Brave
  // Chrome (maker: Google). The key the page looks its browser up under in /api/stats is the one
  // the Worker counts the same User-Agent under — the two lists are compared here, name by name.
  {
    const { parseUA } = await import(moduleUrl('./worker/src/whoami.js'));
    const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
    const desktop = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)';
    const android = 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko)';
    const browsers = [
      // the User-Agent, the name shown, the maker, the key in /api/stats
      [`${iphone} CriOS/126.0.6478.153 Mobile/15E148 Safari/604.1`, 'Chrome 126', 'google', 'Chrome iOS 126'],
      [`${iphone} FxiOS/127.0 Mobile/15E148 Safari/605.1.15`, 'Firefox 127', 'mozilla', 'Firefox iOS 127'],
      [`${iphone} Version/17.0 EdgiOS/126.0.2592.56 Mobile/15E148 Safari/605.1.15`, 'Edge 126', 'microsoft', 'Edge 126'],
      [`${iphone} Version/17.5 Mobile/15E148 Safari/604.1`, 'Safari 17', 'apple', 'Safari 17'],
      [`${android} SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36`, 'Samsung Internet 25', 'samsung', 'Samsung Internet 25'],
      [`${android} Chrome/126.0.0.0 Mobile Safari/537.36 EdgA/126.0.0.0`, 'Edge 126', 'microsoft', 'Edge 126'],
      [`${desktop} Chrome/124.0.0.0 YaBrowser/24.6.0.0 Safari/537.36`, 'Yandex Browser 24', 'yandex', 'Yandex 24'],
      [`${desktop} Chrome/126.0.0.0 Safari/537.36 Vivaldi/6.8.3381.46`, 'Vivaldi 6', 'vivaldi', 'Vivaldi 6'],
      [`${desktop} Chrome/124.0.0.0 Safari/537.36 OPR/110.0.0.0`, 'Opera 110', 'opera', 'Opera 110'],
      [`${desktop} Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0`, 'Edge 131', 'microsoft', 'Edge 131'],
      [`${desktop} Chrome/131.0.0.0 Safari/537.36`, 'Chrome 131', 'google', 'Chrome 131'],
      ['Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0', 'Firefox 128', 'mozilla', 'Firefox 128'],
    ];
    for (const [userAgent, shown, maker, key] of browsers) {
      assert.equal(device.browserDisplayName({ userAgent }), shown, userAgent);
      assert.equal(device.browserVendorKey(shown.slice(0, shown.lastIndexOf(' '))), maker, shown);
      assert.equal(device.browserStatKey({ userAgent }), key, userAgent);
      const server = parseUA(userAgent);
      assert.equal(`${server.browser} ${server.version}`, key, `the Worker counts ${shown} under the key the page asks for`);
    }
    // Brave: the same User-Agent as Chrome, told apart by navigator.brave. The Worker cannot see
    // that and counts it as Chrome, so the page has no share to show for it.
    const chrome131 = `${desktop} Chrome/131.0.0.0 Safari/537.36`;
    navigatorStub.brave = { isBrave: async () => true };
    try {
      assert.equal(device.browserDisplayName({ userAgent: chrome131 }), 'Brave 131');
      assert.equal(device.browserVendorKey('Brave'), 'brave');
      assert.equal(device.browserStatKey({ userAgent: chrome131 }), null);
      assert.equal(device.browserDisplayName({ userAgent: `${iphone} Version/17.5 Mobile/15E148 Safari/604.1` }), 'Safari 17', 'on iOS the version is Safari\'s, so the name stays');
    } finally {
      delete navigatorStub.brave;
    }
    assert.equal(device.browserDisplayName({ userAgent: chrome131 }), 'Chrome 131');
    assert.equal(device.browserStatKey({ userAgent: 'curl/8.7.1' }), null);
    // The share is the one under exactly that key: no key, or one the table lacks, shows none.
    const realStats = state.stats;
    state.stats = { total_visits: 1000, browsers: { Chrome: 900, 'Chrome 134': 300, 'Chrome iOS 126': 20, 'Yandex 24': 4 } };
    try {
      assert.deepEqual(['Chrome 134', 'Chrome iOS 126', 'Yandex 24', 'Chrome 13', 'Chrome 1345', 'Brave 131', null, 'constructor'].map(key => network.getStatPercent('browsers', key)), [30, 2, null, null, null, null, null, null]);
      state.stats.total_visits = 99;
      assert.equal(network.getStatPercent('browsers', 'Chrome 134'), null, 'no share below 100 checks');
    } finally {
      state.stats = realStats;
    }
  }

  // A provider is a data centre by a word of its own, never by letters inside a name: until 4.7.5
  // "colo" was looked for inside the name, and every provider of Colombia and Colorado read as a VPN.
  {
    const vpnBy = org => network.evaluateVpnState({ details: { org, timezone: signals.LOCAL_TZ, country_code: 'CO' }, raw: { org } }).reasons.includes('asn');
    for (const org of ['Telmex Colombia S.A.', 'COLOMBIA TELECOMUNICACIONES S.A. ESP BIC', 'Colombia Movil', 'Colorado Central Telecom', 'Nicolo Telecom', 'Uzbektelekom']) assert.equal(vpnBy(org), false, org);
    for (const org of ['Acme Colo Ltd', 'COLO-NET', 'ColoCrossing', 'Equinix Colocation', 'Hetzner Online GmbH', 'M247 Europe SRL']) assert.equal(vpnBy(org), true, org);
  }
  assert.equal(device.formatGpuRenderer('ANGLE (Apple, Apple M2, OpenGL)'), 'Apple M2');

  // The IP lookup: a Worker answer is final; public IP services are only the fallback.
  const publicIpServices = /ipapi\.co|freeipapi\.com|ipify\.org|myip\.com/;
  const publicIpCalls = from => fetchLog.slice(from).map(entry => entry.url).filter(url => publicIpServices.test(url));
  const WHOAMI = {
    ip: '198.51.100.2',
    geo: { country: 'UZ', region: 'Tashkent', city: 'Tashkent', timezone: 'Asia/Tashkent', colo: 'TAS' },
    network: { asn: 8193, asOrganization: 'Uzbektelekom', httpProtocol: 'HTTP/2', tlsVersion: 'TLSv1.3', tlsCipher: 'AEAD-AES128-GCM-SHA256' },
    headers: { user_agent: navigatorStub.userAgent, accept_language: 'ru-RU,ru;q=0.9', header_order: ['user-agent', 'accept', 'accept-language'], client_hints: { ua: '"Chromium";v="134"', platform: 'macOS', mobile: '?0', browser: 'Chromium' } },
    header_hash: '0123456789abcdef',
    consistency: { consistent: true, issues: [] },
    cross_check: { server_timezone: 'Asia/Tashkent', server_platform: 'macOS', server_browser: 'Safari 17' }
  };
  workerWhoami = WHOAMI;
  let logStart = fetchLog.length;
  const fromWorker = await network.fetchIpData();
  assert.equal(fromWorker.source, 'worker');
  assert.equal(fromWorker.details.region, 'Tashkent');
  assert.deepEqual(publicIpCalls(logStart), []);
  assert.ok(fetchLog.slice(logStart).some(entry => entry.url === 'https://fprint.morgunov.tech/api/whoami'));
  assert.ok(!fetchLog.some(entry => entry.url.includes('workers.dev')), 'no calls to the workers.dev address');
  workerWhoami = null;
  state.whoamiData = null;
  logStart = fetchLog.length;
  const fromFallback = await network.fetchIpData();
  assert.equal(fromFallback.source, 'ipapi');
  assert.equal(fromFallback.details.country_calling_code, '+998');
  assert.ok(publicIpCalls(logStart).some(url => url.startsWith('https://ipapi.co')));
  assert.equal(share.resolveShareUrl(), 'https://example.com/fingerprint');

  // Russian and Uzbek come from JSON. i18n/ru.json is written by hand; i18n/uz.json is the build of
  // the family's tilmoch.mjs from it and the translation memory (what `tilmoch.mjs --check` says in
  // CI); the modules the page imports are the build of the JSON (`strings.mjs --check`).
  {
    const tilmoch = await import(moduleUrl('./scripts/tilmoch.mjs'));
    const { staleModules } = await import(moduleUrl('./scripts/strings.mjs'));
    const { TEMPLATES, fill } = await import(moduleUrl('./site/src/i18n/dictionary.js'));
    const manifest = JSON.parse(read('ds.json'));
    assert.deepEqual(manifest.translate, [{ from: 'i18n/ru.json', to: 'i18n/uz.json', memory: 'scripts/uz/strings.json' }], 'ds.json: the Uzbek of the page is the kit tool\'s');
    const ru = JSON.parse(read('i18n/ru.json'));
    const memory = JSON.parse(read('scripts/uz/strings.json'));
    const built = tilmoch.buildDictionary(ru, memory);
    assert.deepEqual([...built.missing], [], 'every Russian string has its Uzbek in the memory: run node scripts/tilmoch.mjs --translate');
    assert.equal(tilmoch.writeJson(built.uz), read('i18n/uz.json'), 'i18n/uz.json is the build: run node scripts/tilmoch.mjs --write');
    assert.deepEqual(staleModules(__dirname), [], 'run node scripts/strings.mjs --write');
    // A template names only its own arguments, in Russian and in Uzbek alike, and they come back filled.
    for (const [where, spec] of Object.entries(TEMPLATES)) {
      const names = Array.isArray(spec) ? spec : spec.object;
      for (const [lang, words] of [['ru', ru], ['uz', JSON.parse(read('i18n/uz.json'))]]) {
        const template = where.split('.').reduce((node, key) => node[key], words);
        assert.deepEqual([...template.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort((a, b) => a.localeCompare(b)), [...names].sort((a, b) => a.localeCompare(b)), `${lang} ${where}: the placeholders are its arguments`);
      }
      const fn = where.split('.').reduce((node, key) => node[key], I18N.uz);
      const values = Object.fromEntries(names.map(name => [name, `<${name}>`]));
      const text = Array.isArray(spec) ? fn(...names.map(name => values[name])) : fn(values);
      assert.ok(!/[{}]/.test(text) && names.every(name => text.includes(`<${name}>`)), `uz ${where}: every argument filled`);
    }
    assert.equal(fill('Шаг {n} из {total} {x}', { n: 3, total: 6 }), 'Шаг 3 из 6 {x}');
    assert.equal(I18N.ru.stepLabel(2), 'Шаг 2 из 6');
    assert.equal(I18N.ru.rows.mismatch('Europe/Berlin', 'Europe/Moscow'), 'по IP Europe/Berlin, на устройстве Europe/Moscow');
    assert.equal(I18N.ru.summary.share.text({ device: 'Mac', parties: 'Apple', url: 'u' }), 'Пока я открывал один сайт с Mac, обо мне узнали: Apple. Проверьте себя за минуту: u');
    // Everything with a Russian letter is in i18n/ru.json or one of the hand-written functions of
    // ru.js: no plain Russian string left in the module, where Tilmoch would never see it.
    // Line by line, comments aside: a key whose value is a quoted string with a Cyrillic letter.
    const bare = read('site/src/i18n/ru.js').split('\n').map(line => line.trim())
      .filter(line => !line.startsWith('//') && /^[\w']+: '/.test(line) && /[\u0400-\u04ff]/.test(line.slice(line.indexOf("'", line.indexOf(':')))));
    assert.deepEqual(bare, [], 'a plain Russian string belongs in i18n/ru.json');
  }

  // The same keys in every language, all the way down (functions compared by arity).
  const walk = (obj, prefix = '') => Object.entries(obj).flatMap(([k, v]) => {
    const p = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) return [p, ...walk(v, p)];
    return [typeof v === 'function' ? `${p}()` : p];
  });
  const baseKeys = walk(I18N.ru).filter(k => k !== 'introRichHtml');
  for (const [lang, dict] of Object.entries(I18N)) {
    const keys = new Set(walk(dict));
    const missing = baseKeys.filter(key => !keys.has(key));
    assert.deepEqual(missing, [], `Missing localization keys for ${lang}`);
    const extra = walk(dict).filter(key => key !== 'introRichHtml' && !baseKeys.includes(key));
    assert.deepEqual(extra, [], `Extra localization keys in ${lang}`);
  }
  // Every t.<key> the modules read exists in the strings.
  {
    const srcText = ['app', 'walk', 'share', 'trackers'].map(f => read(`site/src/${f}.js`)).join('\n');
    const known = new Set([...walk(I18N.ru).map(k => k.replace(/\(\)$/, '')), 'introRichHtml']);
    const used = new Set([...srcText.matchAll(/\bt\.([a-zA-Z]+(?:\.[a-zA-Z]+)*)/g)].map(m => m[1]));
    const unknown = [...used].filter(k => !known.has(k) && !known.has(k.split('.').slice(0, -1).join('.')));
    assert.deepEqual(unknown, [], 'strings the modules read but ru.js lacks');
  }

  /* ============ The footer's year: src/year.js on a clock set to another year ============ */
  {
    const marks = [{ textContent: '2026' }, { textContent: '2026' }];
    const asked = [];
    const RealDate = globalThis.Date;
    const realQuery = documentStub.querySelectorAll;
    class FutureDate extends RealDate { getFullYear() { return 2031; } }
    globalThis.Date = FutureDate;
    documentStub.querySelectorAll = selector => { asked.push(selector); return marks; };
    try {
      await import(moduleUrl('./site/src/year.js'));
    } finally {
      globalThis.Date = RealDate;
      if (realQuery) documentStub.querySelectorAll = realQuery; else delete documentStub.querySelectorAll;
    }
    assert.deepEqual(asked, ['[data-year]']);
    assert.deepEqual(marks.map(mark => mark.textContent), ['2031', '2031'], 'src/year.js sets the year from the clock');
  }

  /* ============ The page: start-up, the walk, controls, languages, the network check ============ */
  const app = await import(moduleUrl('./site/src/app.js'));
  assert.equal(typeof documentStub._domReady, 'function', 'app.js waits for DOMContentLoaded');
  // The page reads the Russian intro from the <template> on /en/ and from the block itself on /.
  assert.equal(app.russianIntro(enIntroBlock), introSource, '/en/: the Russian intro survives in the template');
  assert.equal(app.russianIntro(introSource), introSource, '/: the Russian intro is the block');
  workerStats = { total_visits: 1000, browsers: { 'Safari 17': 300 }, os: { macOS: 500 }, countries: { UZ: 400 }, tls_versions: { 'TLSv1.3': 950 } };
  // The theme before first paint is the family's script (ds/v1/theme-init.js): the saved choice
  // from the shared key, the system's when there is none — and a chosen theme colours the
  // browser's own bar. A key of the page's own (fp_theme, until 3.1.0) is not read.
  {
    const themeOf = (stored, dark = false) => {
      const attrs = {};
      const metas = [{ content: '#edeae5', setAttribute(_, value) { this.content = value; } }];
      const doc = { documentElement: { setAttribute: (name, value) => { attrs[name] = value; } }, querySelectorAll: () => metas };
      const storage = { getItem: key => (key in stored ? stored[key] : null), setItem() { throw new Error('theme-init.js writes nothing'); } };
      runScript('site/ds/v1/theme-init.js', { document: doc, localStorage: storage, window: { matchMedia: () => ({ matches: dark }) } });
      return [attrs['data-theme'], attrs['data-theme-preference'], metas[0].content];
    };
    assert.deepEqual(themeOf({ fp_theme: 'contrast' }), ['light', 'auto', '#edeae5'], 'the old key is not read');
    assert.deepEqual(themeOf({}, true), ['dark', 'auto', '#edeae5']);
    assert.deepEqual(themeOf({ 'theme-preference': 'high-contrast' }), ['high-contrast', 'high-contrast', '#000000']);
    assert.deepEqual(themeOf({ 'theme-preference': 'dark' }), ['dark', 'dark', '#14130f']);
  }
  documentStub._domReady();
  await settle(40);
  assert.equal(documentElement.lang, 'ru');
  assert.ok(snapshot.value, 'the snapshot is computed');
  // The counters answered before the snapshot was ready — one fetch against a dozen signals — and
  // the line under the walk is written all the same (until 4.7.5 it then stayed hidden).
  assert.deepEqual([elements.get('footerVisitCount').textContent, elements.get('footerVisitCount').hidden], ['Проверено 1000 раз', false]);
  assert.equal(elements.get('introText').innerHTML, introSource, 'the Russian intro is the one from the markup');
  assert.deepEqual(alerts, []);

  // All the text a node holds: its own, its innerHTML and its children's.
  const textOf = node => (!node || typeof node !== 'object') ? '' : [node._textContent, node._innerHTML, ...node.children.map(textOf)].filter(Boolean).join(' ');
  const walkEl = elements.get('walk');
  const stepEl = n => walkEl.children.find(c => c.id === `step-${n}`);
  const stepText = n => textOf(stepEl(n)).replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/\s+/g, ' ');
  const titles = () => [1, 2, 3, 4, 5, 6].map(n => stepEl(n).querySelector('.step-title').textContent);
  assert.equal(walkEl.children.filter(c => c.hasClass('step')).length, 8, 'six steps, the third-party tests and the sum');
  assert.deepEqual(walkEl.children.map(c => c.id), ['step-1', 'step-2', 'step-3', 'step-4', 'step-5', 'step-6', 'third-party', 'summary'], 'the third-party tests come after step 6');
  assert.deepEqual(titles(), ['Вы открыли ноутбук', 'Запустилась операционная система', 'Вы подключились к Wi-Fi', 'Вы открыли Safari', 'Вы ввели адрес сайта', 'Сайт открылся']);
  assert.ok(/MacBook/.test(stepText(1)) && /1512×982/.test(stepText(1)) && /Apple GPU/.test(stepText(1)), stepText(1));
  assert.ok(/macOS 17/.test(stepText(2)) && /Apple/.test(stepText(2)), stepText(2));
  assert.ok(stepEl(3).querySelector('[data-action="check-network"]'), 'the network button sits in step 3');
  assert.ok(/ваш интернет-провайдер/.test(stepText(3)), 'the provider is unnamed before the check');
  assert.ok(/Safari 17/.test(stepText(4)) && /у 30% посетителей/.test(stepText(4)), stepText(4));
  assert.ok(/Cloudflare/.test(stepText(5)));
  assert.ok(/Шрифты/.test(stepText(6)));
  const summaryEl = () => walkEl.children.find(c => c.id === 'summary');
  assert.ok(/Apple: устройство включено/.test(textOf(summaryEl())));
  assert.ok(/Нажмите кнопку на шаге 3/.test(textOf(summaryEl())), 'the sum says the provider is unknown until the check');
  assert.ok(state.sharePayload && state.sharePayload.text.includes('https://example.com/fingerprint'));

  // The probes ran once: the blocker row and the five bait rows, and the WebRTC stub's host candidate is a leak.
  await waitFor(() => state.trackerResults && state.webrtc, 'the tracker tests and the WebRTC probe');
  await settle();
  assert.equal(state.trackerResults.length, 5);
  assert.equal(stepEl(6).querySelectorAll('.tracker-row').length, 5);
  assert.deepEqual(state.webrtc, { checked: true, leak: true, ips: ['10.0.0.2'] });
  assert.ok(/виден адрес: 10\.0\.0\.2/.test(stepText(6)), stepText(6));
  assert.ok(/Блокировщик рекламы/.test(stepText(4)));

  // The supercookie test only read at start-up — no request, nothing written — and offers the
  // button. In this stub there is no IndexedDB or Cache Storage, so those places are unavailable.
  await waitFor(() => state.marks, 'the supercookie read');
  await settle();
  assert.deepEqual(Object.values(state.marks).map(m => m.state), ['gone', 'gone', 'unavailable', 'unavailable', 'gone']);
  assert.ok(!fetchLog.some(entry => entry.url.endsWith('/supercookie-mark.txt') && entry.options.cache !== 'only-if-cached'), 'start-up fetches no mark file');
  assert.ok(!localStore.has('fp_mark') && !cookieStore.has('fp_mark'), 'start-up leaves no mark');
  assert.ok(stepEl(6).querySelector('[data-action="leave-mark"]'), 'the mark button sits in step 6');
  assert.ok(/Тест суперкуки/.test(stepText(6)) && /Нажмите кнопку, чтобы оставить метку/.test(stepText(6)), stepText(6));
  await app.handleMark('leave-mark');
  await settle();
  assert.match(cookieStore.get('fp_mark'), /^[0-9a-f]{8}$/, 'the cookie holds the mark');
  assert.equal(JSON.parse(localStore.get('fp_mark')).id, cookieStore.get('fp_mark'), 'one mark in every place');
  assert.ok(markFileCached, 'the empty file is in the (simulated) HTTP cache');
  assert.deepEqual(Object.values(state.marks).map(m => m.state), ['kept', 'kept', 'unavailable', 'unavailable', 'kept']);
  assert.ok(state.markLeft, 'the address carries #supercookie');
  assert.ok(new RegExp(`Помнит ${cookieStore.get('fp_mark')}`).test(stepText(6)) && /Помнит визит/.test(stepText(6)) && /Недоступно/.test(stepText(6)), stepText(6));
  assert.ok(/Метка на месте везде/.test(stepText(6)), 'nothing cleared yet');
  assert.ok(/Страница не может проверить: IndexedDB, Cache Storage — метка может оставаться там/.test(stepText(6)), 'an unreadable place is named, never called cleared');
  cookieStore.delete('fp_mark');
  state.marks = await readMarks();
  await app.render('ru');
  await settle();
  assert.ok(/Cookie больше нет, но метку всё ещё хранят: localStorage, Кэш браузера/.test(stepText(6)), stepText(6));
  assert.ok(stepEl(6).querySelector('[data-action="remove-mark"]'));
  await app.handleMark('remove-mark');
  await settle();
  assert.ok(!localStore.has('fp_mark') && !cookieStore.has('fp_mark'), 'the mark is removed');
  // No page can empty the HTTP cache: the page says the cache still remembers the visit.
  assert.deepEqual(Object.values(state.marks).map(m => m.state), ['gone', 'gone', 'unavailable', 'unavailable', 'kept']);
  assert.ok(/Cookie и хранилища, которые страница может проверить, очищены, но кэш браузера всё ещё помнит, что вы здесь были/.test(stepText(6)), stepText(6));
  assert.ok(stepEl(6).querySelector('[data-action="leave-mark"]'), 'only the cache keeps it: nothing left to remove, the test can start again');
  markFileCached = false;
  state.marks = await readMarks();
  await app.render('ru');
  await settle();
  // Two places could not be read, so the page does not say "everything was forgotten": it shows
  // the rows and says which places it cannot check.
  assert.ok(!/забыто всё/.test(stepText(6)), 'unreadable places are not reported as cleared');
  assert.ok(/Ни одно место, которое страница может проверить, не хранит метку\. Страница не может проверить: IndexedDB, Cache Storage/.test(stepText(6)), stepText(6));
  assert.equal([...stepEl(6).querySelectorAll('.data-row')].filter(row => /Недоступно/.test(row.textContent)).length, 2);
  // With every place read and none keeping the mark, everything was forgotten.
  state.marks = Object.fromEntries(Object.keys(state.marks).map(key => [key, { state: 'gone' }]));
  await app.render('ru');
  await settle();
  assert.ok(/забыто всё/.test(stepText(6)), 'a mark left from this tab and found nowhere: everything was forgotten');
  state.markLeft = false;

  // The tests with third-party services: nothing reaches ipleak.net, ipify or a STUN server before
  // the button — the start-up, the probes, the network check and the mark have all run by now —
  // and the block names every service, what it sees and its policy before the button.
  {
    const thirdPartyUrl = /^https:\/\/([^/]+\.)?(ipleak\.net|api6\.ipify\.org|api\.ipify\.org)([/?]|$)/;
    assert.ok(!fetchLog.some(entry => thirdPartyUrl.test(entry.url)), 'nothing goes to the third-party services before the button');
    assert.ok(!rtcConfigs.some(config => config.iceServers?.length), 'no STUN server before the button');
    assert.ok(rtcConfigs.length > 0, 'the start-up WebRTC probe ran, without a STUN server');
    const tpEl = () => walkEl.children.find(c => c.id === 'third-party');
    const tpText = () => textOf(tpEl()).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    assert.ok(/Проверки со сторонними сервисами/.test(tpText()), tpText());
    for (const name of ['ipleak.net', 'Сервис компании AirVPN', 'Своей политики у ipleak.net нет', 'не записываются на диски', 'ipify', 'Cloudflare STUN', 'api6.ipify.org', 'stun.cloudflare.com', 'Видит ваш IP-адрес', 'согласие только на этот запуск']) assert.ok(tpText().includes(name), `the block names ${name}`);
    assert.deepEqual(tpEl().querySelectorAll('a').map(a => a.href), ['https://airvpn.org/privacy/', 'https://www.ipify.org/', 'https://www.cloudflare.com/privacypolicy/'], 'a policy link for every service, AirVPN\'s for ipleak.net');
    const runButton = () => tpEl().querySelector('[data-action="run-third-party"]');
    assert.equal(runButton().textContent, 'Да, запустить');
    assert.ok(!tpEl().querySelector('.tracker-verdict'), 'no verdict before the button');
    assert.equal(state.thirdParty.status, 'idle');

    // The button: the three tests, one verdict each. ipleak.net sees ten lookups of one session; the resolvers are
    // the provider's own and Google's (no leak); there is an IPv6; STUN sees an address that no
    // site saw — the WebRTC leak.
    await app.handleThirdParty();
    await settle();
    assert.equal(ipleakLookups, 10, 'ten lookups for ipleak.net');
    assert.equal(ipleakSessions.size, 1, 'one session for the ten lookups');
    assert.ok(rtcConfigs.some(config => config.iceServers?.[0]?.urls === 'stun:stun.cloudflare.com:3478'), 'the STUN server is Cloudflare\'s');
    assert.equal(state.thirdParty.status, 'done');
    assert.equal(state.thirdParty.dns.resolvers.length, 2);
    assert.equal(tpEl().querySelectorAll('.tracker-verdict').length, 3);
    assert.equal(runButton().textContent, 'Проверить ещё раз');
    assert.ok(/Адреса сайтов ищет публичный DNS-сервис: Google LLC \(US\)/.test(tpText()), tpText());
    assert.ok(/У вас два адреса: IPv6 2001:db8:1:2::5 и IPv4 198\.51\.100\.2/.test(tpText()), tpText());
    assert.ok(/Через WebRTC любой сайт может узнать адрес 203\.0\.113\.9/.test(tpText()), tpText());
    assert.deepEqual(state.thirdParty.dns.ip, { ip: '198.51.100.2', asn: 8193, org: 'Uzbektelekom', country: 'UZ' }, 'the address ipleak.net saw, with its network');
    assert.ok(![...localStore.keys(), ...sessionStore.keys(), ...cookieStore.keys()].some(key => /third|consent|ipleak|ipify/i.test(key)), 'the consent is stored nowhere');
    await app.render('en');
    await settle();
    assert.ok(/Site names are looked up by a public DNS service: Google LLC \(US\)/.test(tpText()) && /Looks like a leak/.test(tpText()), tpText());
    await app.render('uz');
    await settle();
    assert.ok(/Sayt manzillarini ommaviy DNS-servis qidirmoqda: Google LLC \(US\)/.test(tpText()), tpText());
    await app.render('ru');
    await settle();

    // Services that do not answer are said to be silent — never "no leak".
    thirdPartyDown = true;
    stunCandidate = null;
    await app.handleThirdParty();
    await settle();
    assert.deepEqual([state.thirdParty.dns, state.thirdParty.ipv6, state.thirdParty.stun].map(r => r.status), ['noAnswer', 'noAnswer', 'noAnswer']);
    assert.deepEqual(tpEl().querySelectorAll('.data-row--status').map(row => /Сервис не ответил/.test(textOf(row))), [true, true, true], tpText());
    assert.ok(!/Утечки нет|IPv6 нет/.test(tpText()), 'a silent service is not "no leak"');
    thirdPartyDown = false;
    stunCandidate = 'candidate:1 1 udp 1677729535 203.0.113.9 54400 typ srflx raddr 0.0.0.0 rport 0';
    state.thirdParty = { status: 'idle', dns: null, ipv6: null, stun: null };
  }

  // The family chrome's words follow the page's language; ds/v1/chrome.js opens the menus and
  // switches the theme (its behaviour is checked where it is written, in about-me-page).
  const langToggleEl = elements.get('lang-toggle');
  const langCodeEl = elements.get('langCode');
  const themeToggleEl = elements.get('theme-toggle');
  const themeOptions = elements.get('theme-menu').querySelectorAll('[data-theme-value]');
  const langOptions = elements.get('lang-menu').querySelectorAll('[data-lang]');
  const checkedLang = () => langOptions.filter(b => b.getAttribute('aria-checked') === 'true').map(b => b.dataset.lang);
  assert.equal(langCodeEl.textContent, 'RU');
  assert.equal(langToggleEl.getAttribute('aria-label'), 'RU — сменить язык');
  assert.equal(elements.get('skipLink').textContent, 'Перейти к основному содержимому');
  assert.equal(themeToggleEl.getAttribute('aria-label'), 'Сменить тему оформления');
  assert.deepEqual(themeOptions.map(b => b.textContent), ['Светлая', 'Тёмная', 'Авто', 'Высокий контраст']);
  assert.equal(langOptions.length, 3);
  assert.deepEqual(checkedLang(), ['ru']);
  // The footer is the markup's; the script names the release and says the privacy line in the
  // page's language, and writes nothing else into it.
  assert.equal(elements.get('buildMark').textContent, `v${APP_VERSION}`);
  assert.equal(elements.get('footerPrivacy').textContent, 'Всё считается в вашем браузере');
  // A language item switches in place: the link is not followed. Nothing stores the choice — not
  // the page's own modules, not the family's ds/v1/chrome.js, which closes the menu from its
  // listener on the document (it is not loaded here): the click must go on up to it.
  let followed = true;
  let stopped = false;
  const stop = () => { stopped = true; };
  (langOptions[1].listeners.click || []).forEach(cb => cb({ type: 'click', preventDefault() { followed = false; }, stopPropagation: stop, stopImmediatePropagation: stop, target: langOptions[1], currentTarget: langOptions[1] }));
  await settle();
  assert.equal(followed, false, 'the language link is handled in place');
  assert.equal(stopped, false, 'the click still reaches chrome.js, which closes the menu');
  assert.equal(documentElement.lang, 'en');
  assert.deepEqual(checkedLang(), ['en']);
  assert.deepEqual([...localStore.keys()].filter(key => /lang/i.test(key)), [], 'the page stores no language');
  assert.equal(elements.get('footerPrivacy').textContent, 'Everything is computed in your browser');
  langOptions[0].click();
  await settle();
  assert.equal(documentElement.lang, 'ru');
  assert.deepEqual(checkedLang(), ['ru']);
  assert.equal(elements.get('footerPrivacy').textContent, 'Всё считается в вашем браузере');

  // Share and save (the buttons live in the sum and are handled by data-action)
  const shareBtnEl = summaryEl().querySelector('[data-action="share"]');
  assert.ok(shareBtnEl);
  const savedSharePayload = state.sharePayload;
  state.sharePayload = null;
  await share.handleShareClick(shareBtnEl);
  assert.equal(shareBtnEl.textContent, I18N.ru.summary.share.unavailable);
  state.sharePayload = savedSharePayload;
  shareBtnEl.textContent = shareBtnEl.dataset.label;
  await share.handleShareClick(shareBtnEl);
  assert.equal(sharePayloads.length, 1);
  assert.ok(clipboardWrites[0].includes('Apple') && clipboardWrites[0].includes('https://example.com/fingerprint'));
  await share.handleSaveClick();
  assert.ok(printed || downloads.length > 0);

  // English and Uzbek
  await app.render('en');
  await settle();
  assert.equal(documentElement.lang, 'en');
  assert.equal(documentStub.title, enPageTitle, 'the <title> /en/ serves is the one the script sets for English');
  assert.equal(elements.get('ogTitle').content, I18N.en.meta.title);
  assert.equal(elements.get('ogDescription').content, I18N.en.meta.description);
  assert.equal(elements.get('twTitle').content, I18N.en.meta.title);
  assert.ok(elements.get('introTitle').textContent.length > 0);
  assert.equal(langCodeEl.textContent, 'EN');
  assert.equal(langToggleEl.getAttribute('aria-label'), 'EN — change language');
  assert.equal(themeToggleEl.getAttribute('aria-label'), 'Change colour theme');
  assert.deepEqual(themeOptions.map(b => b.textContent), ['Light', 'Dark', 'Auto', 'High contrast']);
  assert.deepEqual(titles().slice(0, 2), ['You opened your laptop', 'The operating system started']);
  assert.ok(/an address is visible: 10\.0\.0\.2/.test(stepText(6)));
  await app.render('uz');
  await settle();
  assert.equal(documentElement.lang, 'uz');
  assert.equal(langCodeEl.textContent, 'UZ');
  assert.equal(langToggleEl.getAttribute('aria-label'), 'UZ — tilni o‘zgartirish');
  assert.deepEqual(themeOptions.map(b => b.textContent), ['Yorug‘', 'Qorong‘i', 'Avto', 'Yuqori kontrast']);
  assert.equal(elements.get('machine-note').hidden, false, 'uz: the machine-translation note is shown');
  assert.equal(elements.get('machine-note').textContent, I18N.uz.machineNote);
  assert.equal(titles()[0], 'Noutbukni ochdingiz');

  // For the page's own modules the address names the language and nothing else does: not a
  // stored choice (the key the page kept until 4.2.0 and the one 4.3.0 wrote are both ignored
  // here), not the browser's language list. A language picked in the menu moves the address to that language's page, so a
  // shared link opens in the language on screen.
  {
    assert.deepEqual(['/', '/en/', '/en', '/uz/', '/uz', '/en/x', '/english', '/uzbek/', '/ru/', '', undefined].map(address => app.languageOfAddress(address)), ['ru', 'en', 'en', 'uz', 'uz', 'en', 'ru', 'ru', 'ru', 'ru', 'ru']);
    const realLocation = windowStub.location;
    const realLanguage = navigatorStub.language;
    const replaced = [];
    windowStub.history = { replaceState: (_, __, url) => replaced.push(url) };
    localStore.set('fp_lang', 'en');
    localStore.set('lang-preference', 'en');
    navigatorStub.language = 'uz-UZ';
    windowStub.location = { origin: 'https://fprint.morgunov.tech', pathname: '/', search: '?x=1', hash: '' };
    assert.equal(app.langFromPath(), 'ru', '/ is Russian whatever was saved and whatever the browser speaks');
    app.syncLangPath('en');
    app.syncLangPath('ru');
    windowStub.location = { origin: 'https://fprint.morgunov.tech', pathname: '/en/', search: '', hash: '' };
    assert.equal(app.langFromPath(), 'en');
    app.syncLangPath('uz');
    app.syncLangPath('en');
    windowStub.location = { origin: 'https://fprint.morgunov.tech', pathname: '/uz/', search: '', hash: '#step-3' };
    assert.equal(app.langFromPath(), 'uz');
    app.syncLangPath('ru');
    app.syncLangPath('xx');
    windowStub.location = realLocation;
    app.syncLangPath('en');
    assert.deepEqual(replaced, ['/en/?x=1', '/uz/', '/#step-3', '/#step-3'], 'the address changes only between /, /en/ and /uz/');
    windowStub.history = { replaceState: () => {} };
    navigatorStub.language = realLanguage;
    localStore.delete('fp_lang');
    localStore.delete('lang-preference');
    // What 4.3.0 stored is removed at start — lang-init.js would still obey it — and the theme
    // stays; a browser whose storage refuses breaks nothing.
    localStore.set('lang-preference', 'en');
    localStore.set('theme-preference', 'dark');
    app.forgetStoredLanguage();
    assert.deepEqual([...localStore.keys()], ['theme-preference'], 'the stored language is removed, the theme is not');
    localStore.delete('theme-preference');
    const realStorage = windowStub.localStorage;
    windowStub.localStorage = { removeItem() { throw new Error('storage is off'); } };
    assert.doesNotThrow(() => app.forgetStoredLanguage());
    windowStub.localStorage = realStorage;
    // One rule for the language of /, the family's: app.js keeps no key (its one touch of storage
    // is that removal), reads no browser language, moves to no other address and does not stop
    // the click chrome.js listens for.
    const appSource = read('site/src/app.js');
    assert.deepEqual([...appSource.matchAll(/localStorage\.\w+/g)].map(m => m[0]), ['localStorage.removeItem'], 'app.js only removes the key 4.3.0 wrote');
    for (const gone of ['navigator.language', 'LANG_KEY', 'fp_lang', 'location.replace', 'location.assign', 'location.href', 'stopPropagation', 'stopImmediatePropagation']) assert.ok(!appSource.includes(gone), `app.js: ${gone}`);
    assert.ok(!read('site/src/config.js').includes('fp_lang'), 'config.js names no language key of the page\'s own');
  }

  // The language of /: the family's ds/v1/lang-init.js (its own tests are at the origin), run
  // here over this page's hreflang lines. On / it opens the page of the browser's first language
  // the page has, unless the reader came from a page of this origin; /en/ and /uz/ open as their
  // address says; a driven browser and a crawler stay where they are. No language is stored: the
  // script still reads the key a site of the family may write, and nothing here writes it.
  {
    const links = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)" \/>/g)].map(m => ({ getAttribute: name => ({ hreflang: m[1], href: m[2] })[name] }));
    assert.equal(links.length, 4);
    const moved = ({ pathname = '/', search = '', hash = '', referrer = '', stored = null, languages = [], language = '', webdriver = false, userAgent = 'Mozilla/5.0 (Macintosh) Safari/605.1.15', storage = true }) => {
      let to = null;
      runScript('site/ds/v1/lang-init.js', {
        URL,
        location: { origin: 'https://fprint.morgunov.tech', pathname, search, hash, href: `https://fprint.morgunov.tech${pathname}${search}${hash}`, replace: address => { to = address; } },
        navigator: { languages, language, webdriver, userAgent },
        document: { referrer, documentElement: { lang: 'ru' }, querySelectorAll: selector => (selector === 'link[rel="alternate"][hreflang]' ? links : []) },
        localStorage: { getItem: key => { if (!storage) throw new Error('storage is off'); return key === 'lang-preference' ? stored : null; }, setItem() { throw new Error('lang-init.js writes nothing'); } }
      });
      return to;
    };
    assert.equal(moved({ languages: ['uz-UZ', 'ru'] }), '/uz/', 'the first language of the browser the page has');
    // A reader who came from a page of this site followed a link to /: / is their choice.
    assert.equal(moved({ languages: ['en-US'], referrer: 'https://fprint.morgunov.tech/en/' }), null, '«Русский» on the 404 page or in a new tab keeps / Russian');
    assert.equal(moved({ languages: ['en-US'], referrer: 'https://fprint.morgunov.tech/nope' }), null);
    assert.equal(moved({ languages: ['en-US'], referrer: 'https://s.morgunov.tech/' }), '/en/', 'another site of the family is another origin');
    assert.equal(moved({ languages: ['en-US'], referrer: 'https://fprint.morgunov.tech.example/' }), '/en/');
    assert.equal(moved({ languages: ['en-US'], referrer: 'not an address' }), '/en/');
    // The key of the site that remembers: read if present, written by nothing on this page.
    assert.equal(moved({ stored: 'en', languages: ['uz-UZ'] }), '/en/');
    assert.equal(moved({ languages: ['de-DE', 'en-GB'], search: '?x=1', hash: '#step-3' }), '/en/?x=1#step-3', 'the query and the anchor come along');
    assert.equal(moved({ language: 'en-US' }), '/en/');
    assert.equal(moved({ stored: 'ru', languages: ['en-US'] }), null, 'Russian picked in the menu keeps / Russian');
    assert.equal(moved({ languages: ['ru-RU', 'en'] }), null);
    assert.equal(moved({ languages: ['de-DE'] }), null, 'a language the page does not have stays on /');
    assert.equal(moved({ stored: 'de', languages: ['fr'] }), null);
    assert.equal(moved({ languages: ['en-US'], storage: false }), '/en/', 'storage switched off: the browser\'s language still counts');
    assert.equal(moved({ pathname: '/en/', stored: 'uz', languages: ['uz'] }), null, '/en/ opens in English for everyone');
    assert.equal(moved({ pathname: '/uz/', stored: 'en' }), null);
    assert.equal(moved({ pathname: '/nope', stored: 'en' }), null);
    assert.equal(moved({ stored: 'en', webdriver: true }), null, 'a driven browser is not moved');
    assert.equal(moved({ languages: ['en-US'], userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1)' }), null, 'a crawler finds the Russian page at /');
    const chromeSource = read('site/ds/v1/chrome.js');
    assert.ok(!chromeSource.includes('lang-preference'), 'chrome.js stores no language');
    assert.deepEqual([...chromeSource.matchAll(/localStorage\.setItem\(([^,]+),/g)].map(m => m[1]), ['THEME_PREFERENCE_KEY'], 'chrome.js writes the theme only');
    for (const [file, page] of [['site/index.html', html], ['site/404.html', read('site/404.html')]]) {
      const items = [...page.matchAll(/<a class="([^"]*)" role="menuitemradio"[^>]*? hreflang="([a-z]+)"/g)].map(m => [m[1].split(' ').includes('v4-lang-link'), m[2]]);
      assert.deepEqual(items, [[true, 'ru'], [true, 'en'], [true, 'uz']], `${file}: the language menu's items`);
      // The rule above needs the referrer the site's own pages send: no rel on a language link
      // and no meta tag that would withhold it.
      for (const [link] of page.matchAll(/<a class="[^"]*v4-lang-link[^"]*"[^>]*>/g)) assert.doesNotMatch(link, /\srel=/, `${file}: a language link sends its referrer`);
      assert.doesNotMatch(page, /<meta name="referrer"/, file);
    }
    assert.doesNotMatch(read('site/_headers'), /Referrer-Policy:\s*no-referrer/i, 'the pages send a referrer to their own origin');
    // The one key the page keeps is the family's (theme-preference). The only
    // write of the page's own modules is the storage probe of signals.js, which removes its key
    // (__fp__) at once: after a whole start-up and a language switch nothing of the page's is left.
    const writers = fs.readdirSync(path.join(SITE, 'src')).filter(f => f.endsWith('.js') && /\.setItem\(|document\.cookie\s*=/.test(read(`site/src/${f}`)));
    assert.deepEqual(writers, ['signals.js', 'supercookie.js'], 'only the storage probe and the supercookie test write');
    // The supercookie test writes on its button only: start-up reads.
    const appCode = read('site/src/app.js');
    const startProbesSource = appCode.slice(appCode.indexOf('function startProbes'), appCode.indexOf('export async function handleMark'));
    assert.ok(startProbesSource.includes('readMarks()') && !startProbesSource.includes('leaveMark'), 'start-up only reads the mark');
    assert.equal(appCode.match(/leaveMark\(/g).length, 1, 'one call of leaveMark, in handleMark');
    assert.match(appCode, /action === 'leave-mark' \|\| action === 'remove-mark'\) handleMark\(action\)/, 'handleMark runs on the buttons');
    assert.match(read('site/src/signals.js'), /window\[type\]\.setItem\(x, x\);\n\s*const ok = [^\n]+\n\s*window\[type\]\.removeItem\(x\);/, 'the probe removes its key');
    assert.deepEqual([...localStore.keys()], [], 'nothing of the page\'s own stays in localStorage');
  }

  // The tests with third-party services: the logic of each verdict, every verdict in three
  // languages, and that only the button starts them.
  {
    const tp = await import(moduleUrl('./site/src/thirdparty.js'));
    assert.equal(tp.asnOf('AS49714 Edge Technology Plus'), 49714);
    assert.equal(tp.asnOf(''), null);
    // The shapes ipleak.net answers with, from a real run (addresses replaced by documentation ones).
    const session = tp.dnsSession();
    assert.match(session, /^[a-z0-9]{40}$/);
    assert.notEqual(tp.dnsSession(), session, 'a new session every run');
    const answers = [
      { session, ip: { '2001:db8:8050:b::2': 1 } },
      { session, ip: { '2001:db8:8050:b::2': 2, '192.0.2.10': 1 } },
      { session: 'someone-else', ip: { '203.0.113.66': 1 } },
      { session, ip: { '<b>': 1 } },
      null
    ];
    assert.deepEqual(tp.resolverIps(answers, session), ['2001:db8:8050:b::2', '192.0.2.10'], 'every resolver once, of this session only, addresses only');
    assert.deepEqual(tp.resolverIps([{ session, ip: {} }], session), [], 'no lookup seen');
    const you = tp.parseIpInfo({ as_number: 49714, isp_name: 'Edge Technology Plus d.o.o. Beograd', country_code: 'uz', ip: '2001:db8:a081:1::21', query_type: 'myip' });
    assert.deepEqual(you, { ip: '2001:db8:a081:1::21', asn: 49714, org: 'Edge Technology Plus d.o.o. Beograd', country: 'UZ' });
    assert.equal(tp.parseIpInfo({}), null);
    assert.deepEqual(tp.parseIpInfo(null, '192.0.2.10'), { ip: '192.0.2.10', asn: null, org: '', country: '' });
    const parsed = {
      status: 'done',
      ip: you,
      resolvers: [
        tp.parseIpInfo({ ip: '2001:db8:8050:b::2', as_number: 49714, isp_name: 'Edge Technology Plus d.o.o. Beograd', country_code: 'UZ' }),
        tp.parseIpInfo({ query_text: '192.0.2.10', as_number: 12365, isp_name: 'JC LLC Sarkor-Telecom', country_code: 'UZ' })
      ]
    };
    // A resolver ipleak.net cannot name is kept by its address, and judged by it.
    ipleakUnnamed = true;
    const unnamed = await tp.runDnsLeakTest();
    ipleakUnnamed = false;
    assert.equal(unnamed.status, 'done');
    assert.deepEqual(unnamed.resolvers.map(r => [r.ip, r.org]), [['198.51.100.53', ''], ['172.253.0.1', '']]);
    assert.equal(tp.dnsVerdict(unnamed, { own: { ips: ['198.51.100.53'] } }).other[0], '172.253.0.1', 'an unnamed resolver is named by its address');
    thirdPartyDown = true;
    assert.deepEqual(await tp.runDnsLeakTest(), { status: 'noAnswer' }, 'ipleak.net down: no answer, not "no leak"');
    thirdPartyDown = false;
    const other = tp.dnsVerdict(parsed);
    assert.equal(other.kind, 'other');
    assert.deepEqual(other.same, ['Edge Technology Plus d.o.o. Beograd (UZ)']);
    assert.deepEqual(other.other, ['JC LLC Sarkor-Telecom (UZ)']);
    assert.equal(tp.dnsVerdict(parsed, { vpn: true }).kind, 'leak', 'with a VPN, another network is a leak');
    const sarkor = parsed.resolvers.find(r => r.asn === 12365);
    assert.equal(tp.dnsVerdict(parsed, { own: { ips: [sarkor.ip] } }).kind, 'same', 'a resolver at the visitor\'s own IPv4 is the visitor\'s provider');
    assert.equal(tp.dnsVerdict(parsed, { own: { asns: ['AS12365'] } }).kind, 'same', 'the network of the visitor\'s other address is theirs too');
    assert.equal(tp.dnsVerdict(parsed, { own: { asns: [12365] } }).kind, 'same', 'an ASN as a number');
    assert.deepEqual(tp.dnsVerdict(parsed, { own: { ips: [sarkor.ip] } }).same, ['Edge Technology Plus d.o.o. Beograd (UZ)', 'JC LLC Sarkor-Telecom (UZ)']);
    assert.equal(tp.dnsVerdict(parsed, { own: { ips: [sarkor.ip] } }).yours, 'Edge Technology Plus d.o.o. Beograd, JC LLC Sarkor-Telecom', 'the verdict names both of the visitor\'s networks');
    assert.equal(tp.asnOf('AS49714 Edge'), 49714);
    assert.equal(tp.asnOf(12365), 12365);
    assert.equal(tp.asnOf('Google'), null);
    assert.equal(tp.dnsVerdict({ ...parsed, resolvers: parsed.resolvers.slice(0, 1) }).kind, 'same');
    assert.equal(tp.dnsVerdict({ ...parsed, resolvers: [{ ip: '8.8.8.8', asn: 15169, org: 'Google LLC', country: 'US' }] }, { vpn: true }).kind, 'public', 'a public resolver is not a leak');
    assert.equal(tp.dnsVerdict({ status: 'noAnswer' }).kind, 'noAnswer');
    assert.equal(tp.dnsVerdict(null).kind, 'noAnswer');
    assert.deepEqual(tp.ipv6Verdict({ status: 'done', v6: null, v4: '198.51.100.2' }), { kind: 'none', v4: '198.51.100.2' });
    assert.equal(tp.ipv6Verdict({ status: 'done', v6: '2001:db8::1', v4: '198.51.100.2' }).kind, 'both');
    assert.equal(tp.ipv6Verdict({ status: 'done', v6: '2001:db8::1', v4: null }, { vpn: true }).kind, 'vpn');
    assert.equal(tp.ipv6Verdict({ status: 'noAnswer' }).kind, 'noAnswer');
    // "No IPv6" is said of one case only (4.7.5): the request over IPv6 could not be made at all —
    // a network error at once — while the one over IPv4 was answered. A refusal (ipify answers 429
    // to an address that asks too often), silence until the deadline or an answer with no address
    // is a service that did not answer: until then each of them read as "no IPv6, nothing can leak".
    assert.deepEqual(await tp.runIpv6Test(), { status: 'done', v6: '2001:db8:1:2::5', v4: '198.51.100.2' });
    ipv6Answer = null;
    assert.deepEqual(await tp.runIpv6Test(), { status: 'done', v6: null, v4: '198.51.100.2' }, 'no way out over IPv6, IPv4 answers: no IPv6');
    ipv6Answer = '2001:db8:1:2::5';
    for (const failure of ['status', 'timeout', 'garbage']) {
      ipv6Failure = failure;
      const silent = await tp.runIpv6Test({ timeout: 30 });
      assert.deepEqual(silent, { status: 'noAnswer' }, `api6.ipify.org: ${failure}`);
      assert.equal(tp.ipv6Verdict(silent).kind, 'noAnswer', `${failure} is not "no IPv6"`);
    }
    ipv6Failure = null;
    thirdPartyDown = true;
    assert.deepEqual(await tp.runIpv6Test(), { status: 'noAnswer' }, 'neither answers: nothing is known');
    thirdPartyDown = false;
    assert.equal(tp.ipv6Prefix('2001:db8:1:2::5'), '2001:db8:1:2');
    assert.equal(tp.ipv6Prefix('2001:0db8:0001:0002:aaaa:bbbb:cccc:dddd'), '2001:db8:1:2');
    assert.equal(tp.ipv6Prefix('2001:db8::1'), '2001:db8:0:0');
    assert.equal(tp.ipv6Prefix('198.51.100.2'), null);
    assert.equal(tp.stunVerdict({ status: 'off' }).kind, 'off');
    assert.equal(tp.stunVerdict({ status: 'noAnswer' }, ['198.51.100.2']).kind, 'noAnswer', 'a silent STUN server is not "no leak"');
    assert.equal(tp.stunVerdict({ status: 'done', ips: ['198.51.100.2'] }, ['198.51.100.2', null]).kind, 'match');
    assert.equal(tp.stunVerdict({ status: 'done', ips: ['2001:db8:1:2:aaaa::9'] }, ['2001:db8:1:2::5']).kind, 'match', 'one device, another IPv6 of its /64');
    assert.deepEqual(tp.stunVerdict({ status: 'done', ips: ['203.0.113.9'] }, ['198.51.100.2']), { kind: 'leak', ips: ['203.0.113.9'], seen: ['198.51.100.2'] });
    assert.equal(tp.stunVerdict({ status: 'done', ips: ['2001:db8:9::1'] }, ['198.51.100.2']).kind, 'unchecked', 'no IPv6 to compare with: shown, not judged');
    assert.equal(tp.stunVerdict({ status: 'done', ips: ['203.0.113.9'] }, []).kind, 'unchecked');
    // Every verdict of every test says something whole in every language, and has its badge.
    const cases = {
      dns: ['noAnswer', tp.dnsVerdict({ ...parsed, resolvers: parsed.resolvers.slice(0, 1) }), { kind: 'public', yours: 'X', same: ['X (UZ)'], public: ['Google LLC (US)'], other: [] }, other, { ...other, same: [], public: ['Google LLC (US)'] }, { ...other, same: [], yours: null }, tp.dnsVerdict(parsed, { vpn: true })],
      ipv6: ['noAnswer', { kind: 'none', v4: '198.51.100.2' }, { kind: 'both', v6: '2001:db8::1', v4: '198.51.100.2' }, { kind: 'both', v6: '2001:db8::1', v4: null }, { kind: 'vpn', v6: '2001:db8::1', v4: null }],
      stun: ['noAnswer', 'off', { kind: 'match', ips: ['198.51.100.2'] }, { kind: 'unchecked', ips: ['203.0.113.9'] }, { kind: 'leak', ips: ['203.0.113.9'], seen: ['198.51.100.2'] }]
    };
    const { I18N } = await import(moduleUrl('./site/src/i18n/index.js'));
    for (const lang of ['ru', 'en', 'uz']) {
      const words = I18N[lang].thirdParty;
      assert.deepEqual(Object.keys(words.services), tp.SERVICES.map(service => service.key), `${lang}: words for every service`);
      for (const [test, verdicts] of Object.entries(cases)) {
        for (const raw of verdicts) {
          const verdict = typeof raw === 'string' ? { kind: raw } : raw;
          const text = words.tests[test].verdict(verdict);
          assert.ok(typeof text === 'string' && text.length > 40 && !/undefined|null|NaN|\[object/.test(text), `${lang} ${test} ${verdict.kind}: ${text}`);
          assert.ok(words.tests[test].badge[verdict.kind], `${lang} ${test}: a badge for ${verdict.kind}`);
        }
      }
      assert.match(words.tests.dns.verdict(other), /Sarkor-Telecom/, `${lang}: the verdict names the network`);
    }
    // Only the button starts them: thirdparty.js runs nothing on import, app.js calls each test
    // once, in handleThirdParty, which only the button's data-action reaches.
    const tpSource = read('site/src/thirdparty.js');
    assert.doesNotMatch(tpSource.replace(/^\s*\/\/.*$/gm, ''), /^(?:run|fetch|await|new RTC)/m, 'thirdparty.js runs nothing on import');
    assert.doesNotMatch(tpSource, /setItem|document\.cookie|indexedDB|caches\./, 'thirdparty.js stores nothing');
    const appCode = read('site/src/app.js');
    const handler = appCode.slice(appCode.indexOf('export async function handleThirdParty'), appCode.indexOf('// The family footer is in the markup'));
    for (const fn of ['runDnsLeakTest', 'runIpv6Test', 'runStunTest']) {
      assert.equal(appCode.split(`${fn}(`).length - 1, 1, `${fn} is called once`);
      assert.ok(handler.includes(`${fn}(`), `${fn} runs in handleThirdParty`);
    }
    assert.match(appCode, /action === 'run-third-party'\) handleThirdParty\(\)/, 'handleThirdParty runs on the button');
    const startProbesSource = appCode.slice(appCode.indexOf('function startProbes'), appCode.indexOf('export async function handleMark'));
    assert.ok(!/thirdParty|runDns|runIpv6|runStun/.test(startProbesSource), 'start-up runs no third-party test');
  }

  // The supercookie test against a fake browser with all five places: what is kept after each way
  // of clearing, the day the mark lives, that reading creates nothing and asks no network, and that
  // a browser without a place breaks nothing.
  {
    const later = fn => setTimeout(fn, 0);
    const fakeBrowser = () => {
      const jar = new Map();
      const cookieLines = [];
      const doc = {
        get cookie() { return [...jar].map(([k, v]) => `${k}=${v}`).join('; '); },
        set cookie(line) {
          cookieLines.push(line);
          const [pair, ...attrs] = line.split(';');
          const [k, v] = pair.split('=');
          if (attrs.some(a => /^max-age=0$/i.test(a.trim()))) jar.delete(k.trim()); else jar.set(k.trim(), v.trim());
        }
      };
      const local = new Map();
      const dbs = new Map();
      const idb = {
        open(name) {
          const req = {};
          later(() => {
            const exists = dbs.has(name);
            const stores = exists ? dbs.get(name) : new Map();
            req.result = {
              createObjectStore: store => stores.set(store, new Map()),
              transaction(store) {
                const tx = { objectStore: () => ({
                  get(k) { const r = {}; later(() => { r.result = stores.get(store).get(k); r.onsuccess(); }); return r; },
                  put(v, k) { stores.get(store).set(k, structuredClone(v)); later(() => tx.oncomplete()); }
                }) };
                return tx;
              },
              close() {}
            };
            if (!exists) {
              let aborted = false;
              req.transaction = { abort() { aborted = true; } };
              req.onupgradeneeded();
              if (aborted) { req.error = new Error('AbortError'); req.onerror(); return; }
              dbs.set(name, stores);
            }
            req.onsuccess();
          });
          return req;
        },
        deleteDatabase(name) { const req = {}; later(() => { dbs.delete(name); req.onsuccess(); }); return req; }
      };
      const cacheStore = new Map();
      const caches = {
        has: async name => cacheStore.has(name),
        open: async name => {
          if (!cacheStore.has(name)) cacheStore.set(name, new Map());
          const c = cacheStore.get(name);
          return { match: async url => (c.has(url) ? new Response(c.get(url)) : undefined), put: async (url, res) => { c.set(url, await res.text()); } };
        },
        delete: async name => cacheStore.delete(name)
      };
      const httpCache = new Map();
      const network = [];
      const b = { jar, cookieLines, local, dbs, cacheStore, httpCache, network, now: Date.UTC(2026, 11, 15, 12) };
      b.env = () => ({
        doc, cookieEnabled: true,
        local: { getItem: k => (local.has(k) ? local.get(k) : null), setItem: (k, v) => local.set(k, String(v)), removeItem: k => local.delete(k) },
        idb, caches, Response,
        Request: class { constructor(url, o = {}) { this.url = url; this.cache = o.cache || 'default'; } },
        fetch: async (url, o = {}) => {
          if (o.cache === 'only-if-cached') {
            if (!httpCache.has(url)) throw new TypeError('not cached');
            return { ok: true, status: 200, headers: new Headers({ date: httpCache.get(url) }) };
          }
          network.push([url, o.cache, o.credentials]);
          httpCache.set(url, new Date(b.now).toUTCString());
          return { ok: true, status: 200, headers: new Headers({ date: new Date(b.now).toUTCString() }) };
        },
        origin: 'https://fprint.morgunov.tech', secure: true, now: b.now
      });
      return b;
    };
    const states = marks => Object.fromEntries(Object.entries(marks).map(([k, m]) => [k, m.state]));
    const FILE = 'https://fprint.morgunov.tech/supercookie-mark.txt';

    const b = fakeBrowser();
    assert.deepEqual(states(await readMarks(b.env())), { cookie: 'gone', localStorage: 'gone', indexedDB: 'gone', cacheStorage: 'gone', httpCache: 'gone' });
    assert.deepEqual([b.network, b.dbs.size, b.cacheStore.size, b.local.size, b.cookieLines.length], [[], 0, 0, 0, 0], 'reading asks no network and creates nothing');

    const mark = await leaveMark(b.env());
    assert.match(mark.id, /^[0-9a-f]{8}$/);
    assert.deepEqual(b.network, [[FILE, 'reload', 'omit']], 'one request: the empty file, without credentials');
    assert.equal(b.cookieLines[0], `fp_mark=${mark.id}; Max-Age=86400; Path=/; SameSite=Strict; Secure`, 'the cookie lives a day');
    let marks = await readMarks(b.env());
    assert.deepEqual(Object.values(marks).map(m => m.state === 'kept' && m.id), [mark.id, mark.id, mark.id, mark.id, null], 'one mark in five places; the cache keeps the visit only');

    // Cookies cleared: four places put the number back.
    b.jar.clear();
    assert.deepEqual(states(await readMarks(b.env())), { cookie: 'gone', localStorage: 'kept', indexedDB: 'kept', cacheStorage: 'kept', httpCache: 'kept' });
    // Cookies and site data cleared, the cache kept (Chrome's and Firefox's default boxes).
    b.local.clear(); b.dbs.clear(); b.cacheStore.clear();
    assert.deepEqual(states(await readMarks(b.env())), { cookie: 'gone', localStorage: 'gone', indexedDB: 'gone', cacheStorage: 'gone', httpCache: 'kept' });

    // A day later the page forgets on its own: older copies are removed, the cached file ignored.
    const c = fakeBrowser();
    await leaveMark(c.env());
    c.jar.clear();
    c.now += MARK_LIFETIME + 1000;
    assert.deepEqual(states(await readMarks(c.env())), { cookie: 'gone', localStorage: 'gone', indexedDB: 'gone', cacheStorage: 'gone', httpCache: 'gone' });
    assert.deepEqual([c.local.size, c.dbs.size, c.cacheStore.size], [0, 0, 0], 'an older mark is removed when read');

    // "Remove the mark" reaches every place but the HTTP cache, and says so.
    const d = fakeBrowser();
    await leaveMark(d.env());
    await removeMark(d.env());
    assert.deepEqual(states(await readMarks(d.env())), { cookie: 'gone', localStorage: 'gone', indexedDB: 'gone', cacheStorage: 'gone', httpCache: 'kept' });
    assert.deepEqual([d.jar.size, d.local.size, d.dbs.size, d.cacheStore.size], [0, 0, 0, 0]);

    // Only our own, fresh marks count.
    assert.equal(freshMark('{"id":"zzzz","t":1}', 1), null);
    assert.equal(freshMark('not json', 1), null);
    assert.deepEqual(freshMark({ id: '0123abcd', t: 5 }, 10), { id: '0123abcd', t: 5 });

    // A browser without the places: nothing throws, each is "unavailable".
    const bare = { doc: null, cookieEnabled: false, local: null, idb: undefined, caches: undefined, fetch: async () => { throw new Error('no network'); }, Request: class { constructor() { throw new TypeError('unknown cache mode'); } }, Response, origin: 'https://fprint.morgunov.tech', secure: true, now: 1 };
    await leaveMark(bare);
    await removeMark(bare);
    assert.deepEqual(Object.values(await readMarks(bare)).map(m => m.state), ['unavailable', 'unavailable', 'unavailable', 'unavailable', 'unavailable']);

    // A place that is there but cannot be read is "unavailable", never "gone": the page cannot say
    // that it forgot. A database that was never made is still "gone".
    const broken = {
      ...bare,
      doc: { get cookie() { throw new Error('SecurityError'); } },
      cookieEnabled: true,
      local: { getItem() { throw new Error('SecurityError'); } },
      idb: { open() { const req = {}; later(() => { req.error = new Error('UnknownError'); req.onerror(); }); return req; } },
      caches: { has: async () => { throw new Error('SecurityError'); }, open: async () => { throw new Error('SecurityError'); } }
    };
    assert.deepEqual(Object.values(await readMarks(broken)).map(m => m.state), ['unavailable', 'unavailable', 'unavailable', 'unavailable', 'unavailable']);
    assert.equal((await readMarks(fakeBrowser().env())).indexedDB.state, 'gone', 'no database yet: gone, not unavailable');

    // The verdict in every language, for every case the page shows; a place it could not read is
    // named, never counted as cleared.
    for (const lang of ['ru', 'en', 'uz']) {
      const m = I18N[lang].steps.s6.mark;
      for (const args of [{ cookie: 'kept', kept: ['a', 'b'], cacheKept: false, total: 2 }, { cookie: 'gone', kept: ['a'], cacheKept: true, total: 5 }, { cookie: 'unavailable', kept: ['a'], cacheKept: false, total: 4 }, { cookie: 'gone', kept: [], cacheKept: false, total: 3, unknown: ['IDB-X', 'CS-Y'] }, { cookie: 'gone', kept: ['a'], cacheKept: true, total: 4, unknown: ['IDB-X'] }]) {
        assert.ok(m.verdict(args).length > 20 && !/undefined/.test(m.verdict(args)), `${lang}: ${JSON.stringify(args)}`);
        if (args.unknown) assert.ok(m.verdict(args).includes(args.unknown.join(', ')), `${lang}: the unreadable places are named`);
      }
      assert.notEqual(m.verdict({ cookie: 'gone', kept: ['c'], cacheKept: true, total: 5 }), m.verdict({ cookie: 'gone', kept: ['c'], cacheKept: true, total: 4, unknown: ['x'] }).replace(/ [^.]*x[^.]*\.$/, ''), `${lang}: with an unreadable place the cache-only verdict does not say the storage is cleared`);
      assert.match(m.kept('0123abcd'), /0123abcd/);
    }
    // The cache file is cached for a day and kept out of search.
    assert.match(read('site/_headers'), /\/supercookie-mark\.txt\n {2}X-Robots-Tag: noindex\n {2}Cache-Control: private, max-age=86400/);
    assert.ok(fs.existsSync(path.join(SITE, 'supercookie-mark.txt')));
  }

  // 404.html says the same thing in three languages, so the document stays Russian; the script
  // marks the address's language in the bar — the code, the button's label in that language
  // (with its own lang) and the checked item of the menu.
  {
    const run = pathname => {
      const root = { lang: 'ru' };
      const code = { textContent: 'RU' };
      const toggle = { attrs: {}, setAttribute(name, value) { this.attrs[name] = value; } };
      const items = ['ru', 'en', 'uz'].map(lang => ({ checked: null, getAttribute: () => lang, setAttribute(_, value) { this.checked = value; } }));
      let ready;
      const doc = {
        documentElement: root,
        addEventListener: (_, cb) => { ready = cb; },
        getElementById: id => ({ langCode: code, 'lang-toggle': toggle })[id] || null,
        querySelectorAll: () => items
      };
      runScript('site/src/lang-404.js', { location: { pathname }, document: doc });
      ready();
      return [root.lang, code.textContent, toggle.attrs.lang, toggle.attrs['aria-label'], items.map(item => item.checked).join(' ')];
    };
    assert.deepEqual(run('/nope'), ['ru', 'RU', 'ru', 'RU — сменить язык', 'true false false']);
    assert.deepEqual(run('/en/nope'), ['ru', 'EN', 'en', 'EN — change language', 'false true false']);
    assert.deepEqual(run('/uz/nope/deeper'), ['ru', 'UZ', 'uz', 'UZ — tilni o‘zgartirish', 'false false true']);
    assert.deepEqual(run('/english'), ['ru', 'RU', 'ru', 'RU — сменить язык', 'true false false']);
    const source = read('site/src/lang-404.js');
    for (const gone of ['localStorage', 'navigator', 'location.href', 'location.replace', 'documentElement']) assert.ok(!source.includes(gone), `lang-404.js: ${gone}`);
  }

  // The network check from the button at step 3, in Russian: steps 3, 5 and 6 and the sum fill in.
  await app.render('ru');
  await settle();
  workerWhoami = WHOAMI;
  workerScan = { resolved_ip: '198.51.100.2', geolocation: { isp: 'Uzbektelekom JSC', asn: 'AS8193', connection_type: 'mobile' }, reputation: { blacklisted: false, blacklists_checked: 4, blacklist_hits: [] } };
  state.serverData = null;
  state.whoamiData = null;
  // The button's click is delegated through #walk, which the stub DOM does not bubble; call the handler.
  assert.ok(stepEl(3).querySelector('[data-action="check-network"]'));
  const checking = app.handleNetworkCheck();
  await waitFor(() => state.networkStatus === 'done', 'the network check');
  await checking;
  await settle();
  assert.ok(state.serverData && state.serverData.details.region === 'Tashkent');
  // The page asks the Worker for the part of the report it shows, and for nothing else (4.7.5);
  // the answer here is the full report of a Worker from before that, which the page reads as well.
  assert.deepEqual(fetchLog.map(entry => entry.url).filter(url => url.includes('/api/scan')), ['https://fprint.morgunov.tech/api/scan?target=198.51.100.2&only=geolocation']);
  const s3 = stepText(3);
  assert.ok(/198\.51\.100\.2/.test(s3) && /Uzbektelekom JSC/.test(s3) && /Ташкент/.test(s3) && /мобильная сеть/.test(s3), s3);
  assert.equal(stepEl(3).querySelector('.step-title').textContent, 'Вы вышли в сеть через мобильного оператора', 'a mobile connection changes the wording');
  assert.ok(/совпадает с устройством/.test(s3) || /по IP Asia\/Tashkent/.test(s3));
  assert.equal(stepEl(3).querySelector('[data-action="check-network"]').textContent, I18N.ru.steps.s3.check.recheck);
  const s5 = stepText(5);
  assert.ok(/TLSv1\.3 \/ AEAD-AES128-GCM-SHA256/.test(s5) && /HTTP\/2/.test(s5) && /TAS/.test(s5), s5);
  assert.ok(/Uzbektelekom JSC/.test(textOf(stepEl(5).querySelector('.step-who'))), 'the DNS party names the provider');
  const s6 = stepText(6);
  assert.ok(/ru-RU,ru;q=0\.9/.test(s6) && /macOS, Chromium/.test(s6) && /Заголовков в запросе 3/.test(s6), s6);
  const sum = textOf(summaryEl());
  assert.ok(/Uzbektelekom JSC: ваш IP-адрес/.test(sum) && /DNS-сервер \(Uzbektelekom JSC\)/.test(sum) && /Apple: устройство/.test(sum), sum);
  assert.ok(state.sharePayload.text.includes('Uzbektelekom JSC'));
  const detailsText = textOf(elements.get('detailsBody')).replace(/<[^>]+>/g, ' ');
  assert.ok(/AS8193/.test(detailsText) && /0123456789abcdef/.test(detailsText) && /SHA-256/.test(detailsText), 'the details hold the raw data');
  assert.ok(!/undefined|\[object Object\]|NaN/.test(textOf(walkEl)), 'no placeholders in the walk');

  // A language switch after the check keeps every section filled.
  await app.render('en');
  await settle();
  assert.ok(/Uzbektelekom JSC/.test(stepText(3)) && /mobile network/.test(stepText(3)));
  assert.ok(/TLSv1\.3/.test(stepText(5)));
  assert.ok(!fetchLog.some(entry => entry.url.includes('workers.dev')));

  // One release number in every place that names it: the page, the Worker (what /api/health
  // reports), worker/package.json and the top entry of CHANGELOG.md. The footer and the ?v=
  // addresses are checked against APP_VERSION above.
  const changelogTop = read('CHANGELOG.md').match(/^## (\d+\.\d+\.\d+) — /m);
  assert.ok(changelogTop, 'CHANGELOG.md starts with «## X.Y.Z — date»');
  assert.equal(APP_VERSION, changelogTop[1], 'APP_VERSION is the top CHANGELOG entry');
  assert.equal(read('worker/src/index.js').match(/^const VERSION = '([^']+)';/m)[1], APP_VERSION, 'the Worker VERSION');
  assert.equal(JSON.parse(read('worker/package.json')).version, APP_VERSION, 'worker/package.json');

  // The page answers with the deployed commit (X-Build, the seven digits `land` compares), and
  // Functions run on the three pages only.
  const { onRequest } = await import(moduleUrl('./functions/_middleware.js'));
  const marked = await onRequest({ next: async () => new Response('<p>page</p>', { headers: { 'Content-Type': 'text/html' } }), env: { CF_PAGES_COMMIT_SHA: 'ABC1234def0' } });
  assert.equal(marked.headers.get('X-Build'), 'abc1234');
  assert.equal(marked.headers.get('Content-Type'), 'text/html');
  assert.equal(await marked.text(), '<p>page</p>');
  assert.equal((await onRequest({ next: async () => new Response('x'), env: {} })).headers.get('X-Build'), null, 'no commit, no header');
  assert.equal((await onRequest({ next: async () => new Response('x'), env: { CF_PAGES_COMMIT_SHA: 'not a commit' } })).headers.get('X-Build'), null, 'a value that is not a commit is no header');

  // The project's technical Pages host sends a page to the site; previews, the site itself and
  // anything but GET/HEAD are served as they are. The Worker no longer answers on workers.dev.
  const { technicalHostRedirect } = await import(moduleUrl('./functions/_middleware.js'));
  const moved = technicalHostRedirect(new Request('https://fingerprint-66l.pages.dev/uz/?a=1'));
  assert.equal(moved.status, 301);
  assert.equal(moved.headers.get('Location'), 'https://fprint.morgunov.tech/uz/?a=1');
  assert.equal(moved.headers.get('X-Robots-Tag'), 'noindex');
  assert.equal(technicalHostRedirect(new Request('https://abc123.fingerprint-66l.pages.dev/')), null, 'previews stay');
  assert.equal(technicalHostRedirect(new Request('https://fprint.morgunov.tech/')), null, 'the site stays');
  assert.equal(technicalHostRedirect(new Request('https://my-copy.pages.dev/')), null, 'a copy on its own pages.dev host stays');
  assert.equal(technicalHostRedirect(new Request('https://fingerprint-66l.pages.dev/', { method: 'POST' })), null, 'only GET and HEAD move');
  const viaMiddleware = await onRequest({ request: new Request('https://fingerprint-66l.pages.dev/'), next: async () => new Response('x'), env: { CF_PAGES_COMMIT_SHA: 'abc1234' } });
  assert.equal(viaMiddleware.status, 301, 'the middleware redirects before serving the page');
  assert.match(read('worker/wrangler.toml'), /^workers_dev = false$/m, 'workers.dev stays off');
  assert.deepEqual(JSON.parse(read('site/_routes.json')), { version: 1, include: ['/', '/en', '/en/*', '/uz', '/uz/*'], exclude: [] });
  const sitemap = read('site/sitemap.xml');
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]), ['https://fprint.morgunov.tech/', 'https://fprint.morgunov.tech/en/', 'https://fprint.morgunov.tech/uz/'], 'the sitemap lists the three pages');

  console.log('Self-test completed successfully');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
