// The languages of the page besides Russian, and their words — what scripts/locale-pages.mjs (the
// family's tool, a copy of https://s.morgunov.tech/kit/v1/locale-pages.mjs) builds site/en/index.html
// and site/uz/index.html from. site/index.html is the Russian page, written by hand; the two others
// are whole pages in their language, built from it before deploy and committed:
//
//   node scripts/locale-pages.mjs --write     after a change of site/index.html or of a string below
//   node scripts/locale-pages.mjs --check     CI and selftest.js: the built pages are what this gives
//
// The tool rewrites what every service of the family has — the <head> (<html lang>, the title, the
// description, the canonical address, the og: and twitter: tags, the JSON-LD description) and the
// language switch of the bar. This file gives it what only this page knows: the card of a language
// and the rules of the body — the skip link, the theme menu, the heading, the intro, the
// machine-translation note, the footer's privacy line and its thanks link.
//
// Every word comes from site/src/i18n/<lang>.js, the strings the page's script sets after load, so
// the text of a language has one home and a reader without JavaScript gets the same page as one
// with it.
import en from '../site/src/i18n/en.js';
import uz from '../site/src/i18n/uz.js';

const SITE = 'https://fprint.morgunov.tech';

// The link-preview card of each language, named in the language of the words on the picture.
// /uz/ has its own since 4.7.0; its alt is Tilmoch's, like every Uzbek word of the page.
const CARD_EN = { image: 'share-card-en.png', imageAlt: 'Fingerprint by morgunov.tech — who learns what about you while you open a website' };
const CARD_UZ = { image: 'share-card-uz.png', imageAlt: 'Fingerprint by morgunov.tech — saytni ochishingiz bilan kim siz haqingizda nimalarni bilib oladi' };

const text = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const attr = value => text(value).replace(/"/g, '&quot;');

// The body in the strings `s` of a language, as rules of the tool: [what, the markup in
// site/index.html, the markup on the page of the language]. The Russian intro moves into a
// <template lang="ru"> at the start of the intro block: the page reads the Russian copy from the
// markup (russianIntro in site/src/app.js), so switching to Russian in place still has it, and a
// <template> is never rendered or read as the page's text. `lang` is the page's language: the note
// under the intro that a machine translated the page (#machine-note) is in every page in its words,
// shown on /uz/ only — the page says so before a reader trusts a word of it, as Good Pass and
// s.morgunov.tech/uz/privacy do. src/app.js does the same after a switch in place.
export function bodyRules(s, lang) {
  return [
    ['skip link', /<a href="#main" class="skip-link" id="skipLink">[^<]*<\/a>/, `<a href="#main" class="skip-link" id="skipLink">${text(s.chrome.skip)}</a>`],
    ['theme button', /id="theme-toggle" aria-label="[^"]*"/, `id="theme-toggle" aria-label="${attr(s.chrome.changeTheme)}"`],
    ...Object.entries(s.theme.modes).map(([value, label]) => [
      `theme ${value}`,
      new RegExp(`(data-theme-value="${value}" aria-checked="false">)[^<]*(</button>)`),
      (_, open, close) => `${open}${text(label)}${close}`
    ]),
    ['heading', /<h1 id="introTitle" class="intro-title">[^<]*<\/h1>/, `<h1 id="introTitle" class="intro-title">${text(s.introTitle)}</h1>`],
    ['intro', /(<div id="introText" class="small intro-content--rich">)([\s\S]*?)(<\/div>\n {4}<!-- Shown on \/uz\/ only)/,
      (_, open, ru, close) => `${open}<template lang="ru">${ru}</template>${s.introRichHtml}${close}`],
    ['machine-translation note', /<p class="machine-note" id="machine-note" hidden>[^<]*<\/p>/,
      `<p class="machine-note" id="machine-note"${lang === 'uz' ? '' : ' hidden'}>${text(s.machineNote)}</p>`],
    ['footer privacy line', /<span class="v4-foot-privacy" id="footerPrivacy">[^<]*<\/span>/, `<span class="v4-foot-privacy" id="footerPrivacy">${text(s.footerPrivacy)}</span>`],
    // The family's «say thanks or report a bug» link (ds/v1/USAGE.md, since v4.23.0 of the origin):
    // the English page links /en/thanks, the others the Russian /thanks.
    ['footer thanks link', /<a href="https:\/\/s\.morgunov\.tech\/thanks" id="footerThanks">[^<]*<\/a>/, `<a href="${attr(s.footerThanksHref)}" id="footerThanks">${text(s.footerThanks)}</a>`]
  ];
}

const page = (s, lang, locale, card) => ({
  site: SITE,
  locale,
  title: s.meta.title,
  description: s.meta.description,
  ...card,
  changeLanguage: s.chrome.changeLanguage,
  rules: bodyRules(s, lang)
});

// One entry per language; the key is the language and the folder of its page.
export const pages = { en: page(en, 'en', 'en_US', CARD_EN), uz: page(uz, 'uz', 'uz_UZ', CARD_UZ) };
