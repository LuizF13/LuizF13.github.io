// Idiomas do site: Português (Brasil), English, Español, Français, Deutsch, Italiano.
// O texto original (em português) está no próprio HTML; as traduções ficam em i18n-dict.js.
// Detecta o idioma do navegador, lembra a escolha e troca a página inteira na hora (sem recarregar).
(function () {
  'use strict';
  var LANGS = [
    { id: 'pt', name: 'Português (Brasil)', short: 'PT', locale: 'pt-BR', html: 'pt-BR' },
    { id: 'en', name: 'English', short: 'EN', locale: 'en-US', html: 'en' },
    { id: 'es', name: 'Español', short: 'ES', locale: 'es-ES', html: 'es' },
    { id: 'fr', name: 'Français', short: 'FR', locale: 'fr-FR', html: 'fr' },
    { id: 'de', name: 'Deutsch', short: 'DE', locale: 'de-DE', html: 'de' },
    { id: 'it', name: 'Italiano', short: 'IT', locale: 'it-IT', html: 'it' }
  ];
  var IDX = { en: 0, es: 1, fr: 2, de: 3, it: 4 };
  // Bandeirinhas em SVG (emoji de bandeira não aparece no Windows).
  var FLAGS = {
    pt: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#009c3b"/><path d="M15 2.2 27.6 10 15 17.8 2.4 10z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.7" fill="#002776"/><path d="M10.6 9.2c3-.7 6.2-.4 8.9 1" stroke="#fff" stroke-width=".9" fill="none"/></svg>',
    en: '<svg viewBox="0 0 60 30"><rect width="60" height="30" fill="#012169"/><path d="M0 0l60 30M60 0 0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30M60 0 0 30" stroke="#c8102e" stroke-width="2.4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#c8102e" stroke-width="6"/></svg>',
    es: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#aa151b"/><rect y="5" width="30" height="10" fill="#f1bf00"/></svg>',
    fr: '<svg viewBox="0 0 30 20"><rect width="10" height="20" fill="#0055a4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ef4135"/></svg>',
    de: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#ffce00"/><rect width="30" height="13.34" fill="#dd0000"/><rect width="30" height="6.67" fill="#000"/></svg>',
    it: '<svg viewBox="0 0 30 20"><rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/></svg>'
  };
  var DICT = window.I18N_DICT || {};
  var lang = 'pt';

  // Tradução de um texto em português (os scripts usam isto para o que montam na hora).
  function t(s) {
    if (lang === 'pt' || s == null) return s;
    var e = DICT[String(s).replace(/\s+/g, ' ').trim()];
    return e && e[IDX[lang]] != null ? e[IDX[lang]] : s;
  }
  window.t = t;
  window.siteLang = function () { return lang; };
  window.siteLocale = function () { for (var i = 0; i < LANGS.length; i++) if (LANGS[i].id === lang) return LANGS[i].locale; return 'pt-BR'; };

  // ---------- Página ----------
  var SKIP = 'script,style,svg,iframe,noscript,[data-i18n-skip],#storeGrid,#storeCats,[data-dl-label],[data-dl-meta],.ver,[data-stars],#pixCode,#payLinks,#supEmailTxt,#supPageTxt,#lvQuery,#launchTitle,#launchText,#launchDate,#launchEyebrow,#storeCount,#ilToast,#footMade';
  var ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];
  var origText = new WeakMap(), origHtml = new WeakMap(), origAttr = new WeakMap();
  var norm = function (s) { return s.replace(/\s+/g, ' ').trim(); };
  var hasText = function (el) { return norm(el.textContent).length > 0; };
  function isUnit(el) {
    if (el.hasAttribute('data-i18n-split')) return false;
    var txt = 0, inl = false;
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && norm(n.nodeValue)) txt++;
      else if (n.nodeType === 1 && n.matches('a,strong,b,em,kbd,code,span,small,br') && (n.tagName === 'BR' || hasText(n))) inl = true;
    }
    return (txt && inl) || txt > 1;
  }
  function walk(el) {
    if (el.nodeType !== 1 || (el.matches(SKIP) && el.tagName !== 'IFRAME')) return;
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var m = origAttr.get(el) || {};
      if (!(a in m)) { m[a] = el.getAttribute(a); origAttr.set(el, m); }
      if (m[a]) el.setAttribute(a, t(m[a]));
    });
    if (el.tagName === 'IFRAME') return; // do quadro, só o título; o conteúdo é a própria Ilha
    if (isUnit(el)) {
      if (!origHtml.has(el)) origHtml.set(el, { html: el.innerHTML, key: norm(el.textContent) });
      var o = origHtml.get(el), tr = t(o.key);
      el.innerHTML = tr !== o.key ? tr : o.html;
      if (window.fillIcons) window.fillIcons(el);
      return;
    }
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) {
        if (!origText.has(n)) origText.set(n, n.nodeValue);
        var raw = origText.get(n), k = norm(raw);
        if (!k) continue;
        var v = t(k);
        n.nodeValue = v === k ? raw : raw.match(/^\s*/)[0] + v + raw.match(/\s*$/)[0];
      } else if (n.nodeType === 1) walk(n);
    }
  }

  // Título, descrição e textos de compartilhamento.
  var META = [
    ['title', null], ['meta[name="description"]', 'content'], ['meta[property="og:title"]', 'content'], ['meta[property="og:description"]', 'content'],
    ['meta[name="twitter:title"]', 'content'], ['meta[name="twitter:description"]', 'content'], ['meta[property="og:image:alt"]', 'content']
  ];
  var metaOrig = {};
  function applyMeta() {
    META.forEach(function (m) {
      var el = document.querySelector(m[0]);
      if (!el) return;
      var cur = m[1] ? el.getAttribute(m[1]) : el.textContent;
      if (!(m[0] in metaOrig)) metaOrig[m[0]] = cur;
      var v = t(metaOrig[m[0]]);
      if (m[1]) el.setAttribute(m[1], v); else el.textContent = v;
    });
    var loc = document.querySelector('meta[property="og:locale"]');
    if (loc) loc.setAttribute('content', window.siteLocale().replace('-', '_'));
  }

  function setLang(id, save) {
    if (!LANGS.some(function (l) { return l.id === id; })) id = 'pt';
    lang = id;
    var L = LANGS.filter(function (l) { return l.id === id; })[0];
    document.documentElement.lang = L.html;
    if (save) try { localStorage.setItem('site.lang', id); } catch (e) { /* ok */ }
    walk(document.body);
    applyMeta();
    paintPicker();
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: id } }));
    // A ilha (iframe) também fica sabendo.
    Array.prototype.forEach.call(document.querySelectorAll('iframe'), function (f) {
      try { f.contentWindow.postMessage({ to: 'ilha-demo', type: 'lang', lang: id }, '*'); } catch (e) { /* ok */ }
    });
  }
  window.setSiteLang = function (id) { setLang(id, true); };

  function detect() {
    var q = new URLSearchParams(location.search).get('lang');
    if (q) return q.slice(0, 2).toLowerCase();
    try { var s = localStorage.getItem('site.lang'); if (s) return s; } catch (e) { /* ok */ }
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'pt'];
    for (var i = 0; i < list.length; i++) {
      var p = String(list[i]).slice(0, 2).toLowerCase();
      if (LANGS.some(function (l) { return l.id === p; })) return p;
    }
    return 'en';
  }

  // ---------- Seletor com bandeirinhas ----------
  var btn, menu;
  function buildPicker() {
    var host = document.getElementById('langPick');
    if (!host) return;
    host.innerHTML = '<button class="btn ghost sm lang-btn" id="langBtn" type="button" aria-haspopup="true" aria-expanded="false"><span class="flag"></span><span class="lang-short"></span><i data-icon="down"></i></button>' +
      '<div class="lang-menu" id="langMenu" role="menu">' + LANGS.map(function (l) {
        return '<button type="button" role="menuitemradio" data-lang="' + l.id + '"><span class="flag">' + FLAGS[l.id] + '</span>' + l.name + '</button>';
      }).join('') + '</div>';
    btn = document.getElementById('langBtn');
    menu = document.getElementById('langMenu');
    if (window.fillIcons) window.fillIcons(host);
    btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-lang]');
      if (!b) return;
      toggle(false);
      setLang(b.dataset.lang, true);
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('#langPick')) toggle(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
  }
  function toggle(open) { if (!menu) return; menu.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  function paintPicker() {
    if (!btn) return;
    var L = LANGS.filter(function (l) { return l.id === lang; })[0];
    btn.querySelector('.flag').innerHTML = FLAGS[lang];
    btn.querySelector('.lang-short').textContent = L.short;
    btn.setAttribute('aria-label', t('Idioma') + ': ' + L.name);
    Array.prototype.forEach.call(menu.children, function (b) { var on = b.dataset.lang === lang; b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
  }

  buildPicker();
  lang = detect();
  if (!LANGS.some(function (l) { return l.id === lang; })) lang = 'en';
  // Os outros scripts montam partes da página na hora: traduz tudo quando a página terminar de carregar.
  document.addEventListener('DOMContentLoaded', function () { setLang(lang, false); });
})();
