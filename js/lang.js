/* Runs in <head> before first paint: picks the language so the page
   doesn't flash English before switching. */
(function () {
  var supported = ['az', 'en', 'ru', 'de'];
  var l = null;
  try { l = localStorage.getItem('lang'); } catch (e) {}
  if (supported.indexOf(l) < 0) {
    l = 'en';
    var prefs = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < prefs.length; i++) {
      var p = String(prefs[i]).slice(0, 2).toLowerCase();
      if (supported.indexOf(p) >= 0) { l = p; break; }
    }
  }
  var root = document.documentElement;
  root.setAttribute('data-lang', l);
  root.lang = l;
  if (l !== 'en') root.classList.add('i18n-pending');
})();
