// Loja do Leve no site: mostra os apps do catálogo da loja (o mesmo arquivo que o Leve usa),
// lido na hora do GitHub. Se o GitHub não responder, usa a cópia guardada em assets/catalog.json.
(function () {
  'use strict';
  var grid = document.getElementById('storeGrid');
  if (!grid) return;
  var LIVE = 'https://raw.githubusercontent.com/LuizF13/leve/main/catalog/catalog.json';
  var LOCAL = 'assets/catalog.json';
  var HIDE = { leve: true }; // o próprio Leve já tem a seção dele
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var icon = function (n) { return '<i data-icon="' + esc(n) + '"></i>'; };
  var cats = [], apps = [], cat = '', q = '';

  function fmtCount(n) {
    if (!n) return '';
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', ',') + ' mi';
    if (n >= 1e3) return Math.round(n / 1e3) + ' mil';
    return String(n);
  }
  function catOf(id) { for (var i = 0; i < cats.length; i++) if (cats[i].id === id) return cats[i]; return { name: '', icon: 'apps' }; }

  function card(a, i) {
    var c = catOf(a.category);
    // Logo do app: o do catálogo; se não tiver, o logo oficial guardado no site (assets/img/apps/<id>.png).
    var src = a.icon || 'assets/img/apps/' + a.id + '.png';
    var ico = '<img src="' + esc(src) + '" alt="" loading="lazy" referrerpolicy="no-referrer" data-cat-icon="' + esc(c.icon || 'apps') + '" />';
    var seals = '';
    if (a.badges && a.badges.official) seals += '<em class="seal">' + icon('verified') + 'Oficial</em>';
    else if (a.badges && a.badges.verified) seals += '<em class="seal ver">' + icon('check') + 'Verificado</em>';
    if (a.openSource) seals += '<em class="seal open">' + icon('code') + 'Código aberto</em>';
    var meta = [];
    if (a.latest && a.latest.version) meta.push('<span>v' + esc(a.latest.version) + '</span>');
    if (a.stats && a.stats.downloads) meta.push('<span>' + icon('download') + fmtCount(a.stats.downloads) + '</span>');
    var link = a.homepage ? '<a href="' + esc(a.homepage) + '" target="_blank" rel="noopener">Site ' + icon('arrowUp') + '</a>' : '';
    return '<article class="sapp" style="--i:' + i + '">' +
      '<div class="sapp-top"><span class="sapp-ico logo">' + ico + '</span><div class="sapp-name"><strong>' + esc(a.name) + '</strong><span>' + esc(a.developer || '') + (c.name ? ' · ' + esc(c.name) : '') + '</span></div></div>' +
      (seals ? '<div class="sapp-seals">' + seals + '</div>' : '') +
      '<p>' + esc(a.description) + '</p>' +
      '<div class="sapp-foot"><div>' + meta.join(' · ') + '</div>' + link + '</div>' +
      '</article>';
  }

  function render() {
    var s = q.trim().toLowerCase();
    var list = apps.filter(function (a) {
      if (cat && a.category !== cat) return false;
      if (!s) return true;
      return [a.name, a.description, a.developer].concat(a.tags || []).join(' ').toLowerCase().indexOf(s) >= 0;
    });
    grid.innerHTML = list.length ? list.map(card).join('') : '<p class="store-empty">Nenhum app encontrado.</p>';
    window.fillIcons(grid);
    // Ícone que não carregou: troca pelo da categoria.
    Array.prototype.forEach.call(grid.querySelectorAll('.sapp-ico img'), function (img) {
      img.addEventListener('error', function () { var sp = img.parentNode; sp.classList.remove('logo'); sp.innerHTML = icon(img.dataset.catIcon || 'apps'); window.fillIcons(sp); });
    });
  }

  function renderCats() {
    var used = cats.filter(function (c) { return apps.some(function (a) { return a.category === c.id; }); });
    var box = document.getElementById('storeCats');
    box.innerHTML = '<button data-cat="" class="on">' + icon('explore') + 'Todos</button>' +
      used.map(function (c) { return '<button data-cat="' + esc(c.id) + '">' + icon(c.icon) + esc(c.name) + '</button>'; }).join('');
    window.fillIcons(box);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-cat]');
      if (!b) return;
      cat = b.dataset.cat;
      Array.prototype.forEach.call(box.children, function (x) { x.classList.toggle('on', x === b); });
      render();
    });
  }

  function load(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  load(LIVE).catch(function () { return load(LOCAL); }).then(function (c) {
    cats = c.categories || [];
    apps = (c.apps || []).filter(function (a) { return !HIDE[a.id]; })
      // Oficiais primeiro, depois os mais baixados.
      .sort(function (a, b) { return ((b.badges && b.badges.official) ? 1 : 0) - ((a.badges && a.badges.official) ? 1 : 0) || ((b.stats && b.stats.downloads) || 0) - ((a.stats && a.stats.downloads) || 0); });
    var n = document.getElementById('storeCount');
    if (n) n.textContent = apps.length + ' apps';
    renderCats();
    render();
  }).catch(function () {
    grid.innerHTML = '<p class="store-empty">Não deu para carregar a lista agora. Ela está dentro do Leve.</p>';
  });
  document.getElementById('storeQ').addEventListener('input', function (e) { q = e.target.value; render(); });
})();
