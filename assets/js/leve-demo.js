// Demonstração do Leve: uma janela de exemplo que se usa sozinha (com um cursor de mentira).
// Passando o mouse por cima, o cursor some e dá para clicar de verdade.
(function () {
  'use strict';
  var lv = document.getElementById('lv');
  if (!lv) return;
  var $ = function (s) { return lv.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(lv.querySelectorAll(s)); };
  var cursor = $('#lvCursor');
  var reduce = window.SITE && window.SITE.reduce;

  // ---------- Páginas ----------
  function go(page) {
    $$('.lv-nav').forEach(function (b) { b.classList.toggle('on', b.dataset.page === page); });
    $$('.lv-page').forEach(function (p) { p.classList.toggle('on', p.dataset.page === page); });
  }
  $$('.lv-nav').forEach(function (b) { b.addEventListener('click', function () { go(b.dataset.page); }); });

  // ---------- Visão geral: processador e memória ----------
  var TOTAL = 16, BASE_USED = 11.4;
  var used = BASE_USED, cpu = 23;
  var C = 113.1;
  function fmt(n) { return n.toFixed(1).replace('.', ','); }
  function drawStats() {
    var ramPct = Math.round(used / TOTAL * 100);
    $('#lvCpu').textContent = Math.round(cpu);
    $('#lvRam').textContent = ramPct;
    $('#lvRamGb').textContent = fmt(used) + ' de ' + TOTAL + ' GB';
    $('#lvCpuRing').style.strokeDashoffset = C * (1 - cpu / 100);
    $('#lvRamRing').style.strokeDashoffset = C * (1 - ramPct / 100);
  }
  // Número que anda até o valor novo.
  function tweenUsed(to) {
    var from = used, t0 = performance.now();
    (function step(t) {
      var k = Math.min(1, (t - t0) / 700);
      used = from + (to - from) * (1 - Math.pow(1 - k, 3));
      drawStats();
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  $$('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () {
      var row = b.closest('.lv-row');
      if (row.classList.contains('gone')) return;
      row.classList.add('gone');
      tweenUsed(Math.max(4, used - parseFloat(row.dataset.ram)));
      cpu = Math.max(6, cpu - 6); drawStats();
    });
  });
  setTimeout(drawStats, 300);
  setInterval(function () {
    if (document.hidden) return;
    cpu = Math.max(5, Math.min(48, cpu + (Math.random() - 0.5) * 9));
    drawStats();
  }, 1600);

  // ---------- Loja ----------
  var APPS = {
    ilha: { name: 'Ilha', cat: 'Ilha dinâmica', icon: 'assets/img/ilha.png', size: '116 MB', official: true, desc: 'Música com capa e controles, timer, cronômetro, notas, prateleira de arquivos e envio pelo Wi‑Fi para o celular.' },
    barra: { name: 'Barra', cat: 'Barra de tarefas', icon: 'assets/img/barra.png', size: '116 MB', official: true, desc: 'Barra de tarefas de vidro líquido: barra inteira ou doca, widgets e tudo no lugar que você quiser.' },
    lively: { name: 'Lively Wallpaper', cat: 'Papéis de parede', iconName: 'wallpaper', size: '', desc: 'Papéis de parede animados: vídeos, GIFs e páginas da web na área de trabalho.' },
    powertoys: { name: 'PowerToys', cat: 'Produtividade', iconName: 'tuning', size: '', desc: 'Ferramentas extras da Microsoft: organizar janelas, renomear em massa, conta-gotas e mais.' }
  };
  var store = $('.lv-page[data-page="loja"]');
  var installBtn = $('#lvInstall');
  var steps = $('#lvSteps');
  var installing = 0;
  function openApp(id) {
    var a = APPS[id];
    var head = $('.lv-dhead');
    var old = head.firstElementChild;
    var icon;
    if (a.icon) { icon = document.createElement('img'); icon.src = a.icon; icon.alt = ''; }
    else { icon = document.createElement('span'); icon.className = 'lv-ico'; icon.innerHTML = '<i data-icon="' + a.iconName + '"></i>'; window.fillIcons(icon); }
    head.replaceChild(icon, old);
    $('#lvDName').textContent = a.name;
    $('#lvDCat').textContent = a.cat;
    $('.lv-seals .seal:not(.open)').style.display = a.official ? '' : 'none';
    $('#lvDDesc').textContent = a.desc;
    resetInstall(a);
    store.classList.add('detail');
  }
  function resetInstall(a) {
    clearTimeout(installing); installing = 0;
    a = a || APPS.ilha;
    installBtn.className = 'lv-btn primary big';
    installBtn.disabled = false;
    installBtn.innerHTML = '<i data-icon="download"></i>Instalar' + (a.size ? ' · ' + a.size : '');
    window.fillIcons(installBtn);
    steps.classList.remove('on');
    $$('.lv-step').forEach(function (s) { s.className = 'lv-step'; });
    $('#lvMeter').style.width = '0%';
  }
  $$('.lv-appcard').forEach(function (c) { c.addEventListener('click', function () { openApp(c.dataset.app); }); });
  $('#lvBack').addEventListener('click', function () { store.classList.remove('detail'); resetInstall(); });
  installBtn.addEventListener('click', function () {
    if (installBtn.disabled || installBtn.classList.contains('ok')) return;
    installBtn.disabled = true;
    installBtn.textContent = 'Instalando…';
    steps.classList.add('on');
    var st = $$('.lv-step');
    st[0].className = 'lv-step run';
    var meter = $('#lvMeter'), p = 0;
    (function grow() {
      p = Math.min(100, p + 4 + Math.random() * 7);
      meter.style.width = p + '%';
      if (p < 100) { installing = setTimeout(grow, 90); return; }
      st[0].className = 'lv-step done'; st[1].className = 'lv-step run';
      installing = setTimeout(function () {
        st[1].className = 'lv-step done'; st[2].className = 'lv-step run';
        installing = setTimeout(function () {
          st[2].className = 'lv-step done';
          installBtn.disabled = false;
          installBtn.className = 'lv-btn big ok';
          installBtn.innerHTML = '<i data-icon="check"></i>Abrir';
          window.fillIcons(installBtn);
        }, 800);
      }, 800);
    })();
  });
  // Busca: deixa claro o que combina com o texto.
  function setQuery(q) {
    $('#lvQuery').textContent = q;
    var s = q.toLowerCase();
    $$('.lv-appcard').forEach(function (c) {
      c.classList.toggle('dim', !!s && c.textContent.toLowerCase().indexOf(s) < 0);
    });
  }

  // ---------- Cursor automático ----------
  var token = 0;          // muda quando a demonstração precisa parar
  var visible = false, userHere = false, resumeT = 0;
  function sleep(ms, tok) { return new Promise(function (res, rej) { setTimeout(function () { tok === token ? res() : rej('stop'); }, ms); }); }
  function posOf(el) {
    var k = window.fitScale(lv);
    var r = el.getBoundingClientRect(), b = lv.getBoundingClientRect();
    return { x: (r.left - b.left) / k + Math.min(r.width / k * 0.5, 40), y: (r.top - b.top) / k + r.height / k * 0.55 };
  }
  function moveTo(el, tok) {
    var p = posOf(el);
    cursor.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)';
    return sleep(800, tok);
  }
  function click(el, tok) {
    return moveTo(el, tok).then(function () {
      cursor.classList.remove('click'); void cursor.offsetWidth; cursor.classList.add('click');
      var target = el.closest('.sw') || el;
      target.classList.add('press');
      setTimeout(function () { target.classList.remove('press'); }, 160);
      if (el.matches('.sw')) el.querySelector('input').click(); else el.click();
      return sleep(250, tok);
    });
  }
  function typeText(txt, tok) {
    var i = 0;
    return new Promise(function (res, rej) {
      (function next() {
        if (tok !== token) { rej('stop'); return; }
        setQuery(txt.slice(0, ++i));
        if (i < txt.length) setTimeout(next, 140); else res();
      })();
    });
  }
  function resetAll() {
    $$('.lv-row.gone').forEach(function (r) { r.classList.remove('gone'); });
    used = BASE_USED; drawStats();
    var sw = $('#lvSwDemo input'); sw.checked = true;
    setQuery('');
    store.classList.remove('detail');
    resetInstall();
    go('geral');
  }
  function run() {
    var tok = ++token;
    cursor.classList.remove('off');
    resetAll();
    var nav = function (p) { return $('.lv-nav[data-page="' + p + '"]'); };
    sleep(900, tok)
      .then(function () { return click($('.lv-row[data-ram="2.1"] [data-close]'), tok); })
      .then(function () { return sleep(900, tok); })
      .then(function () { return click($('.lv-row[data-ram="1.3"] [data-close]'), tok); })
      .then(function () { return sleep(1300, tok); })
      .then(function () { return click(nav('inicio'), tok); })
      .then(function () { return sleep(700, tok); })
      .then(function () { return click($('#lvSwDemo'), tok); })
      .then(function () { return sleep(1100, tok); })
      .then(function () { return click(nav('loja'), tok); })
      .then(function () { return sleep(600, tok); })
      .then(function () { return moveTo($('.lv-search'), tok); })
      .then(function () { return typeText('ilha', tok); })
      .then(function () { return sleep(700, tok); })
      .then(function () { return click($('.lv-appcard[data-app="ilha"]'), tok); })
      .then(function () { return sleep(800, tok); })
      .then(function () { return click(installBtn, tok); })
      .then(function () { return sleep(4300, tok); })
      .then(function () { return click($('#lvBack'), tok); })
      .then(function () { setQuery(''); return sleep(900, tok); })
      .then(function () { return click(nav('geral'), tok); })
      .then(function () { return sleep(1800, tok); })
      .then(function () { if (tok === token) run(); })
      .catch(function () { /* parou */ });
  }
  function stop() { token++; cursor.classList.add('off'); }
  function maybeRun() { if (!reduce && visible && !userHere) run(); else stop(); }

  window.whenVisible(lv, function (v) { var was = visible; visible = v; if (v !== was) maybeRun(); });
  lv.addEventListener('pointerenter', function (e) {
    if (e.pointerType === 'touch') return;
    clearTimeout(resumeT); userHere = true; stop();
  });
  lv.addEventListener('pointerleave', function (e) {
    if (e.pointerType === 'touch') return;
    clearTimeout(resumeT);
    resumeT = setTimeout(function () { userHere = false; maybeRun(); }, 2500);
  });
  // No celular: um toque pausa a demonstração por alguns segundos.
  lv.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'touch') return;
    userHere = true; stop(); clearTimeout(resumeT);
    resumeT = setTimeout(function () { userHere = false; maybeRun(); }, 9000);
  });
})();
