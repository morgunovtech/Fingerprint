// The language of a page that does not exist is the language of its address, the rule of every
// morgunov.tech page: /en/… is English, /uz/… Uzbek, anything else Russian. 404.html says the same
// thing in three languages at once, so the document stays Russian with its English and Uzbek lines
// marked; this script marks the address's language in the bar: the code on the button, the
// button's label (with its own lang) and the checked item of the menu. This script stores nothing,
// reads no browser language and moves nowhere; a language picked in the menu is kept by
// ds/v1/chrome.js (lang-preference), as on the page itself.
(function () {
  var m = /^\/(en|uz)(\/|$)/.exec(location.pathname);
  var lang = m ? m[1] : 'ru';
  document.addEventListener('DOMContentLoaded', function () {
    var code = document.getElementById('langCode');
    if (code) code.textContent = lang.toUpperCase();
    var label = { ru: 'сменить язык', en: 'change language', uz: 'tilni oʻzgartirish' }[lang];
    var toggle = document.getElementById('lang-toggle');
    if (toggle) {
      toggle.setAttribute('lang', lang);
      toggle.setAttribute('aria-label', lang.toUpperCase() + ' — ' + label);
    }
    var items = document.querySelectorAll('#lang-menu [hreflang]');
    for (var i = 0; i < items.length; i++) items[i].setAttribute('aria-checked', String(items[i].getAttribute('hreflang') === lang));
  });
})();
