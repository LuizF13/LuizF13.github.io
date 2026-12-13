// Demonstração da Ilha: a pílula preta cresce para cada função, tem contorno colorido que segue o formato
// e uma ponte de água que a puxa e gruda no topo (a conta da ponte é a mesma do app).
(function () {
  'use strict';
  var screen = document.getElementById('ilScreen');
  if (!screen) return;
  var wrap = document.getElementById('ilWrap');
  var island = document.getElementById('island');
  var neck = document.getElementById('ilNeck');
  var q = function (s) { return island.querySelector(s); };
  var qa = function (s) { return Array.prototype.slice.call(island.querySelectorAll(s)); };
  var reduce = window.SITE && window.SITE.reduce;

  // Tamanho da ilha em cada modo (largura, altura, cantos).
  var SIZES = {
    compact: [200, 38, 19], timerc: [200, 38, 19],
    music: [390, 172, 36], sound: [350, 96, 32], timer: [350, 104, 34], stop: [350, 120, 34],
    notes: [370, 160, 34], shelf: [390, 150, 34], wifi: [390, 168, 36]
  };
  var mode = 'compact', lastBig = 'music';
  function setMode(m) {
    mode = m;
    var s = SIZES[m];
    wrap.style.setProperty('--w', s[0] + 'px');
    wrap.style.setProperty('--h', s[1] + 'px');
    wrap.style.setProperty('--r', s[2] + 'px');
    island.dataset.mode = m;
    if (m !== 'compact' && m !== 'timerc') lastBig = m;
    Array.prototype.forEach.call(document.querySelectorAll('#ilModes button'), function (b) {
      b.classList.toggle('on', b.dataset.mode === m || (m === 'timerc' && b.dataset.mode === 'timer') || (m === 'compact' && b.dataset.mode === 'music'));
    });
    if (m === 'notes') typeNotes();
    if (m === 'stop') laps.length = 0, drawLaps();
    wakeLiquid(900);
  }

  // ---------- Música ----------
  var SONGS = [
    { t: 'Maré Alta', a: 'Lua Serena', c: 'c1', len: 204, colors: ['#fdba74', '#db2777'] },
    { t: 'Neon na Chuva', a: 'Os Satélites', c: 'c2', len: 171, colors: ['#67e8f9', '#6366f1'] },
    { t: 'Café às Sete', a: 'Bia Moreno', c: 'c3', len: 189, colors: ['#d9f99d', '#0d9488'] }
  ];
  var song = 0, pos = 72, playing = true;
  function mmss(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
  function drawSong() {
    var S = SONGS[song];
    qa('[data-cover]').forEach(function (c) { c.className = c.className.replace(/\bc\d\b/g, '').trim() + ' ' + S.c; });
    q('[data-song]').textContent = S.t;
    q('[data-artist]').textContent = S.a;
    q('[data-len]').textContent = mmss(S.len);
    drawPos();
    if (theme === 'capa') applyTheme();
  }
  function drawPos() {
    var S = SONGS[song];
    q('[data-pos]').textContent = mmss(pos);
    q('[data-bar]').style.width = (pos / S.len * 100) + '%';
  }
  function setPlaying(p) {
    playing = p;
    island.classList.toggle('paused', !p);
    var btn = q('[data-act="play"]');
    btn.innerHTML = '<i data-icon="' + (p ? 'pause' : 'play') + '"></i>';
    window.fillIcons(btn);
  }
  function skip(d) { song = (song + d + SONGS.length) % SONGS.length; pos = 0; drawSong(); island.classList.remove('bump'); void island.offsetWidth; }
  island.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    e.stopPropagation();
    pauseAuto();
    var a = b.dataset.act;
    if (a === 'play') setPlaying(!playing);
    else if (a === 'next') skip(1);
    else if (a === 'prev') skip(-1);
    else if (a === 'back') { pos = Math.max(0, pos - 10); drawPos(); }
    else if (a === 'fwd') { pos = Math.min(SONGS[song].len - 1, pos + 10); drawPos(); }
  });

  // ---------- Timer e cronômetro ----------
  var TOTAL = 300, remain = 299, stopStart = performance.now(), laps = [];
  function drawTimer() {
    var txt = mmss(remain).padStart(5, '0');
    qa('[data-timer]').forEach(function (el) { el.textContent = txt; });
    q('[data-tring]').style.strokeDashoffset = 163.4 * (1 - remain / TOTAL);
  }
  function drawStop() {
    var ms = performance.now() - stopStart;
    var s = ms / 1000;
    var m = Math.floor(s / 60);
    var t = (m < 10 ? '0' : '') + m + ':' + ((s % 60) < 10 ? '0' : '') + Math.floor(s % 60) + ',' + Math.floor(ms % 1000 / 100);
    q('[data-stop]').textContent = t;
    return t;
  }
  function drawLaps() { q('[data-laps]').innerHTML = laps.map(function (l, i) { return '<span>Volta ' + (i + 1) + ' · ' + l + '</span>'; }).join(''); }

  // ---------- Notas ----------
  var NOTE = 'Comprar pão e café\nLigar para a Ana às 15h\nTerminar o site da família Leve ✓';
  var noteT = 0;
  function typeNotes() {
    clearTimeout(noteT);
    var el = q('[data-notes]'), i = 0;
    el.textContent = '';
    (function next() { el.textContent = NOTE.slice(0, i++); if (i <= NOTE.length) noteT = setTimeout(next, NOTE[i - 2] === '\n' ? 240 : 38); })();
  }

  // ---------- QR (desenho de exemplo, não leva a lugar nenhum) ----------
  (function drawQR() {
    var c = document.getElementById('ilQr'), x = c.getContext('2d'), N = 25, seed = 7;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    x.fillStyle = '#fff'; x.fillRect(0, 0, N, N); x.fillStyle = '#0a0a0a';
    var finder = function (ox, oy) {
      x.fillRect(ox, oy, 7, 7); x.clearRect(ox + 1, oy + 1, 5, 5); x.fillStyle = '#fff'; x.fillRect(ox + 1, oy + 1, 5, 5); x.fillStyle = '#0a0a0a'; x.fillRect(ox + 2, oy + 2, 3, 3);
    };
    for (var yy = 0; yy < N; yy++) for (var xx = 0; xx < N; xx++) {
      var inF = (xx < 8 && yy < 8) || (xx > N - 9 && yy < 8) || (xx < 8 && yy > N - 9);
      if (!inF && rnd() > 0.52) x.fillRect(xx, yy, 1, 1);
    }
    finder(0, 0); finder(N - 7, 0); finder(0, N - 7);
    x.fillRect(N - 9, N - 9, 5, 5); x.fillStyle = '#fff'; x.fillRect(N - 8, N - 8, 3, 3); x.fillStyle = '#0a0a0a'; x.fillRect(N - 7, N - 7, 1, 1);
  })();

  // ---------- Som de um app ----------
  var meterBars = qa('.ps-meter i');
  function drawMeter() {
    var lvl = 3 + Math.round(Math.random() * 8);
    meterBars.forEach(function (b, i) { b.classList.toggle('on', i < lvl); });
  }

  // ---------- Temas ----------
  var THEMES = {
    turquesa: ['#5eead4', '#0e7490'], roxo: ['#e9d5ff', '#7e22ce'], verde: ['#bbf7d0', '#15803d'],
    laranja: ['#ffbf48', '#be4a1d'], rosa: ['#fbcfe8', '#be185d'], branco: ['#fafafa', '#737373']
  };
  var theme = 'turquesa';
  function applyTheme() {
    island.classList.toggle('rainbow', theme === 'arco');
    var c = theme === 'capa' ? SONGS[song].colors : THEMES[theme] || THEMES.turquesa;
    island.style.setProperty('--accent', c[0]);
    island.style.setProperty('--accent-2', c[1]);
  }
  Array.prototype.forEach.call(document.querySelectorAll('#ilThemes button'), function (b) {
    b.addEventListener('click', function () {
      theme = b.dataset.theme;
      Array.prototype.forEach.call(b.parentNode.children, function (x) { x.classList.toggle('on', x === b); });
      applyTheme();
      pauseAuto(6000);
    });
  });

  // ---------- Botões de modo ----------
  Array.prototype.forEach.call(document.querySelectorAll('#ilModes button'), function (b) {
    b.addEventListener('click', function () { pauseAuto(); setMode(b.dataset.mode); });
  });

  // ---------- Água: ponte entre a ilha e a borda de cima ----------
  var TOP = 8, G0 = 54, CX = 310;
  var y = TOP, vy = 0, target = TOP, xOff = 0;
  var dragging = false, springing = false;
  var liquid = { attach: true, strength: 1, target: 1, until: 0 };
  var raf = 0, visible = false;

  function drawNeck() {
    liquid.strength += (liquid.target - liquid.strength) * (liquid.target > liquid.strength ? 0.3 : 0.16);
    if (Math.abs(liquid.target - liquid.strength) < 0.01) liquid.strength = liquid.target;
    var gap = y;
    var t = Math.max(0, Math.min(1, 1 - gap / G0));
    var k = liquid.strength;
    wrap.classList.toggle('attached', k > 0.05 && gap >= 0.6 && t > 0);
    if (gap < 0.6 || t <= 0 || k <= 0.01) { neck.setAttribute('d', ''); return; }
    var W = wrap.offsetWidth * (parseFloat(wrap.style.getPropertyValue('--sx')) || 1);
    var cx = CX + xOff;
    var waist = Math.max(0, W * 0.6 * Math.pow(t, 2.1) * k);
    if (waist < 0.8) { neck.setAttribute('d', ''); return; }
    var topW = waist + (gap * 1.5 + 12 * t) * k;
    var botW = Math.min(W - 26, waist + (22 * t + 6) * k);
    var h = gap + 3;
    var L = function (v) { return (cx - v / 2).toFixed(2); };
    var R = function (v) { return (cx + v / 2).toFixed(2); };
    neck.setAttribute('d',
      'M' + L(topW) + ',0 C' + L(topW * 0.55 + waist * 0.45) + ',0 ' + L(waist) + ',' + (h * 0.22).toFixed(2) + ' ' + L(waist) + ',' + (h * 0.5).toFixed(2) + ' ' +
      'C' + L(waist) + ',' + (h * 0.78).toFixed(2) + ' ' + L(botW) + ',' + (h * 0.8).toFixed(2) + ' ' + L(botW) + ',' + h.toFixed(2) + ' ' +
      'L' + R(botW) + ',' + h.toFixed(2) + ' C' + R(botW) + ',' + (h * 0.8).toFixed(2) + ' ' + R(waist) + ',' + (h * 0.78).toFixed(2) + ' ' + R(waist) + ',' + (h * 0.5).toFixed(2) + ' ' +
      'C' + R(waist) + ',' + (h * 0.22).toFixed(2) + ' ' + R(topW * 0.55 + waist * 0.45) + ',0 ' + R(topW) + ',0 Z');
  }
  function place() {
    wrap.style.top = y.toFixed(2) + 'px';
    wrap.style.left = (CX + xOff).toFixed(2) + 'px';
  }
  function setStretch(sx, sy) { wrap.style.setProperty('--sx', sx.toFixed(3)); wrap.style.setProperty('--sy', sy.toFixed(3)); }
  function loop() {
    raf = 0;
    if (springing && !dragging) {
      // Mola: puxa até o alvo com um pequeno quique, como uma gota.
      vy += (target - y) * 0.14; vy *= 0.74; y += vy;
      xOff *= 0.82;
      var st = Math.min(0.14, Math.abs(vy) / 40);
      setStretch(1 - st * 0.6, 1 + st);
      if (Math.abs(target - y) < 0.2 && Math.abs(vy) < 0.2) { y = target; vy = 0; xOff = 0; springing = false; setStretch(1, 1); }
      place();
    }
    liquid.attach = y < G0;
    liquid.target = liquid.attach ? 1 : 0;
    drawNeck();
    if (visible && (dragging || springing || performance.now() < liquid.until || Math.abs(liquid.target - liquid.strength) > 0.01)) raf = requestAnimationFrame(loop);
  }
  function wakeLiquid(ms) { liquid.until = performance.now() + (ms || 700); if (!raf) raf = requestAnimationFrame(loop); }
  function springTo(t) { target = t; springing = true; wakeLiquid(1200); }

  // Arrastar a ilha com o mouse ou o dedo.
  var startY = 0, startX = 0, startTop = 0, moved = false, lastY = 0, floatT = 0;
  wrap.addEventListener('pointerdown', function (e) {
    if (e.target.closest('[data-act], .chip-btn')) return;
    dragging = true; moved = false; springing = false;
    startY = e.clientY; startX = e.clientX; startTop = y; lastY = e.clientY;
    clearTimeout(floatT);
    wrap.setPointerCapture(e.pointerId);
    wrap.classList.add('drag');
    pauseAuto();
    wakeLiquid();
  });
  wrap.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var k = window.fitScale(wrap);
    var dy = (e.clientY - startY) / k, dx = (e.clientX - startX) / k;
    if (!moved && Math.hypot(dx, dy) > 4) moved = true;
    if (!moved) return;
    // Perto do topo a água "segura" a ilha: ela anda menos que o dedo.
    var raw = startTop + dy;
    y = raw < G0 ? TOP + (raw - TOP) * 0.6 : raw - (G0 - TOP) * 0.4;
    y = Math.max(0, Math.min(250, y));
    xOff = Math.max(-140, Math.min(140, dx * 0.5));
    var v = (e.clientY - lastY) / k; lastY = e.clientY;
    var st = Math.min(0.12, Math.abs(v) / 60);
    setStretch(1 - st * 0.5, 1 + st);
    place();
    wakeLiquid();
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    wrap.classList.remove('drag');
    if (!moved) {
      // Clique: abre ou fecha.
      setMode(mode === 'compact' || mode === 'timerc' ? lastBig : 'compact');
      return;
    }
    vy = 0;
    if (y < G0 + 24) springTo(TOP);
    else {
      // Fica flutuando um pouco e depois volta a grudar no topo.
      springTo(y); setStretch(1, 1);
      floatT = setTimeout(function () { springTo(TOP); }, 1400);
    }
  }
  wrap.addEventListener('pointerup', endDrag);
  wrap.addEventListener('pointercancel', endDrag);

  // Botão "Ver o efeito de água": desce e volta grudando.
  var waterBusy = false;
  function waterShow() {
    if (waterBusy) return;
    waterBusy = true;
    springing = false;
    var from = y, to = 120, t0 = performance.now();
    (function down(t) {
      var p = Math.min(1, (t - t0) / 900);
      var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      y = from + (to - from) * e;
      setStretch(1 - 0.05 * Math.sin(p * Math.PI), 1 + 0.08 * Math.sin(p * Math.PI));
      place(); wakeLiquid();
      if (p < 1) requestAnimationFrame(down);
      else setTimeout(function () { springTo(TOP); setTimeout(function () { waterBusy = false; }, 1200); }, 500);
    })(t0);
  }
  document.getElementById('ilWater').addEventListener('click', function () { pauseAuto(); waterShow(); });

  // ---------- Relógio da demonstração ----------
  var tickI = 0, fastI = 0;
  function startTicks() {
    if (tickI) return;
    tickI = setInterval(function () {
      if (playing) { pos += 1; if (pos >= SONGS[song].len) skip(1); drawPos(); }
      remain = remain <= 0 ? TOTAL : remain - 1; drawTimer();
    }, 1000);
    fastI = setInterval(function () {
      if (mode === 'stop') drawStop();
      if (mode === 'sound') drawMeter();
    }, 110);
  }
  function stopTicks() { clearInterval(tickI); clearInterval(fastI); tickI = fastI = 0; }

  // ---------- Passeio automático pelos modos ----------
  var SEQ = [['compact', 2400], ['music', 4200], ['compact', 1600], ['timerc', 2200], ['timer', 3000], ['stop', 3400], ['notes', 4200], ['shelf', 3400], ['wifi', 3600], ['sound', 3000], ['compact', 1200], ['water', 3200]];
  var seqI = 0, autoT = 0, pausedUntil = 0;
  function stepAuto() {
    clearTimeout(autoT);
    if (!visible || reduce) return;
    if (performance.now() < pausedUntil) { autoT = setTimeout(stepAuto, pausedUntil - performance.now() + 50); return; }
    var s = SEQ[seqI % SEQ.length]; seqI++;
    if (s[0] === 'water') waterShow();
    else {
      if (s[0] === 'stop') stopStart = performance.now();
      setMode(s[0]);
      if (s[0] === 'stop') setTimeout(function () { if (mode === 'stop') { laps.push(drawStop()); drawLaps(); } }, 1600);
    }
    autoT = setTimeout(stepAuto, s[1]);
  }
  function pauseAuto(ms) { pausedUntil = performance.now() + (ms || 14000); }

  window.whenVisible(screen, function (v) {
    visible = v;
    if (v) { startTicks(); stepAuto(); wakeLiquid(); }
    else { stopTicks(); clearTimeout(autoT); }
  });

  // Começo
  setMode('compact');
  drawSong(); drawTimer(); setPlaying(true); applyTheme(); place();
})();
