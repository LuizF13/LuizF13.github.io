// Demonstração do Leve (launcher e loja): uma janela de exemplo que se usa sozinha, com um cursor de mentira.
// Passando o mouse por cima, o cursor some e dá para clicar de verdade.
(function () {
  'use strict';
  var lv = document.getElementById('lv');
  if (!lv) return;
  var $ = function (s) { return lv.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(lv.querySelectorAll(s)); };
  var cursor = $('#lvCursor');
  var reduce = window.SITE && window.SITE.reduce;
  var T = function (x) { return window.t ? window.t(x) : x; };

  // ---------- Páginas ----------
  function go(page) {
    $$('.lv-nav').forEach(function (b) { b.classList.toggle('on', b.dataset.page === page); });
    $$('.lv-page').forEach(function (p) { p.classList.toggle('on', p.dataset.page === page); });
  }
  $$('.lv-nav').forEach(function (b) { b.addEventListener('click', function () { go(b.dataset.page); if (b.dataset.page === 'loja') closeDetail(); }); });
  // Saudação conforme a hora.
  var h = new Date().getHours();
  var greet = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  $('.lv-page[data-page="inicio"] h3').textContent = greet;

  // ---------- Loja ----------
  var APPS = {
    ilha: { name: 'Ilha', dev: 'LuizF13', cat: 'Ilha dinâmica', icon: 'assets/img/ilha.png', size: '116 MB', official: true, open: true, desc: 'Música com capa e controles, apps fazendo som, timer, cronômetro, notas, prateleira de arquivos e envio pelo Wi‑Fi para o celular.' },
    lively: { name: 'Lively Wallpaper', dev: 'rocksdanister', cat: 'Papéis de parede', icon: 'assets/img/apps/lively.png', size: '', open: true, desc: 'Papéis de parede animados: vídeos, GIFs e páginas da web na área de trabalho.' },
    powertoys: { name: 'PowerToys', dev: 'Microsoft', cat: 'Produtividade', icon: 'assets/img/apps/powertoys.png', size: '', open: true, desc: 'Ferramentas extras da Microsoft: organizar janelas, renomear em massa, conta-gotas e mais.' },
    flow: { name: 'Flow Launcher', dev: 'Flow Launcher', cat: 'Produtividade', icon: 'assets/img/apps/flowlauncher.png', size: '', open: true, desc: 'Busca rápida para abrir apps, arquivos e sites pelo teclado.' }
  };
  var store = $('.lv-page[data-page="loja"]');
  var installBtn = $('#lvInstall');
  var steps = $('#lvSteps');
  var installing = 0, current = 'ilha', ilhaInstalled = false;
  function openApp(id) {
    var a = APPS[id];
    current = id;
    var head = $('.lv-dhead');
    var icon;
    if (a.icon) { icon = document.createElement('img'); icon.src = a.icon; icon.alt = ''; }
    else { icon = document.createElement('span'); icon.className = 'lv-ico'; icon.innerHTML = '<i data-icon="' + a.iconName + '"></i>'; window.fillIcons(icon); }
    head.replaceChild(icon, head.firstElementChild);
    $('#lvDName').textContent = a.name;
    $('#lvDDev').textContent = a.dev;
    $('#lvDCat').textContent = T(a.cat);
    $('.lv-seals .seal:not(.open)').style.display = a.official ? '' : 'none';
    $('#lvDDesc').textContent = T(a.desc);
    resetInstall(a);
    if (id === 'ilha' && ilhaInstalled) setOpen();
    store.classList.add('detail');
  }
  function closeDetail() { store.classList.remove('detail'); resetInstall(); }
  function resetInstall(a) {
    clearTimeout(installing); installing = 0;
    a = a || APPS[current];
    installBtn.className = 'lv-btn primary big';
    installBtn.disabled = false;
    installBtn.innerHTML = '<i data-icon="download"></i>' + T('Instalar') + (a.size ? ' · ' + a.size : '');
    window.fillIcons(installBtn);
    steps.classList.remove('on');
    $$('.lv-step').forEach(function (s) { s.className = 'lv-step'; });
    $('#lvMeter').style.width = '0%';
  }
  function setOpen() {
    installBtn.disabled = false;
    installBtn.className = 'lv-btn big ok';
    installBtn.innerHTML = '<i data-icon="check"></i>' + T('Abrir');
    window.fillIcons(installBtn);
  }
  $$('.lv-appcard').forEach(function (c) { c.addEventListener('click', function () { openApp(c.dataset.app); }); });
  $('#lvHeroBtn').addEventListener('click', function () { go('loja'); openApp('ilha'); });
  $('#lvBack').addEventListener('click', closeDetail);
  installBtn.addEventListener('click', function () {
    if (installBtn.disabled) return;
    if (installBtn.classList.contains('ok')) { go('biblioteca'); return; }
    installBtn.disabled = true;
    installBtn.textContent = T('Instalando…');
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
          setOpen();
          if (current === 'ilha') { ilhaInstalled = true; $('#lvLibIlha').classList.remove('hidden'); }
        }, 800);
      }, 800);
    })();
  });
  $('#lvOpenIlha').addEventListener('click', function () {
    var b = $('#lvOpenIlha');
    b.innerHTML = T('Abrindo…');
    setTimeout(function () { b.innerHTML = '<i data-icon="play"></i>' + T('Abrir'); window.fillIcons(b); }, 1400);
  });
  // Busca: deixa claro o que combina com o texto.
  function setQuery(q) {
    $('#lvQuery').textContent = q;
    var s = q.toLowerCase();
    $$('.lv-appcard').forEach(function (c) { c.classList.toggle('dim', !!s && c.textContent.toLowerCase().indexOf(s) < 0); });
  }

  // ---------- Cursor automático ----------
  var token = 0;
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
      el.classList.add('press');
      setTimeout(function () { el.classList.remove('press'); }, 160);
      el.click();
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
    ilhaInstalled = false;
    $('#lvLibIlha').classList.add('hidden');
    setQuery('');
    closeDetail();
    go('inicio');
  }
  function run() {
    var tok = ++token;
    cursor.classList.remove('off');
    resetAll();
    var nav = function (p) { return $('.lv-nav[data-page="' + p + '"]'); };
    sleep(1200, tok)
      .then(function () { return click(nav('loja'), tok); })
      .then(function () { return sleep(500, tok); })
      .then(function () { return moveTo($('.lv-search'), tok); })
      .then(function () { return typeText('wall', tok); })
      .then(function () { return sleep(900, tok); })
      .then(function () { setQuery(''); return click(nav('inicio'), tok); })
      .then(function () { return sleep(900, tok); })
      .then(function () { return click($('#lvHeroBtn'), tok); })
      .then(function () { return sleep(900, tok); })
      .then(function () { return click(installBtn, tok); })
      .then(function () { return sleep(4300, tok); })
      .then(function () { return click(nav('biblioteca'), tok); })
      .then(function () { return sleep(1100, tok); })
      .then(function () { return click($('#lvOpenIlha'), tok); })
      .then(function () { return sleep(2200, tok); })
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
  lv.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'touch') return;
    userHere = true; stop(); clearTimeout(resumeT);
    resumeT = setTimeout(function () { userHere = false; maybeRun(); }, 9000);
  });
})();

// Datas especiais: como o Leve de verdade, a janela de exemplo ganha luzinhas (e gorro no Natal),
// e a seção mostra um destaque. Só de 1/12 a 2/1.
(function () {
  'use strict';
  var lv = document.getElementById('lv');
  var chip = document.getElementById('leveSeason');
  if (!lv || !chip) return;
  var T = function (x) { return window.t ? window.t(x) : x; };
  var d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  var s = m === 12 && day <= 26 ? 'christmas' : ((m === 12 && day >= 27) || (m === 1 && day <= 2)) ? 'newyear' : '';
  if (!s) return;
  var nextYear = m === 12 ? d.getFullYear() + 1 : d.getFullYear();
  lv.classList.add('season-' + s);
  // Gorro de Papai Noel no logo (o mesmo desenho do Leve 1.4.9).
  if (s === 'christmas') lv.querySelector('.lv-brand').insertAdjacentHTML('afterbegin', '<svg class="lv-hat" viewBox="0 0 48 40" aria-hidden="true"><defs><linearGradient id="lvHatRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f87171"/><stop offset=".55" stop-color="#dc2626"/><stop offset="1" stop-color="#991b1b"/></linearGradient><radialGradient id="lvHatFur" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d5dde7"/></radialGradient></defs><path d="M6 30 C7 17 16 7 28 6 C35 5.5 41 9 43 15 C43.8 17.5 42 19 40 17.6 C37.5 15.6 34.5 15 32 16.5 C27 19.5 24.5 25 24 30 Z" fill="url(#lvHatRed)"/><path d="M24 30 C24.5 25 27 19.5 32 16.5 C34.5 15 37.5 15.6 40 17.6 C36 17 31 19 28.5 23.5 C27 26 26.3 28 26 30 Z" fill="#7f1d1d" opacity=".45"/><path d="M11 24 C13 16 19 11 26 9.5" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" fill="none" stroke-linecap="round"/><g fill="url(#lvHatFur)"><circle cx="7" cy="31" r="5"/><circle cx="13" cy="32" r="5.2"/><circle cx="19.5" cy="31.6" r="5"/><circle cx="25.5" cy="31" r="4.6"/><rect x="5" y="28" width="23" height="8" rx="4"/><circle cx="41.5" cy="19" r="4.6"/><circle cx="44" cy="17" r="2.6"/><circle cx="39.5" cy="21.5" r="2.4"/></g></svg>');
  var lights = document.createElement('div');
  lights.className = 'lv-lights';
  lights.setAttribute('aria-hidden', 'true');
  for (var i = 0; i < 26; i++) lights.appendChild(document.createElement('i'));
  lv.querySelector('.lv-main').appendChild(lights);
  chip.classList.remove('hidden');
  chip.classList.add(s);
  function paint() {
    document.getElementById('leveSeasonTxt').textContent = s === 'christmas'
      ? T('Leve no clima de Natal 🎄: luzinhas, neve e gorro de Papai Noel no logo.')
      : T('Leve no clima de Ano Novo 🎆: dourado, confete e contagem para {x}.').replace('{x}', nextYear);
  }
  paint();
  document.addEventListener('langchange', paint);
})();
