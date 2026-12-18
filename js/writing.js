/* Writing: posts from Sanity (site posts) and data/medium.json (synced
   hourly from Medium by .github/workflows/medium.yml), newest first.
   Home shows the latest three; /writing/ lists all and opens a reader. */
(function () {
  'use strict';
  var listEl = document.getElementById('posts');
  var latestEl = document.getElementById('latest-posts');
  if (!listEl && !latestEl) return;

  var SANITY = 'https://0y15vxbi.api.sanity.io/v2021-10-21/data/query/production?query=' +
    encodeURIComponent('*[_type == "post"] | order(publishedAt desc) {title, slug, publishedAt, body}');
  var LOCALES = { en: 'en-US', az: 'az-Latn-AZ', ru: 'ru-RU', de: 'de-DE' };
  var posts = [];

  function slugify(s) {
    return String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/ə/g, 'e').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function fmt(ts) {
    if (!ts) return '';
    try { return new Date(ts).toLocaleDateString(LOCALES[currentLang()] || 'en-GB', { month: 'short', year: 'numeric' }); }
    catch (e) { return new Date(ts).toISOString().slice(0, 7); }
  }
  function textOf(html) {
    var d = document.createElement('div');
    d.innerHTML = html || '';
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function excerpt(text) { return text.length > 170 ? text.slice(0, 170).replace(/\s+\S*$/, '') + '…' : text; }

  // Medium HTML comes from our own JSON, but strip anything executable anyway.
  function clean(html) {
    var doc = new DOMParser().parseFromString('<div>' + (html || '') + '</div>', 'text/html');
    doc.querySelectorAll('script, style, iframe, object, embed, form, link, meta').forEach(function (n) { n.remove(); });
    doc.querySelectorAll('img[src*="/_/stat"], img[width="1"]').forEach(function (n) { n.remove(); });
    doc.querySelectorAll('*').forEach(function (n) {
      Array.prototype.slice.call(n.attributes).forEach(function (a) {
        var v = a.value.trim().toLowerCase();
        if (a.name.indexOf('on') === 0 || ((a.name === 'href' || a.name === 'src') && v.indexOf('javascript:') === 0)) n.removeAttribute(a.name);
      });
      if (n.tagName === 'A') { n.setAttribute('target', '_blank'); n.setAttribute('rel', 'noopener'); }
      if (n.tagName === 'IMG') { n.setAttribute('loading', 'lazy'); n.removeAttribute('width'); n.removeAttribute('height'); }
    });
    return doc.body.firstChild.innerHTML;
  }

  function row(p, href) {
    return '<li><a href="' + href + '">' +
      '<span class="when">' + esc(fmt(p.ts)) + '</span>' +
      '<span><span class="p-title">' + esc(p.title) + '</span>' +
      '<span class="p-excerpt">' + esc(p.excerpt) + '</span>' +
      (p.tag ? '<span class="p-tag">' + esc(p.tag) + '</span>' : '') + '</span></a></li>';
  }

  function render() {
    posts.sort(function (a, b) { return b.ts - a.ts; });
    if (latestEl) {
      latestEl.innerHTML = posts.length
        ? posts.slice(0, 3).map(function (p) { return row(p, '/writing/#' + p.slug); }).join('')
        : '<li class="empty">' + esc(t('writing.empty')) + '</li>';
    }
    if (listEl) {
      listEl.innerHTML = posts.length
        ? posts.map(function (p) { return row(p, '#' + p.slug); }).join('')
        : '<li class="empty">' + esc(t('writing.empty')) + '</li>';
      route();
    }
  }

  var reader = document.getElementById('reader');
  function route() {
    if (!reader) return;
    var slug = decodeURIComponent(location.hash.slice(1));
    var post = posts.filter(function (p) { return p.slug === slug; })[0];
    var listWrap = document.getElementById('post-list');
    if (!post) { reader.hidden = true; if (listWrap) listWrap.hidden = false; return; }
    reader.querySelector('h1').textContent = post.title;
    reader.querySelector('.r-meta').textContent = [fmt(post.ts), post.tag].filter(Boolean).join(' · ');
    var src = reader.querySelector('.r-source');
    if (post.link) { src.href = post.link; src.hidden = false; } else { src.hidden = true; }
    reader.querySelector('.r-body').innerHTML = post.html;
    reader.hidden = false;
    if (listWrap) listWrap.hidden = true;
    document.title = post.title + ' — Mahammad Alakbarli';
    window.scrollTo(0, 0);
  }
  if (reader) {
    window.addEventListener('hashchange', route);
    reader.querySelector('.back').addEventListener('click', function () {
      history.pushState('', document.title, location.pathname);
      document.title = t('writing.title') + ' — Mahammad Alakbarli';
      route();
    });
  }

  var medium = fetch('/data/medium.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : []; }).then(function (items) {
    (Array.isArray(items) ? items : []).forEach(function (it) {
      var cat = Array.isArray(it.categories) && it.categories[0];
      var text = textOf(it.content);
      var ts = Date.parse(String(it.pubDate || '').replace(/^(\d{4}-\d{2}-\d{2}) /, '$1T')) || 0;
      posts.push({ title: it.title || '', slug: slugify(it.title || 'post'), ts: ts,
        tag: cat ? cat.replace(/-/g, ' ') : 'Medium', excerpt: excerpt(text), html: clean(it.content), link: it.link || null });
    });
  }).catch(function () {});

  var sanity = fetch(SANITY).then(function (r) { return r.ok ? r.json() : { result: [] }; }).then(function (data) {
    (data.result || []).forEach(function (p) {
      var paras = (p.body || []).filter(function (b) { return b._type === 'block' && b.children; })
        .map(function (b) { return b.children.map(function (s) { return s.text || ''; }).join(''); });
      var text = paras.join(' ');
      posts.push({ title: p.title || '', slug: (p.slug && p.slug.current) || slugify(p.title || 'post'), ts: Date.parse(p.publishedAt) || 0,
        tag: '', excerpt: excerpt(text), html: paras.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join(''), link: null });
    });
  }).catch(function () {});

  Promise.all([medium, sanity]).then(render);
  document.addEventListener('langchange', function () { if (posts.length) render(); });
})();
