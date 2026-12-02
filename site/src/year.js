// The year in the family footer follows the visitor's clock, so the line is right on 1 January
// without a release. The markup carries a year as the fallback for a reader without JavaScript
// (<span data-year> in index.html and 404.html); this replaces it once the page is parsed.
// A plain deferred script, not a module: 404.html loads no module.
(function () {
  var year = String(new Date().getFullYear());
  var marks = document.querySelectorAll('[data-year]');
  for (var i = 0; i < marks.length; i++) marks[i].textContent = year;
})();
