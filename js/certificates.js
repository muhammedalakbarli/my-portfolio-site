/* Certificates: a curated list kept here, plus any extra entries from
   Sanity (merged by name, so nothing appears twice). group: cert | course */
(function () {
  'use strict';
  var certEl = document.getElementById('certs-cert');
  var courseEl = document.getElementById('certs-course');
  if (!certEl) return;

  var CERTS = [
    { name: 'Foundations of Cybersecurity', issuer: 'Google', date: '2026-01', group: 'cert',
      link: 'https://coursera.org/share/47f48183c68ecd124c9e29fb283a43ab',
      image: 'https://cdn.sanity.io/images/0y15vxbi/production/7682ddd5e9e84f7dc5d48e8af74d32bfe37a0188-1060x821.png?w=160&fit=max&auto=format' },
    { name: 'Pre Security', issuer: 'TryHackMe', date: '2026-04', group: 'cert',
      link: 'https://tryhackme-certificates.s3-eu-west-1.amazonaws.com/THM-WGQ97NGTK6.pdf',
      image: '/assets/certs/thm-pre-security.png' },
    { name: 'Ethical Hacking with Kali Linux', issuer: 'IBM', date: '2025-10', group: 'cert',
      link: 'https://coursera.org/share/5ce5e055ee4e980eadfa0bae76dca237',
      image: 'https://cdn.sanity.io/images/0y15vxbi/production/204da4315a9a72c60720d8bfc3cc2dff1e81fc45-950x738.png?w=160&fit=max&auto=format' },
    { name: 'Introduction to Ethical Hacking Principles', issuer: 'SkillUp', date: '2025-09', group: 'cert',
      link: 'https://coursera.org/share/e4e3174fbc57abf20f5b40efe16cc44c',
      image: 'https://cdn.sanity.io/images/0y15vxbi/production/b5ad04db808bb168ff8feab1c15ee25e5586f6d7-953x734.png?w=160&fit=max&auto=format' },
    { name: 'Programming for Everybody (Getting Started with Python)', issuer: 'University of Michigan', date: '2026-03', group: 'course',
      link: 'https://coursera.org/share/40dd77c5cf70b78fde48d58809e0bdf1',
      image: 'https://cdn.sanity.io/images/0y15vxbi/production/b704e68c2e6946f5a339ca876edeb321d6aacd8b-1065x819.png?w=160&fit=max&auto=format' },
    { name: 'Build Your Portfolio Website with HTML and CSS', issuer: 'Coursera Project Network', date: '2026-03', group: 'course',
      link: 'https://www.coursera.org/account/accomplishments/records/QUL1R4AU21DJ', image: null },
  ];
  var LOCALES = { en: 'en-US', az: 'az-Latn-AZ', ru: 'ru-RU', de: 'de-DE' };

  function key(n) { return String(n).toLowerCase().replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(ym) {
    var d = new Date(ym + '-15T00:00:00');
    if (isNaN(d)) return ym || '';
    try { return d.toLocaleDateString(LOCALES[currentLang()] || 'en-GB', { month: 'short', year: 'numeric' }); } catch (e) { return ym; }
  }
  function toYM(s) {
    if (!s) return '';
    if (/^\d{4}-\d{2}/.test(s)) return s.slice(0, 7);
    var d = new Date('1 ' + s);
    return isNaN(d) ? s : d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }

  function item(c) {
    var thumb = c.image
      ? '<span class="cert-thumb" style="background-image:url(\'' + esc(c.image) + '\')" aria-hidden="true"></span>'
      : '<span class="cert-thumb blank" aria-hidden="true">PDF</span>';
    return '<li>' + thumb +
      '<div><div class="cert-name">' + esc(c.name) + '</div>' +
      '<div class="cert-from">' + esc(c.issuer) + ' · <span class="when">' + esc(fmt(c.date)) + '</span></div></div>' +
      (c.link ? '<a class="text-link" href="' + esc(c.link) + '" target="_blank" rel="noopener">' + esc(t('certs.verify')) + '</a>' : '<span></span>') +
      '</li>';
  }
  function render() {
    var by = function (a, b) { return b.date.localeCompare(a.date); };
    certEl.innerHTML = CERTS.filter(function (c) { return c.group === 'cert'; }).sort(by).map(item).join('');
    if (courseEl) courseEl.innerHTML = CERTS.filter(function (c) { return c.group === 'course'; }).sort(by).map(item).join('');
  }
  render();
  document.addEventListener('langchange', render);

  var q = encodeURIComponent('*[_type == "certificate"] | order(order asc, _createdAt asc) {name, issuer, date, image, link}');
  fetch('https://0y15vxbi.api.sanity.io/v2021-10-21/data/query/production?query=' + q)
    .then(function (r) { return r.ok ? r.json() : { result: [] }; })
    .then(function (data) {
      var known = {};
      CERTS.forEach(function (c) { known[key(c.name)] = 1; });
      var added = 0;
      (data.result || []).forEach(function (c) {
        if (!c.name || known[key(c.name)]) return;
        var ref = c.image && c.image.asset && c.image.asset._ref;
        var img = ref ? 'https://cdn.sanity.io/images/0y15vxbi/production/' + ref.replace(/^image-/, '').replace(/-([a-z]+)$/, '.$1') + '?w=160&fit=max&auto=format' : null;
        CERTS.push({ name: c.name.trim(), issuer: c.issuer || '', date: toYM(c.date), group: 'cert', link: c.link || null, image: img });
        added++;
      });
      if (added) render();
    }).catch(function () {});
})();
