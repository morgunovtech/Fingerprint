// Entry point: wires the controls, picks the language, and renders the walk.

import { APP_VERSION } from './config.js?v=4.7.5';
import { getEl } from './dom.js?v=4.7.5';
import { state, snapshot } from './state.js?v=4.7.5';
import { I18N, textsFor } from './i18n/index.js?v=4.7.5';
import { getSnapshot } from './signals.js?v=4.7.5';
import { autoFetchIp, fetchScan, fetchVisitorStats, runWebRtcProbe } from './network.js?v=4.7.5';
import { runTrackerTests } from './trackers.js?v=4.7.5';
import { renderWalk } from './walk.js?v=4.7.5';
import { handleShareClick, handleSaveClick } from './share.js?v=4.7.5';
import { readMarks, leaveMark, removeMark } from './supercookie.js?v=4.7.5';
import { runDnsLeakTest, runIpv6Test, runStunTest } from './thirdparty.js?v=4.7.5';

/* ---- The family chrome ---- */

// The bar, the language and theme menus and the footer are the morgunov.tech chrome (ds/v1/USAGE.md
// in about-me-page, "Service chrome"). ds/v1/chrome.js, a copy of the design system's script, opens
// and closes the menus and owns the theme: data-theme and data-theme-preference on <html>, the
// choice under the theme-preference key, the checked item of the theme menu. This module only puts
// the chrome's words into the page's language, which changes in place, and switches the language.
export function labelChrome(t) {
  const c = t.chrome || {};
  const skip = getEl('skipLink');
  if (skip) skip.textContent = c.skip || '';
  const code = state.lang.toUpperCase();
  const langCode = getEl('langCode');
  if (langCode) langCode.textContent = code;
  getEl('lang-toggle')?.setAttribute('aria-label', `${code} — ${c.changeLanguage || ''}`);
  getEl('lang-menu')?.querySelectorAll('[data-lang]').forEach(item => {
    item.setAttribute('aria-checked', String(item.dataset.lang === state.lang));
  });
  getEl('theme-toggle')?.setAttribute('aria-label', c.changeTheme || '');
  const modes = t.theme?.modes || {};
  getEl('theme-menu')?.querySelectorAll('[data-theme-value]').forEach(item => {
    const value = item.dataset.themeValue || '';
    item.textContent = modes[value] || value;
  });
}

/* ---- Language ---- */

// The address names the language, the rule of every morgunov.tech page: / is Russian, /en/ English,
// /uz/ Uzbek (the last two are pages of their own, site/en/index.html and site/uz/index.html, so a
// reader that runs no JavaScript gets them in their language). This module reads nothing else: no stored choice, no look
// at the browser's language list, no move to another address. Which page a reader of / gets is
// decided before this module runs, by the family's ds/v1/lang-init.js in the <head>: on / only, it
// opens the page of the browser's first language the page has, unless the reader came from a page
// of this site; /en/ and /uz/ always open as their address says. No language is stored.
export function languageOfAddress(pathname) {
  const match = /^\/(en|uz)(?:\/|$)/.exec(String(pathname || ''));
  return match ? match[1] : 'ru';
}

export function langFromPath() {
  try { return languageOfAddress(window.location.pathname); } catch (_) { return 'ru'; }
}

// A choice in the menu re-renders the page in place — the walk and a finished network check stay —
// and the address moves to that language's page, so a copied or shared link opens in the language
// on screen.
export function syncLangPath(lang) {
  try {
    const { pathname, search, hash } = window.location;
    if (!/^\/((en|uz)\/?)?$/.test(pathname)) return;
    const next = lang === 'en' || lang === 'uz' ? `/${lang}/` : '/';
    if (next !== pathname) window.history.replaceState(null, '', next + search + hash);
  } catch (_) { /* ignore */ }
}

function applyMeta(t) {
  const meta = t.meta || {};
  document.title = meta.title || '';
  for (const [id, value] of [['metaDescription', meta.description], ['ogTitle', meta.title], ['ogDescription', meta.description], ['twTitle', meta.title], ['twDescription', meta.description]]) {
    const el = document.getElementById(id);
    if (el) el.content = value || '';
  }
}

/* ---- Render ---- */

let renderToken = 0;
let probesStarted = false;

// The ad-blocker check and the WebRTC probe run once per page view, after the first snapshot.
function startProbes() {
  if (probesStarted) return;
  probesStarted = true;
  const probes = [
    runTrackerTests().then(results => { state.trackerResults = results; renderWalk(textsFor(state.lang)); })
      .catch(err => console.warn('tracker tests failed', err)),
    runWebRtcProbe().then(result => { state.webrtc = result; renderWalk(textsFor(state.lang)); })
      .catch(err => console.warn('WebRTC probe failed', err)),
    // The supercookie test only reads here: nothing is written and nothing goes to the network
    // (the HTTP cache is asked with only-if-cached; Chrome logs its miss as ERR_CACHE_MISS).
    readMarks().then(marks => { state.marks = marks; renderWalk(textsFor(state.lang)); })
      .catch(err => console.warn('mark read failed', err))
  ];
  // A visitor who left a mark from this tab comes back to the test after the reload, once every
  // probe has redrawn the walk (a redraw empties it for a moment and loses the scroll).
  if (state.markLeft) void Promise.allSettled(probes).then(() => getEl('supercookie')?.scrollIntoView?.({ block: 'start' }));
}

/* ---- The supercookie test (step 6) ---- */

// "Leave a mark" writes the mark and puts #supercookie into the address (history.replaceState: no
// new entry, no move), so a reload after clearing cookies says what was forgotten; "Remove the
// mark" erases it. Both read every place again and redraw.
export async function handleMark(action) {
  if (state.markBusy) return;
  state.markBusy = true;
  renderWalk(textsFor(state.lang));
  try {
    if (action === 'leave-mark') {
      await leaveMark();
      state.markLeft = true;
      try {
        const { pathname, search } = window.location;
        window.history.replaceState(null, '', `${pathname}${search}#supercookie`);
      } catch (_) { /* the address stays as it was */ }
    } else {
      await removeMark();
    }
    state.marks = await readMarks();
  } finally {
    state.markBusy = false;
    renderWalk(textsFor(state.lang));
  }
}

/* ---- Tests with third-party services (after step 6) ---- */

// The one place the page contacts ipleak.net, ipify and Cloudflare's STUN server: the button "Yes, run
// them", which is the visitor's consent for this run only. The three tests run side by side and
// each redraws the walk when its answer comes; the consent is not stored.
export async function handleThirdParty() {
  if (state.thirdParty.status === 'running') return;
  state.thirdParty = { status: 'running', dns: null, ipv6: null, stun: null };
  renderWalk(textsFor(state.lang));
  const settle = key => result => { state.thirdParty[key] = result; renderWalk(textsFor(state.lang)); };
  const failed = key => err => { console.warn(`${key} test failed`, err); settle(key)({ status: 'noAnswer' }); };
  await Promise.all([
    runDnsLeakTest().then(settle('dns'), failed('dns')),
    runIpv6Test().then(settle('ipv6'), failed('ipv6')),
    runStunTest().then(settle('stun'), failed('stun'))
  ]);
  state.thirdParty.status = 'done';
  renderWalk(textsFor(state.lang));
}

// The family footer is in the markup (index.html), so it is there without JavaScript. The script
// only puts its privacy line and the thanks link into the page's language and names the release it
// runs; the year is src/year.js's.
function renderFooter(t) {
  const privacy = getEl('footerPrivacy');
  if (privacy) privacy.textContent = t.footerPrivacy || '';
  const thanks = getEl('footerThanks');
  if (thanks && t.footerThanks) {
    thanks.textContent = t.footerThanks;
    thanks.href = t.footerThanksHref;
  }
  const build = getEl('buildMark');
  if (build) build.textContent = `v${APP_VERSION}`;
  const note = getEl('pageNote');
  if (note) note.textContent = t.pageNote || '';
  updateFooterVisitCount(t);
}

function updateFooterVisitCount(t) {
  const n = state.stats?.total_visits || 0;
  const el = document.getElementById('footerVisitCount');
  if (!n || !el) return;
  el.textContent = typeof t.footerVisits === 'function' ? t.footerVisits(n) : String(n);
  el.hidden = false;
}

export async function render(lang) {
  const token = ++renderToken;
  state.lang = lang in I18N ? lang : 'ru';
  const t = textsFor(state.lang);
  document.documentElement.lang = state.lang;
  applyMeta(t);
  // The language button shows the current code; the menu names the languages in their own words
  // (the markup) and marks the current one.
  labelChrome(t);

  // The intro: the Russian copy lives in the markup (readable without JavaScript); the other
  // languages swap it in from their strings.
  const introTitleEl = getEl('introTitle');
  if (introTitleEl) introTitleEl.textContent = t.introTitle || '';
  const introTextEl = getEl('introText');
  if (introTextEl) introTextEl.innerHTML = t.introRichHtml || '';
  // The Uzbek words are Tilmoch's machine translation, and the page says so under the intro; the
  // line is there in every language (scripts/locales.mjs), shown in Uzbek only.
  const machineNote = getEl('machine-note');
  if (machineNote) {
    machineNote.textContent = t.machineNote || '';
    machineNote.hidden = state.lang !== 'uz';
  }
  const detailTitle = getEl('detailTitle');
  if (detailTitle) detailTitle.textContent = t.details.title;
  renderFooter(t);
  state.sharePayload = null;
  // The counters come when they come: the footer's line needs nothing else, so it is written as
  // soon as they are here, in the language on screen by then — until 4.7.5 an answer that came
  // before the snapshot was ready wrote no line at all. The walk is drawn again only once it exists.
  fetchVisitorStats().then(() => {
    updateFooterVisitCount(textsFor(state.lang));
    if (token === renderToken && snapshot.value) renderWalk(t);
  });

  try {
    await getSnapshot();
    if (token !== renderToken) return;
    renderWalk(t);
    startProbes();
  } catch (e) {
    if (token !== renderToken) return;
    console.error(e);
    alert(t.errorMessage(e.message || String(e)));
  }
}

/* ---- The network check (the button at step 3) ---- */

export async function handleNetworkCheck() {
  if (state.networkStatus === 'loading') return;
  const t = textsFor(state.lang);
  state.networkStatus = 'loading';
  renderWalk(t);
  try {
    state.serverData = null;
    state.scan = null;
    const data = await autoFetchIp();
    if (!data) throw new Error('no answer');
    try { await fetchScan(data.ip); } catch (e) { console.warn('scan failed:', e.message); }
    state.networkStatus = 'done';
  } catch (e) {
    state.networkStatus = 'failed';
    console.warn('network check failed:', e.message);
  }
  renderWalk(textsFor(state.lang));
  if (state.networkStatus === 'done') getEl('step-3')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
}

/* ---- Start ---- */

// The Russian intro as the markup holds it. On / it is the intro block itself; /en/ and /uz/ arrive
// with their own intro and the Russian one kept in a <template lang="ru"> at the start of the block
// (bodyRules in scripts/locales.mjs, which builds the two pages), so that a reader without JavaScript gets the page's
// language there.
export function russianIntro(html) {
  const kept = String(html || '').match(/^<template lang="ru">([\s\S]*?)<\/template>/);
  return kept ? kept[1] : String(html || '');
}

// 4.3.0 kept the language picked in the menu under lang-preference for a day. Nothing writes the
// key now, and ds/v1/lang-init.js still reads it (for the site that does remember), so what is
// left of it is removed at start: it would hold a reader on a language the menu no longer changes.
export function forgetStoredLanguage() {
  try { window.localStorage.removeItem('lang-preference'); } catch (_) { /* no storage: nothing to remove */ }
}

export function initApp() {
  forgetStoredLanguage();
  // The Russian intro is the one in the markup; the strings table reads it once from there.
  I18N.ru.introRichHtml = russianIntro(getEl('introText')?.innerHTML);
  const lang = langFromPath();

  // The language switches in place: the items are links to /, /en/ and /uz/, but the page
  // re-renders instead of loading again, and the address follows. ds/v1/chrome.js closes the menu
  // from its own listener on the document: the click must reach it, so nothing here stops it on
  // the way up. The choice is stored nowhere: the address is all that keeps it.
  getEl('lang-menu')?.querySelectorAll('[data-lang]').forEach(item => {
    item.addEventListener('click', event => {
      event.preventDefault();
      const value = item.dataset.lang;
      if (!value) return;
      syncLangPath(value);
      render(value).catch(e => console.error(e));
    });
  });
  // The walk re-renders itself, so its buttons are handled by their data-action, not by element.
  getEl('walk')?.addEventListener('click', event => {
    const btn = event.target?.closest?.('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'check-network') handleNetworkCheck().catch(e => console.error(e));
    else if (action === 'share') handleShareClick(btn).catch(() => {});
    else if (action === 'save') handleSaveClick().catch(() => {});
    else if (action === 'leave-mark' || action === 'remove-mark') handleMark(action).catch(e => console.error(e));
    else if (action === 'run-third-party') handleThirdParty().catch(e => console.error(e));
  });

  state.lang = lang;
  try { state.markLeft = window.location.hash === '#supercookie'; } catch (_) { /* no address */ }
  render(lang).catch(e => console.error(e));
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initApp);
else initApp();
