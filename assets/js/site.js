// Família Leve — partes gerais do site: menu, animações de entrada, telas que encolhem para caber,
// versões e instaladores mais novos (API do GitHub) e a prévia de lançamento.
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var T = function (x) { return window.t ? window.t(x) : x; };
  var LOC = function () { return window.siteLocale ? window.siteLocale() : 'pt-BR'; };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.SITE = { reduce: reduce };

  // ---------- Navbar ----------
  var nav = $('#nav');
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var menuBtn = $('#navMenu'), links = $('#navLinks');
  function setMenu(open) {
    links.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.innerHTML = '<i data-icon="' + (open ? 'close' : 'menu') + '"></i>';
    window.fillIcons && window.fillIcons(menuBtn);
  }
  menuBtn.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!links.classList.contains('open')); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', function (e) { if (!e.target.closest('#nav')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Link da seção visível fica marcado.
  var secLinks = $$('.nav-links a[href^="#"]');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        secLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['leve', 'ilha', 'assistente', 'loja', 'codigo', 'lancamento', 'baixar', 'perguntas', 'topo'].forEach(function (id) { var el = document.getElementById(id); if (el) secObs.observe(el); });
  }

  // ---------- Animação de entrada ----------
  if ('IntersectionObserver' in window && !reduce) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); revObs.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.reveal').forEach(function (el) { revObs.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // ---------- Telas de exemplo: tamanho fixo, encolhidas para caber ----------
  var fits = $$('.fit');
  function layoutFits() {
    fits.forEach(function (f) {
      var w = +f.dataset.w, h = +f.dataset.h;
      // Algumas telas têm um tamanho próprio para celular (mais estreito, para a ilha ficar grande).
      if (f.dataset.wm && f.parentElement.clientWidth < 640) { w = +f.dataset.wm; h = +f.dataset.hm; }
      var scroller = f.parentElement.classList.contains('fit-scroll') ? f.parentElement : null;
      var avail = f.clientWidth;
      if (scroller) {
        var cs = getComputedStyle(scroller);
        avail = scroller.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      }
      var k = Math.min(1, avail / w);
      if (f.dataset.min) k = Math.max(+f.dataset.min, k);
      f.style.width = scroller ? (w * k) + 'px' : '';
      f.style.height = (h * k) + 'px';
      // Começa mostrando o meio (a doca).
      if (scroller && w * k > avail && !scroller.dataset.centered) { scroller.scrollLeft = (w * k - avail) / 2; scroller.dataset.centered = '1'; }
      var child = f.firstElementChild;
      child.style.width = w + 'px';
      child.style.height = h + 'px';
      child.style.transform = 'scale(' + k + ')';
      f.dataset.k = k;
    });
  }
  window.fitScale = function (el) { var f = el.closest('.fit'); return f ? (+f.dataset.k || 1) : 1; };
  layoutFits();
  if ('ResizeObserver' in window) new ResizeObserver(layoutFits).observe(document.body);
  else window.addEventListener('resize', layoutFits);

  // Avisa as demonstrações quando ficam visíveis (para não gastar o PC fora da tela).
  window.whenVisible = function (el, cb) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (entries) { entries.forEach(function (en) { cb(en.isIntersecting); }); }, { threshold: 0.15 }).observe(el);
  };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  $('#year').textContent = new Date().getFullYear();

  // ---------- Versões e instaladores (GitHub Releases) ----------
  // Busca a versão mais nova na hora. Guarda por 30 min para não gastar o limite da API do GitHub.
  // Se a API falhar, os botões continuam levando para a página "Releases → Latest" do app.
  var CACHE_MIN = 10;
  function fmtMB(b) { return Math.round(b / 1048576) + ' MB'; }
  function fmtDate(iso) { try { return new Date(iso).toLocaleDateString(LOC()); } catch (e) { return ''; } }
  function getJSON(url, key) {
    try {
      var c = JSON.parse(localStorage.getItem(key) || 'null');
      if (c && Date.now() - c.t < CACHE_MIN * 60000) return Promise.resolve(c.v);
    } catch (e) { /* sem cache */ }
    return fetch(url, { headers: { Accept: 'application/vnd.github+json' } }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (v) {
      try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), v: v })); } catch (e) { /* cheio */ }
      return v;
    });
  }
  window.RELEASES = {};
  Object.keys(window.APPS).forEach(function (id) {
    var app = window.APPS[id];
    getJSON('https://api.github.com/repos/' + app.repo + '/releases/latest', 'rel:' + app.repo).then(function (rel) {
      var asset = (rel.assets || []).filter(function (a) { return /setup.*\.exe$/i.test(a.name); })[0] ||
                  (rel.assets || []).filter(function (a) { return /\.exe$/i.test(a.name); })[0];
      var ver = String(rel.tag_name || '').replace(/^v/i, '');
      var info = { version: ver, url: asset ? asset.browser_download_url : rel.html_url, size: asset ? asset.size : 0, date: rel.published_at, page: rel.html_url };
      window.RELEASES[id] = info;
      applyRelease(id, info);
    }).catch(function () { /* fica o link para Releases → Latest */ });
    getJSON('https://api.github.com/repos/' + app.repo, 'repo:' + app.repo).then(function (r) {
      STARS[id] = r.stargazers_count || 0;
      paintStars(id);
    }).catch(function () {});
  });
  var STARS = {};
  function paintStars(id) {
    var n = STARS[id];
    if (n == null) return;
    $$('[data-stars="' + id + '"]').forEach(function (el) {
        el.innerHTML = '<i data-icon="star"></i>' + (n ? n + ' ' + T(n === 1 ? 'estrela' : 'estrelas') : T('Dê uma estrela'));
        window.fillIcons(el);
    });
  }

  function applyRelease(id, info) {
    var app = window.APPS[id];
    $$('[data-ver="' + id + '"]').forEach(function (el) { el.textContent = 'v' + info.version; });
    $$('[data-app="' + id + '"]').forEach(function (box) {
      $$('[data-dl]', box).forEach(function (a) { a.href = info.url; a.removeAttribute('target'); });
      $$('[data-dl-label]', box).forEach(function (s) {
        s.innerHTML = T(box.classList.contains('dl-card') ? 'Baixar' : 'Baixar ' + app.artigo + ' ' + app.nome) + ' <span class="v">v' + info.version + '</span>';
      });
      $$('[data-dl-meta]', box).forEach(function (m) {
        var parts = ['Windows 11'];
        if (info.size) parts.push(fmtMB(info.size));
        if (info.date) parts.push(T('atualizado em') + ' ' + fmtDate(info.date));
        m.textContent = parts.join(' · ');
      });
    });
    if (id === (window.LANCAMENTO && window.LANCAMENTO.app)) launchRefresh();
  }

  // ---------- Prévia de lançamento ----------
  var L = window.LANCAMENTO || {};
  var q = new URLSearchParams(location.search).get('lancamento');
  if (q) { L.mostrar = true; L.data = q; }
  var target = L.data ? new Date(L.data) : null;
  var launchTimer = 0;
  function launchRefresh() {
    if (!L.mostrar || !target || isNaN(target)) return;
    var sec = $('#lancamento');
    sec.classList.remove('hidden');
    $('#navLaunch').classList.remove('hidden');
    $('#launchEyebrow').textContent = T(L.etiqueta || 'Prévia de lançamento');
    $('#launchDate').textContent = target.toLocaleString(LOC(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    var app = window.APPS[L.app] || window.APPS.leve;
    var btn = $('#launchBtn');
    var left = target - Date.now();
    if (left <= 0) {
      $('#launchTitle').textContent = T(L.tituloDepois || 'Já chegou!');
      $('#launchText').textContent = T(L.textoDepois || '');
      $('#countdown').classList.add('hidden');
      var rel = window.RELEASES[L.app];
      btn.href = rel ? rel.url : 'https://github.com/' + app.repo + '/releases/latest';
      btn.removeAttribute('target');
      btn.innerHTML = '<i data-icon="download"></i>' + T('Baixar ' + app.artigo + ' ' + app.nome) + (rel ? ' <span class="v">v' + rel.version + '</span>' : '');
      window.fillIcons(btn);
      clearInterval(launchTimer);
      return;
    }
    $('#launchTitle').textContent = T(L.titulo || '');
    $('#launchText').textContent = T(L.texto || '');
    btn.href = 'https://github.com/' + app.repo + '/releases';
    btn.target = '_blank'; btn.rel = 'noopener';
    var s = Math.floor(left / 1000);
    var vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    Object.keys(vals).forEach(function (k) {
      var el = $('[data-cd="' + k + '"]');
      var v = pad(vals[k]);
      if (el.textContent !== v) { el.textContent = v; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
    });
  }
  if (L.mostrar && target && !isNaN(target)) { launchRefresh(); launchTimer = setInterval(launchRefresh, 1000); }

  // Trocou o idioma: refaz o que foi montado na hora.
  document.addEventListener('langchange', function () {
    Object.keys(window.RELEASES).forEach(function (id) { applyRelease(id, window.RELEASES[id]); });
    Object.keys(STARS).forEach(paintStars);
    if (L.mostrar && target && !isNaN(target)) launchRefresh();
  });
})();

// ---------- Quem fez e links do dono (config.js: DONO e LINKS) ----------
(function () {
  'use strict';
  var T = function (x) { return window.t ? window.t(x) : x; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var dono = window.DONO || 'LuizF13';
  var links = (window.LINKS || []).filter(function (l) { return l && /^https:\/\//.test(l.url || ''); });
  function renderLinks() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-social]'), function (box) {
      box.innerHTML = links.map(function (l) {
        var ic = window.ICONS && window.ICONS[l.tipo] ? l.tipo : 'link';
        return '<a class="soc soc-' + esc(l.tipo || 'link') + '" href="' + esc(l.url) + '" target="_blank" rel="noopener me"><i data-icon="' + ic + '"></i><span>' + esc(T(l.nome || l.url.replace(/^https:\/\//, ''))) + '</span></a>';
      }).join('');
      if (window.fillIcons) window.fillIcons(box);
    });
    // Os marcados com suporte: true também entram na parte Suporte.
    var sup = document.querySelector('#suporte .sup-links');
    if (sup) {
      Array.prototype.forEach.call(sup.querySelectorAll('.sup-extra'), function (e) { e.remove(); });
      links.filter(function (l) { return l.suporte; }).reverse().forEach(function (l) {
        var ic = window.ICONS && window.ICONS[l.tipo] ? l.tipo : 'link';
        sup.insertAdjacentHTML('afterbegin', '<a class="sup sup-extra" href="' + esc(l.url) + '" target="_blank" rel="noopener"><span class="sup-ico soc-ico-' + esc(l.tipo) + '"><i data-icon="' + ic + '"></i></span><div><strong>' + esc(T('Entrar no servidor do Discord')) + '</strong><span>' + esc(T('Tire dúvidas, dê ideias e acompanhe as novidades.')) + '</span></div><i data-icon="arrowUp"></i></a>');
      });
      if (window.fillIcons) window.fillIcons(sup);
    }
  }
  renderLinks();
  document.addEventListener('langchange', renderLinks);
  function paint() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-owner]'), function (el) { el.textContent = dono; });
    var fm = document.getElementById('footMade');
    if (fm) fm.textContent = T('Os apps e este site foram feitos inteiramente com IA (Claude, da Anthropic), a partir da ideia e da direção de {x}. Não é um projeto oficial da Anthropic.').replace('{x}', dono);
  }
  paint();
  document.addEventListener('langchange', paint);
})();
