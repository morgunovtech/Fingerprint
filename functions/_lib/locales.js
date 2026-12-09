// What this page has of its own on /en/ and /uz/, the page in a language other than Russian for a
// reader that runs no JavaScript (functions/en/index.js and functions/uz/index.js are one line
// each). The address names the language, as on every page of morgunov.tech: / is Russian, /en/
// English, /uz/ Uzbek. site/index.html carries the Russian page, and the Function rewrites it on
// the way out.
//
// The <head> — <html lang>, the title, the description, the canonical address, the og: and
// twitter: tags, the JSON-LD description — is rewritten by the family's functions/_lib/locale-page.js
// (a copy of https://s.morgunov.tech/kit/v1/locale-page.js kept by scripts/ds-sync.mjs), and so is
// the Function itself (GET and HEAD only, /<lang> → /<lang>/, no ETag of the Russian page). This
// file gives it the two things only this page knows: LOCALES, the head of each language, and the
// rules of the body — the family chrome's labels, the heading, the intro and the footer's privacy
// line. Until 3.3.4 a reader without JavaScript got the English <title> over a Russian heading and
// a Russian intro under <html lang="en">; this page rewrites its whole body.
//
// The words of the body come from site/src/i18n/<lang>.js itself, fetched from the site's own
// assets (localeStrings), so the text of a language has one home. The page itself reads the
// language from the address (languageOfAddress in site/src/app.js) and sets the same words after
// load. selftest.js runs the kit's localePage() over site/index.html with these rules for both
// languages and fails when a tag or a part of the body is no longer found, checks that
// localeStrings() reads exactly the strings the module exports and that LOCALES matches the
// strings the page sets for itself (meta in site/src/i18n/<lang>.js).
import { pageIn } from './locale-page.js';

const SITE = 'https://fprint.morgunov.tech';

// The link-preview card is drawn in Russian and in English only: /uz/ shows the English one, and
// names it in English, the language of the words on the picture.
const CARD_EN = { image: 'share-card-en.png', imageAlt: 'Fingerprint by morgunov.tech — who learns what about you while you open a website' };

// The `page` of the kit, one per language.
export const LOCALES = {
  en: {
    site: SITE,
    lang: 'en',
    locale: 'en_US',
    title: 'Fingerprint — who learns what about you while you open a website',
    description: 'Six steps from opening your laptop to a loaded website: who learns what about you at each one, on your real data, and what to do about it.',
    ...CARD_EN
  },
  uz: {
    site: SITE,
    lang: 'uz',
    locale: 'uz_UZ',
    title: 'Fingerprint — saytni ochguningizcha kim va nimani bilib oladi',
    description: 'Noutbukni ochishdan saytning yuklanishigacha olti qadam: har birida kim va nimani bilib oladi, sizning haqiqiy maʼlumotlaringizda, va nima qilish kerak.',
    ...CARD_EN
  }
};

const text = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const attr = value => text(value).replace(/"/g, '&quot;');

// The body in the strings of site/src/i18n/<lang>.js (localeStrings), as rules of the kit:
// [what, the markup in site/index.html, the markup on the page of `lang`]. The Russian intro moves
// into a <template lang="ru"> at the start of the intro block: the page reads the Russian copy from
// the markup (russianIntro in site/src/app.js), so switching to Russian in place still has it,
// and a <template> is never rendered or read as the page's text.
export function bodyRules(lang, s) {
  return [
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

// The `rules` of the kit's pageIn: the body's rules from the strings module of the language, as the
// site serves it. null — the module did not arrive or could not be read — leaves the Russian body
// under the head of the language.
export async function rulesOf({ env, url, lang }) {
  const module = await env.ASSETS.fetch(new URL(`/src/i18n/${lang}.js`, url));
  const strings = module.ok ? localeStrings(await module.text()) : null;
  return strings ? bodyRules(lang, strings) : null;
}

// The Function of /<lang>/ (and of /<lang>, which moves to it).
export const pageOf = lang => pageIn(LOCALES[lang], { rules: rulesOf });
