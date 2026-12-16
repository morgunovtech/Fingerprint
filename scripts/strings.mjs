#!/usr/bin/env node
// The page's JSON strings as modules the browser imports: i18n/ru.json → site/src/i18n/ru.strings.js,
// i18n/uz.json → site/src/i18n/uz.strings.js. The page has no build step and old browsers import no
// JSON, so the modules are built here and committed, like the pages of /en/ and /uz/.
//
// i18n/ru.json is written by hand: every plain Russian string of the page and the templates with
// {placeholders} (site/src/i18n/dictionary.js turns those into functions). i18n/uz.json is the build
// of the family's scripts/tilmoch.mjs from ru.json and the translation memory scripts/uz/strings.json
// (the `translate` key of ds.json): a correction of the Uzbek goes into the memory, never here.
//
//   node scripts/strings.mjs --write   after a change of i18n/ru.json or i18n/uz.json
//   node scripts/strings.mjs --check   CI and selftest.js: the committed modules are what this gives
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeJson } from './tilmoch.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const LANGS = ['ru', 'uz'];

/** The module of a language: its JSON strings, with the family's escapes for invisible characters. */
export function moduleOf(lang, root = ROOT) {
  const strings = JSON.parse(readFileSync(path.join(root, `i18n/${lang}.json`), 'utf8'));
  const by = lang === 'uz' ? 'scripts/tilmoch.mjs from i18n/ru.json and scripts/uz/strings.json, then ' : '';
  return `// Built from i18n/${lang}.json by ${by}scripts/strings.mjs — never edit; change the JSON and run --write.\nexport default ${writeJson(strings).trimEnd()};\n`;
}

/** The committed modules that are not what the JSON gives today, as file names. */
export function staleModules(root = ROOT) {
  return LANGS.map(lang => [`site/src/i18n/${lang}.strings.js`, moduleOf(lang, root)])
    .filter(([file, text]) => !existsSync(path.join(root, file)) || readFileSync(path.join(root, file), 'utf8') !== text)
    .map(([file]) => file);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const mode = process.argv[2];
  if (mode === '--write') {
    for (const lang of LANGS) {
      const file = `site/src/i18n/${lang}.strings.js`;
      writeFileSync(path.join(ROOT, file), moduleOf(lang));
      console.log(`strings: ${file}`);
    }
  } else if (mode === '--check') {
    const stale = staleModules();
    for (const file of stale) console.error(`strings: ${file} is not the build of its JSON — run: node scripts/strings.mjs --write`);
    if (!stale.length) console.log('strings: the modules are as built');
    process.exitCode = stale.length ? 1 : 0;
  } else {
    console.error('usage: node scripts/strings.mjs --write | --check');
    process.exitCode = 2;
  }
}
