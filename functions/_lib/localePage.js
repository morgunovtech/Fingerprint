// The page in a language other than Russian, for a reader that runs no JavaScript: /en/ and /uz/
// (functions/en/index.js and functions/uz/index.js are one line each). The address names the
// language, as on every page of morgunov.tech: / is Russian, /en/ English, /uz/ Uzbek. LinkedIn,
// Telegram and other link previews read the og: tags without running the page's script, and so do
// search engines and AI assistants that fetch the HTML and read it as it is (GPTBot, ClaudeBot,
// PerplexityBot run no scripts): until 3.3.4 they got the English <title> over a Russian heading
// and a Russian intro under <html lang="en">. site/index.html carries the Russian page, so this
// rewrites it on the way out: the head tags, the family chrome's labels, the heading, the intro,
// the footer's privacy line and the JSON-LD description. The page itself reads the language from
// the address (languageOfAddress in site/src/app.js) and sets the same words after load.
// The words of the body come from site/src/i18n/<lang>.js itself, fetched from the site's own
// assets (localeStrings), so the text of a language has one home; the head tags are the LOCALES
// table below. selftest.js runs localePage() over site/index.html for both languages and fails
// when a tag it rewrites has changed, checks that localeStrings() reads exactly the strings the
// module exports, that LOCALES matches the strings the page sets for itself (meta in
// site/src/i18n/<lang>.js) and that the <title> is the one the script sets.

const SITE = 'https://fprint.morgunov.tech';

// The link-preview card is drawn in Russian and in English only: /uz/ shows the English one, and
// names it in English, the language of the words on the picture.
const CARD_EN = { image: 'share-card-en.png', imageAlt: 'Fingerprint by morgunov.tech — who learns what about you while you open a website' };

export const LOCALES = {
  en: {
    title: 'Fingerprint — who learns what about you while you open a website',
    description: 'Six steps from opening your laptop to a loaded website: who learns what about you at each one, on your real data, and what to do about it.',
    locale: 'en_US',
    ...CARD_EN
  },
  uz: {
    title: 'Fingerprint — saytni ochguningizcha kim va nimani bilib oladi',
    description: 'Noutbukni ochishdan saytning yuklanishigacha olti qadam: har birida kim va nimani bilib oladi, sizning haqiqiy maʼlumotlaringizda, va nima qilish kerak.',
    locale: 'uz_UZ',
    ...CARD_EN
  }
};

const text = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const attr = value => text(value).replace(/"/g, '&quot;');
// A JSON string literal, for the JSON-LD block: "<" escaped as well, so it can never close the script.
const json = value => JSON.stringify(String(value)).replace(/</g, '\\u003c');

// [what, the tag in site/index.html, the tag on the page of `lang`]
const HEAD = (lang, L) => [
  ['html lang', /<html lang="ru">/, `<html lang="${lang}">`],
  // The document title the page's script sets for the language (applyMeta in site/src/app.js).
  ['title', /<title id="pageTitle">[^<]*<\/title>/, `<title id="pageTitle">${text(L.title)}</title>`],
  ['description', /<meta id="metaDescription" name="description" content="[^"]*" \/>/, `<meta id="metaDescription" name="description" content="${attr(L.description)}" />`],
  ['canonical', /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${SITE}/${lang}/" />`],
  ['og:title', /<meta id="ogTitle" property="og:title" content="[^"]*" \/>/, `<meta id="ogTitle" property="og:title" content="${attr(L.title)}" />`],
  ['og:description', /<meta id="ogDescription" property="og:description" content="[^"]*" \/>/, `<meta id="ogDescription" property="og:description" content="${attr(L.description)}" />`],
  ['og:url', /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${SITE}/${lang}/" />`],
  ['og:image', /<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${SITE}/${L.image}" />`],
  ['og:image:alt', /<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${attr(L.imageAlt)}" />`],
  ['og:locale', /<meta property="og:locale" content="ru_RU" \/>/, `<meta property="og:locale" content="${L.locale}" />`],
  // The alternates are the other two languages: the page's own gives its place to Russian.
  ['og:locale:alternate', new RegExp(`<meta property="og:locale:alternate" content="${L.locale}" />`), '<meta property="og:locale:alternate" content="ru_RU" />'],
  ['twitter:title', /<meta id="twTitle" name="twitter:title" content="[^"]*" \/>/, `<meta id="twTitle" name="twitter:title" content="${attr(L.title)}" />`],
  ['twitter:description', /<meta id="twDescription" name="twitter:description" content="[^"]*" \/>/, `<meta id="twDescription" name="twitter:description" content="${attr(L.description)}" />`],
  ['twitter:image', /<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${SITE}/${L.image}" />`],
  // The WebApplication's description, in the page's language. Its url stays the one address of the app.
  ['JSON-LD description', /(<script type="application\/ld\+json">[\s\S]*?\n {6}"description": )"[^"\n]*"/, (_, before) => `${before}${json(L.description)}`]
];

// The body in the strings of site/src/i18n/<lang>.js (localeStrings). The Russian intro moves
// into a <template lang="ru"> at the start of the intro block: the page reads the Russian copy from
// the markup (russianIntro in site/src/app.js), so switching to Russian in place still has it,
// and a <template> is never rendered or read as the page's text.
const BODY = (lang, s) => [
  ['skip link', /<a href="#main" class="skip-link" id="skipLink">[^<]*<\/a>/, `<a href="#main" class="skip-link" id="skipLink">${text(s.skip)}</a>`],
  ['language button', /aria-label="RU — [^"]*"><span id="langCode">RU<\/span>/, `aria-label="${lang.toUpperCase()} — ${attr(s.changeLanguage)}"><span id="langCode">${lang.toUpperCase()}</span>`],
  ['Русский item', /role="menuitemradio" aria-checked="true" href="\/" hreflang="ru"/, 'role="menuitemradio" aria-checked="false" href="/" hreflang="ru"'],
  [`${lang} item`, new RegExp(`role="menuitemradio" aria-checked="false" href="/${lang}/" hreflang="${lang}"`), `role="menuitemradio" aria-checked="true" href="/${lang}/" hreflang="${lang}"`],
  ['theme button', /id="theme-toggle" aria-label="[^"]*"/, `id="theme-toggle" aria-label="${attr(s.changeTheme)}"`],
  ...Object.entries(s.modes).map(([value, label]) => [
    `theme ${value}`,
    new RegExp(`(data-theme-value="${value}" aria-checked="false">)[^<]*(</button>)`),
    (_, open, close) => `${open}${text(label)}${close}`
  ]),
  ['heading', /<h1 id="introTitle" class="intro-title">[^<]*<\/h1>/, `<h1 id="introTitle" class="intro-title">${text(s.introTitle)}</h1>`],
  ['intro', /(<div id="introText" class="small intro-content--rich">)([\s\S]*?)(<\/div>\n {2}<\/section>)/,
    (_, open, ru, close) => `${open}<template lang="ru">${ru}</template>${s.introRichHtml}${close}`],
  ['footer privacy line', /<span class="v4-foot-privacy" id="footerPrivacy">[^<]*<\/span>/, `<span class="v4-foot-privacy" id="footerPrivacy">${text(s.footerPrivacy)}</span>`]
];

// The page with the tags of `lang` (a key of LOCALES), and the names of the tags it could not
// find. Without `strings` only the head changes.
export function localePage(html, lang, strings = null) {
  const missing = [];
  let out = html;
  const head = HEAD(lang, LOCALES[lang]);
  for (const [name, pattern, tag] of strings ? [...head, ...BODY(lang, strings)] : head) {
    if (pattern.test(out)) out = out.replace(pattern, typeof tag === 'function' ? tag : () => tag);
    else missing.push(name);
  }
  return { html: out, missing };
}

// The strings of the body, read from the source of site/src/i18n/<lang>.js: plain quoted literals
// and the intro's template literal (no ${} in it). null when one is missing, so a reformatted
// module leaves the page with the Russian body rather than with a broken one; selftest.js fails first.
export function localeStrings(source) {
  const src = String(source);
  const chrome = src.match(/\n {2}chrome: \{ skip: '([^'\\]*)', changeLanguage: '([^'\\]*)', changeTheme: '([^'\\]*)' \},\n/);
  const modes = src.match(/\n {2}theme: \{ modes: \{ light: '([^'\\]*)', dark: '([^'\\]*)', auto: '([^'\\]*)', 'high-contrast': '([^'\\]*)' \} \},\n/);
  const title = src.match(/\n {2}introTitle: '([^'\\]*)',\n/);
  const intro = src.match(/\n {2}introRichHtml: \/\* html \*\/`([^`$\\]*)`,\n/);
  const privacy = src.match(/\n {2}footerPrivacy: '([^'\\]*)',\n/);
  if (!chrome || !modes || !title || !intro || !privacy) return null;
  return {
    skip: chrome[1], changeLanguage: chrome[2], changeTheme: chrome[3],
    modes: { light: modes[1], dark: modes[2], auto: modes[3], 'high-contrast': modes[4] },
    introTitle: title[1],
    introRichHtml: intro[1],
    footerPrivacy: privacy[1]
  };
}

// The Function of /<lang>/ (and of /<lang>, which moves to it).
export function pageIn(lang) {
  return async function onRequest({ request, env, next }) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return next();
    const url = new URL(request.url);
    // One address for the page: /en → /en/ (the page's share link drops the trailing slash).
    if (url.pathname === `/${lang}`) return Response.redirect(`${url.origin}/${lang}/${url.search}`, 301);
    const [page, module] = await Promise.all([
      env.ASSETS.fetch(new URL('/', url)),
      env.ASSETS.fetch(new URL(`/src/i18n/${lang}.js`, url)).catch(() => null)
    ]);
    if (!page.ok) return page;
    const strings = module && module.ok ? localeStrings(await module.text()) : null;
    const headers = new Headers(page.headers);
    headers.delete('content-length');
    headers.delete('etag');
    return new Response(localePage(await page.text(), lang, strings).html, { status: page.status, headers });
  };
}
