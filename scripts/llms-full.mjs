// Builds site/llms-full.txt: site/llms.txt, then the page's own words for the six steps —
// what each step is, how it works, why it matters and what to do, for every system and browser —
// in English and Russian, read from site/src/i18n/{en,ru}.js. The page shows these texts only
// after its script runs, so an assistant that reads files without running JavaScript has them
// here. selftest.js fails when the committed file differs from what this script builds.
//   node scripts/llms-full.mjs           # print
//   node scripts/llms-full.mjs --write   # write site/llms-full.txt
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url);
const read = rel => readFileSync(new URL(rel, ROOT), 'utf8');
const APP_VERSION = read('site/src/config.js').match(/export const APP_VERSION = '([^']+)';/)[1];
// Imported the way the page imports them (?v=<release>), so selftest shares the same instances.
const load = async lang => (await import(new URL(`site/src/i18n/${lang}.js?v=${APP_VERSION}`, ROOT).href)).default;

const OS = { mac: 'macOS', ios: 'iOS', windows: 'Windows', android: 'Android', chromeos: 'ChromeOS', linux: 'Linux' };
const BROWSER = { chrome: 'Chrome', firefox: 'Firefox', brave: 'Brave', safari: 'Safari' };
const WORDS = {
  en: { heading: 'The six steps in full (English)', intro: 'The page’s own text for each step, as a visitor reads it after the measurements.', step: n => `Step ${n}`, browser: 'the browser', other: 'Other systems' },
  ru: { heading: 'Шесть шагов целиком (по-русски)', intro: 'Текст страницы для каждого шага — то, что посетитель читает рядом со своими данными.', step: n => `Шаг ${n}`, browser: 'браузер', other: 'Другие системы' }
};

const inline = html => String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
// The intro block as paragraphs: <p> a paragraph, <summary> a bold line, <li> a list item.
const text = html =>
  [...String(html).matchAll(/<(p|summary|li)\b[^>]*>([\s\S]*?)<\/\1>/g)]
    .map(([, tag, body]) => (tag === 'li' ? `- ${inline(body)}` : tag === 'summary' ? `**${inline(body)}**` : inline(body)))
    .join('\n\n')
    .replace(/^(- .*)\n\n(?=- )/gm, '$1\n');

function title(t, w) {
  if (typeof t === 'function') return t(w.browser);
  if (t && typeof t === 'object') return Object.values(t).join(' / ');
  return t;
}

function action(a, w) {
  if (typeof a === 'string') return [a];
  return Object.entries(a).map(([k, v]) => `${OS[k] || BROWSER[k] || (k === 'other' ? w.other : k)}: ${v}`);
}

function steps(s, lang) {
  const w = WORDS[lang];
  // The Russian intro is not in ru.js: it is the page's static markup, which every crawler reads.
  const out = [`## ${w.heading}`, '', w.intro];
  if (s.introRichHtml) out.push('', text(s.introRichHtml));
  for (let n = 1; n <= 6; n++) {
    const st = s.steps[`s${n}`];
    out.push('', `### ${w.step(n)}. ${title(st.title, w)}`);
    if (st.subtitle) out.push('', st.subtitle);
    if (st.check) out.push('', `${st.check.button}: ${st.check.note}`);
    if (st.baitNote) out.push('', `${st.baitTitle}: ${st.baitNote}`);
    out.push('', `**${s.labels.how}.** ${st.how}`, '', `**${s.labels.danger}.** ${st.danger}`, '', `**${s.labels.action}:**`, '');
    const acts = action(st.action, w);
    out.push(...(acts.length === 1 && typeof st.action === 'string' ? acts : acts.map(a => `- ${a}`)));
  }
  return out.join('\n');
}

export async function renderLlmsFull() {
  const [en, ru] = await Promise.all([load('en'), load('ru')]);
  return `${read('site/llms.txt').trimEnd()}\n\n${steps(en, 'en')}\n\n${steps(ru, 'ru')}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = await renderLlmsFull();
  if (process.argv.includes('--write')) writeFileSync(new URL('site/llms-full.txt', ROOT), out);
  else process.stdout.write(out);
}
