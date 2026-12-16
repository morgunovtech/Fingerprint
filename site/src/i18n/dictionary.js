// The dictionary of a language built from its JSON strings (i18n/ru.json, i18n/uz.json, which the
// page reads as ru.strings.js and uz.strings.js — scripts/strings.mjs builds them): every template
// named in TEMPLATES becomes a function of its arguments, and the functions written by hand in
// ru.js and uz.js (the ones with grammar or branches of their own) are merged in. en.js is written
// by hand whole and takes the same arguments.

// The path of a template in the strings → the names of its arguments, in order; `{ object }` for a
// function of one object. A template names them as {placeholders}: «Шаг {n} из 6».
export const TEMPLATES = {
  stepLabel: ['n'],
  'rows.found': ['n'],
  'rows.mismatch': ['ip', 'local'],
  'rows.coresValue': ['n'],
  'rows.memoryValue': ['n'],
  'steps.s4.title': ['name'],
  'steps.s6.mark.kept': ['id'],
  'summary.parties.os': ['vendor'],
  'summary.parties.isp': ['name'],
  'summary.parties.browser': ['vendor'],
  'summary.parties.dns': ['name'],
  'summary.parties.site': ['items'],
  'summary.share.text': { object: ['device', 'parties', 'url'] },
  footerVisits: ['n'],
  statVisitors: ['pct'],
  errorMessage: ['msg']
};

const PLACEHOLDER = /\{([A-Za-z_]\w*)\}/g;

/** A template with its {placeholders} filled; a name without a value stays as it is. */
export const fill = (template, values) => template.replace(PLACEHOLDER, (m, name) => (Object.hasOwn(values, name) ? String(values[name]) : m));

// A function of the template's arguments, with the arity of the hand-written one it replaces.
function compile(template, spec, where) {
  if (typeof template !== 'string') throw new Error(`i18n: ${where} is a template, not a string`);
  const names = Array.isArray(spec) ? spec : spec.object;
  const unknown = [...template.matchAll(PLACEHOLDER)].map(m => m[1]).filter(name => !names.includes(name));
  if (unknown.length) throw new Error(`i18n: ${where} names {${unknown.join('}, {')}}, which it is not given`);
  const fn = Array.isArray(spec) ? (...args) => fill(template, Object.fromEntries(names.map((name, i) => [name, args[i]]))) : values => fill(template, values || {});
  Object.defineProperty(fn, 'length', { value: Array.isArray(spec) ? names.length : 1 });
  return fn;
}

const isObject = value => value && typeof value === 'object' && !Array.isArray(value);

// A copy of `strings` with every template compiled.
function withTemplates(strings, prefix = '') {
  return Object.fromEntries(Object.entries(strings).map(([key, value]) => {
    const where = prefix ? `${prefix}.${key}` : key;
    if (Object.hasOwn(TEMPLATES, where)) return [key, compile(value, TEMPLATES[where], where)];
    return [key, isObject(value) ? withTemplates(value, where) : value];
  }));
}

// `extra` merged into `base`: a key of both must be an object in both, so a hand-written value never
// hides a string of the JSON.
function merge(base, extra, prefix = '') {
  const out = { ...base };
  for (const [key, value] of Object.entries(extra)) {
    const where = prefix ? `${prefix}.${key}` : key;
    if (!Object.hasOwn(out, key)) out[key] = value;
    else if (isObject(out[key]) && isObject(value)) out[key] = merge(out[key], value, where);
    else throw new Error(`i18n: ${where} is both in the JSON strings and written by hand`);
  }
  return out;
}

/** The dictionary of a language: its JSON strings with the templates compiled, plus the hand-written rest. */
export function dictionary(strings, extra = {}) {
  for (const where of Object.keys(TEMPLATES)) {
    const value = where.split('.').reduce((node, key) => node?.[key], strings);
    if (typeof value !== 'string') throw new Error(`i18n: the template ${where} is missing from the strings`);
  }
  return merge(withTemplates(strings), extra);
}
