// Conversa do site com as Ilhas de verdade (iframes de demo-ilha/): botões de fora, cores, avisos.
(function () {
  'use strict';
  var main = document.getElementById('ilFrame');
  var hero = document.getElementById('heroIsland');
  var reduce = window.SITE && window.SITE.reduce;
  var T = function (x) { return window.t ? window.t(x) : x; };
  function post(frame, msg) {
    if (!frame || !frame.contentWindow) return;
    msg.to = 'ilha-demo';
    frame.contentWindow.postMessage(msg, '*');
  }
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // Só gasta (barrinhas de som) quando a ilha está na tela.
  var vis = new Map();
  [main, hero].forEach(function (f) {
    if (!f) return;
    vis.set(f, false);
    window.whenVisible(f, function (v) { vis.set(f, v); post(f, { type: 'visible', on: v }); });
    f.addEventListener('load', function () { post(f, { type: 'visible', on: vis.get(f) }); });
  });

  // ---------- Avisos curtinhos ("no PC, isso abre o arquivo") ----------
  var toast = $('#ilToast'), toastT = 0;
  function note(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toast.classList.remove('on'); }, 3200);
  }

  // ---------- Botões de fora ----------
  var lastPick = 'music';
  function markTab(key) { $$('#ilTabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.open === key); }); }
  $$('#ilTabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.open;
      lastPick = k;
      markTab(k);
      if (k === 'music' || k === 'apps') {
        post(main, { type: 'open', tab: 'media' });
        setTimeout(function () { post(main, { type: k }); }, 60);
      } else post(main, { type: 'open', tab: k });
    });
  });
  var curCfg = {};
  $$('#ilThemes button').forEach(function (b) {
    b.addEventListener('click', function () { post(main, { type: 'config', patch: { theme: b.dataset.theme } }); });
  });
  $('#ilArt').addEventListener('change', function (e) { post(main, { type: 'config', patch: { artColors: e.target.checked } }); });
  $('#ilGlow').addEventListener('change', function (e) { post(main, { type: 'config', patch: { fx: e.target.checked ? 'both' : 'inside' } }); });
  $('#ilDock').addEventListener('click', function () { post(main, { type: 'config', patch: { dock: curCfg.dock === 'top' ? 'float' : 'top' } }); });
  $('#ilDemo').addEventListener('click', function () { post(main, { type: 'demo' }); });
  // Assistente de voz: no site ele "ouve" uma frase pronta (sem microfone) e responde só escrito (sem som).
  $('#ilVoice').addEventListener('click', function () { post(main, { type: 'assistant' }); });

  // ---------- Bichinho da ilha ----------
  // No PC ele sai quando você fica um tempo sem mexer. Aqui: botão para chamar, ou 15 s parado olhando a ilha.
  var petOut = false, idleT = 0, overFrame = false;
  function pet(out, demo) {
    if (out === petOut && !demo) return;
    petOut = out;
    post(main, { type: 'pet', out: out, demo: !!demo });
  }
  var demoUntil = 0;
  $('#ilPet').addEventListener('click', function () {
    petOut = true;
    demoUntil = Date.now() + 16000; // chamado pelo botão: passeia uns segundos e volta sozinho
    post(main, { type: 'pet', out: true, demo: true });
    setTimeout(function () { if (Date.now() >= demoUntil) petOut = false; }, 16100);
  });
  function activity() {
    clearTimeout(idleT);
    if (Date.now() < demoUntil) return;
    if (petOut) pet(false); // você voltou: ele corre para a ilha
    if (!vis.get(main) || reduce) return;
    idleT = setTimeout(function () { if (vis.get(main) && !overFrame && !document.hidden) pet(true); }, 15000);
  }
  ['mousemove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, activity, { passive: true }); });
  if (main) {
    main.addEventListener('mouseenter', function () { overFrame = true; clearTimeout(idleT); });
    main.addEventListener('mouseleave', function () { overFrame = false; activity(); });
    window.whenVisible(main, function (v) { if (v) activity(); else { clearTimeout(idleT); if (petOut) pet(false); } });
  }

  document.addEventListener('langchange', function () { if (curCfg && curCfg.dock) paintCfg(curCfg); });
  function paintCfg(c) {
    curCfg = c;
    $$('#ilThemes button').forEach(function (b) { b.classList.toggle('on', b.dataset.theme === (c.theme || 'blue')); });
    $('#ilArt').checked = c.artColors !== false;
    $('#ilGlow').checked = c.fx === 'both';
    $('#ilDock span').textContent = T(c.dock === 'top' ? 'Soltar do topo' : 'Grudar no topo');
  }

  window.addEventListener('message', function (e) {
    var m = e.data || {};
    if (m.from !== 'ilha-demo') return;
    // Qualquer ilha (a do topo também) que acabou de carregar fica sabendo o idioma do site.
    if (m.type === 'ready' && e.source) e.source.postMessage({ to: 'ilha-demo', type: 'lang', lang: window.siteLang ? window.siteLang() : 'pt' }, '*');
    var fromMain = main && e.source === main.contentWindow;
    if (!fromMain) return; // a do topo só enfeita
    if (m.type === 'config') paintCfg(m.cfg);
    if (m.type === 'note') note(T(m.text).replace('{x}', m.x || ''));
    if (m.type === 'settings') note(T('No PC, isso abre as configurações da Ilha: tamanho, posição, cores e mais.'));
    if (m.type === 'state') {
      if (m.mode === 'expanded') markTab(m.tab === 'media' ? (lastPick === 'apps' ? 'apps' : 'music') : m.tab);
    }
    if (m.type === 'ready') post(main, { type: 'visible', on: vis.get(main) });
  });

  // No celular não existe "tirar o mouse": um toque fora da ilha fecha o cartão.
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'touch') return;
    if (e.target === main) return;
    post(main, { type: 'collapse' });
  });

  // ---------- Mostra que está viva ----------
  // Na seção da Ilha: abre a música uma vez quando aparece na tela.
  var shown = false;
  if (main) window.whenVisible(main, function (v) {
    if (!v || shown || reduce) return;
    shown = true;
    setTimeout(function () { post(main, { type: 'open', tab: 'media', hold: 4200 }); }, 1800);
  });
  // No topo: abre e fecha de tempos em tempos.
  if (hero && !reduce) {
    var heroHover = false;
    hero.addEventListener('mouseenter', function () { heroHover = true; });
    hero.addEventListener('mouseleave', function () { heroHover = false; });
    setInterval(function () {
      if (!vis.get(hero) || heroHover || document.hidden) return;
      post(hero, { type: 'open', tab: 'media', hold: 3600 });
    }, 8000);
  }
})();

// Botões "Ver o Pipo funcionando": leva até a ilha e chama o assistente (sem microfone e sem som).
(function () {
  'use strict';
  var main = document.getElementById('ilFrame');
  Array.prototype.forEach.call(document.querySelectorAll('[data-pipo-demo]'), function (b) {
    b.addEventListener('click', function () {
      var demo = document.querySelector('#ilha .app-demo');
      if (demo) demo.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () { if (main && main.contentWindow) main.contentWindow.postMessage({ to: 'ilha-demo', type: 'assistant' }, '*'); }, 900);
    });
  });
})();

// Datas especiais: no Natal e no Ano Novo a Ilha muda de cara sozinha. Aqui aparece um destaque
// (só nessas datas) e um botão para ver o outro tema por uns segundos.
(function () {
  'use strict';
  var chip = document.getElementById('seasonChip');
  var main = document.getElementById('ilFrame');
  if (!chip || !main) return;
  var T = function (x) { return window.t ? window.t(x) : x; };
  function seasonFor(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    if (m === 12 && day <= 26) return 'christmas';
    if ((m === 12 && day >= 27) || (m === 1 && day <= 2)) return 'newyear';
    return '';
  }
  var now = seasonFor(new Date());
  if (!now) return;
  var other = now === 'christmas' ? 'newyear' : 'christmas';
  function paint() {
    document.getElementById('seasonTxt').textContent = T(now === 'christmas' ? 'Ilha no clima de Natal 🎄' : 'Ilha no clima de Ano Novo 🎆');
    document.getElementById('seasonOther').textContent = T(other === 'newyear' ? 'Ver Ano Novo' : 'Ver Natal');
  }
  chip.classList.remove('hidden');
  chip.classList.add(now);
  paint();
  document.addEventListener('langchange', paint);
  document.getElementById('seasonOther').addEventListener('click', function () {
    var demo = document.querySelector('#ilha .app-demo');
    if (demo) demo.scrollIntoView({ behavior: 'smooth', block: 'center' });
    main.contentWindow.postMessage({ to: 'ilha-demo', type: 'season', season: other }, '*');
  });
})();
