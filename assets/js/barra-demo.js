// Demonstração da Barra: vidro líquido de verdade sobre o papel de parede, doca com lupa,
// barra inteira, estilos do vidro e painéis (calendário, volume, música e clima).
(function () {
  'use strict';
  var screen = document.getElementById('brScreen');
  if (!screen || !window.LiquidGlass) return;
  var $ = function (s) { return screen.querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || screen).querySelectorAll(s)); };
  var bar = document.getElementById('brBar');

  var glass = new window.LiquidGlass(screen, 'assets/img/wall.webp', 1920, 1080);
  glass.register(bar, 'bar');
  $$('[data-glass]').forEach(function (el) { glass.register(el, el.dataset.glass); });
  // A faixa inteira só aparece no formato "barra inteira"; as pílulas, só na doca.
  var style = document.createElement('style');
  style.textContent = '.m-dock #brBar > .g-wrap{display:none}.m-full #brBar .zone > .g-wrap{display:none}';
  document.head.appendChild(style);

  // ---------- Formato ----------
  function setMode(m) {
    screen.classList.toggle('m-dock', m === 'dock');
    screen.classList.toggle('m-full', m === 'full');
    $$('#brMode button', document).forEach(function (b) { b.classList.toggle('on', b.dataset.mode === m); });
    resetZoom();
    glass.follow(650);
  }
  $$('#brMode button', document).forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.mode); }); });

  // ---------- Estilo do vidro ----------
  var refr = document.getElementById('brRefr'), blur = document.getElementById('brBlur');
  var STYLES = { liquid: [70, 4, 1.6], clear: [12, 14, 1.4], dark: [12, 14, 1.2], color: [36, 8, 1.8] };
  function setStyle(s) {
    ['liquid', 'clear', 'dark', 'color'].forEach(function (k) { screen.classList.toggle('st-' + k, k === s); });
    $$('#brStyle button', document).forEach(function (b) { b.classList.toggle('on', b.dataset.style === s); });
    var v = STYLES[s];
    refr.value = v[0]; blur.value = v[1];
    glass.setParams({ refraction: v[0], blur: v[1], saturate: v[2] });
  }
  $$('#brStyle button', document).forEach(function (b) { b.addEventListener('click', function () { setStyle(b.dataset.style); }); });
  var rafP = 0;
  function sliders() {
    if (rafP) return;
    rafP = requestAnimationFrame(function () { rafP = 0; glass.setParams({ refraction: +refr.value, blur: +blur.value }); });
  }
  refr.addEventListener('input', sliders);
  blur.addEventListener('input', sliders);

  // ---------- Lupa da doca ----------
  var apps = document.getElementById('brApps');
  var icons = $$('.it.app', apps);
  function resetZoom() { icons.forEach(function (i) { i.style.transform = ''; }); }
  apps.addEventListener('mousemove', function (e) {
    if (!screen.classList.contains('m-dock')) return;
    var k = window.fitScale(screen);
    icons.forEach(function (i) {
      var r = i.getBoundingClientRect();
      var d = Math.abs(e.clientX - (r.left + r.width / 2)) / k;
      var s = 1 + 0.55 * Math.max(0, 1 - d / 120);
      i.style.transform = 'translateY(' + (-(s - 1) * 14).toFixed(1) + 'px) scale(' + s.toFixed(3) + ')';
    });
  });
  apps.addEventListener('mouseleave', resetZoom);

  // ---------- Painéis ----------
  var pops = $$('.br-pop');
  function closePops(except) { pops.forEach(function (p) { if (p !== except) p.classList.remove('on'); }); }
  $$('[data-pop]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var p = document.getElementById(b.dataset.pop);
      closePops(p);
      p.classList.toggle('on');
      glass.refresh();
    });
  });
  screen.addEventListener('click', function (e) { if (!e.target.closest('.br-pop')) closePops(); });

  // Calendário do mês atual.
  (function calendar() {
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth();
    document.getElementById('calMonth').textContent = now.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    document.getElementById('calToday').textContent = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric' });
    var html = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(function (d) { return '<span class="wd">' + d + '</span>'; }).join('');
    var first = new Date(y, m, 1).getDay();
    var days = new Date(y, m + 1, 0).getDate();
    var prev = new Date(y, m, 0).getDate();
    for (var i = first - 1; i >= 0; i--) html += '<span class="out">' + (prev - i) + '</span>';
    for (var d = 1; d <= days; d++) html += '<span' + (d === now.getDate() ? ' class="today"' : '') + '>' + d + '</span>';
    var cells = first + days;
    for (var n = 1; cells % 7; n++, cells++) html += '<span class="out">' + n + '</span>';
    document.getElementById('calGrid').innerHTML = html;
  })();

  // Processador mudando um pouco.
  var cpu = 18, cpuEl = document.getElementById('brCpu'), visible = false;
  setInterval(function () {
    if (!visible || document.hidden) return;
    cpu = Math.max(4, Math.min(42, cpu + Math.round((Math.random() - 0.5) * 8)));
    cpuEl.textContent = cpu + '%';
  }, 2000);
  window.whenVisible(screen, function (v) { visible = v; if (v) glass.refresh(); });

  setStyle('liquid');
  setMode('dock');
  // A fonte muda a largura dos textos: refaz o vidro quando ela terminar de carregar.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { glass.refresh(); });
})();
