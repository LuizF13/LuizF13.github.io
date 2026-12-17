// Ponte de MENTIRA para a Ilha rodar no site.
// No app de verdade, window.ilha conversa com o Windows (players, som dos apps, arquivos, Wi-Fi).
// Aqui tudo é inventado, mas se comporta igual: Spotify tocando, Discord e Claude fazendo som,
// prateleira com arquivos, QR para o celular, Ilhas por perto, assistente de voz... NADA toca de verdade: a Ilha do site
// não tem áudio nenhum (o toque do timer fica desligado, o AudioContext é mudo e o microfone é de mentira).
(function () {
  'use strict';
  // ---------- Sem som e sem microfone ----------
  // O assistente de voz da Ilha usa microfone e caixa de som. No site os dois são de MENTIRA:
  // um "AudioContext" mudo, que não toca nada, e um "microfone" que finge alguém falando por ~2 s.
  // Assim o código real do assistente roda inteiro, sem pedir permissão e sem fazer barulho.
  function FakeCtx() { this.sampleRate = 16000; this.destination = {}; this.currentTime = 0; this._t = 0; }
  var node = function () { return { connect: function (n) { return n || node(); }, disconnect: function () {} }; };
  FakeCtx.prototype.createMediaStreamSource = function () { return node(); };
  FakeCtx.prototype.createGain = function () { var n = node(); n.gain = { value: 1 }; return n; };
  FakeCtx.prototype.createScriptProcessor = function (size) {
    var ctx = this, p = node(), t0 = Date.now();
    // Fala de mentira: barulhinho de fundo, ~2,2 s "falando", depois silêncio (o assistente percebe que acabou).
    ctx._t = setInterval(function () {
      if (!p.onaudioprocess) return;
      var el = Date.now() - t0, amp = el < 400 ? 0.003 : el < 2600 ? 0.04 + Math.random() * 0.1 : 0.001;
      var d = new Float32Array(size);
      for (var i = 0; i < size; i++) d[i] = (Math.random() * 2 - 1) * amp;
      p.onaudioprocess({ inputBuffer: { getChannelData: function () { return d; } } });
    }, Math.round(size / 16000 * 1000));
    p.disconnect = function () { clearInterval(ctx._t); };
    return p;
  };
  FakeCtx.prototype.close = function () { clearInterval(this._t); return Promise.resolve(); };
  try { window.AudioContext = FakeCtx; window.webkitAudioContext = undefined; } catch (e) { /* ok */ }
  var fakeMic = function () { return Promise.resolve({ getTracks: function () { return [{ stop: function () {} }]; } }); };
  try {
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = fakeMic;
    else Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: fakeMic } });
  } catch (e) { /* ok */ }

  var params = new URLSearchParams(location.search);
  var HERO = params.has('hero');
  var listeners = {};
  function on(ch, fn) { (listeners[ch] = listeners[ch] || []).push(fn); }
  function emit(ch, data) { (listeners[ch] || []).forEach(function (fn) { try { fn(data); } catch (e) { console.error(e); } }); }
  var ok = function (data) { return Promise.resolve({ ok: true, data: data }); };
  var later = function (ms, data) { return new Promise(function (r) { setTimeout(function () { r({ ok: true, data: data }); }, ms); }); };
  function toParent(msg) { try { parent.postMessage(Object.assign({ from: 'ilha-demo' }, msg), '*'); } catch (e) { /* sem pai */ } }

  // ---------- Desenhos (capas, ícones, miniaturas, QR) ----------
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // Capa de disco desenhada: gradiente, formas e um brilho. Cada música tem a sua.
  function cover(seed, a, b, shape) {
    var c = canvas(240, 240), x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 240, 240); g.addColorStop(0, a); g.addColorStop(1, b);
    x.fillStyle = g; x.fillRect(0, 0, 240, 240);
    x.globalAlpha = 0.9;
    if (shape === 'sun') {
      x.fillStyle = '#fde68a'; x.beginPath(); x.arc(84, 150, 52, 0, Math.PI * 2); x.fill();
      x.fillStyle = 'rgba(0,0,0,0.18)'; for (var i = 0; i < 5; i++) x.fillRect(0, 170 + i * 14, 240, 6);
    } else if (shape === 'rings') {
      x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 6;
      for (var r = 30; r < 170; r += 26) { x.beginPath(); x.arc(170, 170, r, 0, Math.PI * 2); x.stroke(); }
    } else if (shape === 'wave') {
      x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 7;
      for (var k = 0; k < 4; k++) { x.beginPath(); for (var px = 0; px <= 240; px += 6) x.lineTo(px, 70 + k * 36 + Math.sin(px / 22 + k) * 14); x.stroke(); }
    } else {
      x.fillStyle = 'rgba(255,255,255,0.85)'; x.beginPath(); x.moveTo(120, 40); x.lineTo(200, 190); x.lineTo(40, 190); x.closePath(); x.fill();
      x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.arc(120, 140, 30, 0, Math.PI * 2); x.fill();
    }
    x.globalAlpha = 1;
    var gl = x.createRadialGradient(60, 40, 0, 60, 40, 160); gl.addColorStop(0, 'rgba(255,255,255,0.35)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gl; x.fillRect(0, 0, 240, 240);
    return c.toDataURL('image/jpeg', 0.86);
  }
  // Ícone de app: quadrado arredondado com a marca (SVG) por cima.
  function svgIcon(bg, inner, fg) {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="' + bg + '"/>' +
      '<g transform="translate(14 14) scale(1.5)" fill="' + (fg || '#fff') + '" color="' + (fg || '#fff') + '">' + inner + '</g></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  }
  function brandInner(name) {
    var svg = (window.BRANDS && window.BRANDS[name]) || '';
    var m = svg.match(/<svg[^>]*>([\s\S]*)<\/svg>/);
    return m ? m[1] : '';
  }
  // Marca do Claude: um "sol" de raios arredondados.
  function claudeInner() {
    var p = '';
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6, l = i % 2 ? 7.2 : 10;
      p += '<line x1="12" y1="12" x2="' + (12 + Math.cos(a) * l).toFixed(2) + '" y2="' + (12 + Math.sin(a) * l).toFixed(2) + '" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>';
    }
    return p;
  }
  function fileThumb(kind) {
    var c = canvas(96, 96), x = c.getContext('2d');
    if (kind === 'praia') {
      var g = x.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, '#7dd3fc'); g.addColorStop(0.55, '#38bdf8'); g.addColorStop(0.56, '#fde68a'); g.addColorStop(1, '#fcd34d');
      x.fillStyle = g; x.fillRect(0, 0, 96, 96); x.fillStyle = '#fff7ed'; x.beginPath(); x.arc(72, 22, 10, 0, 7); x.fill();
    } else if (kind === 'foto') {
      var g2 = x.createLinearGradient(0, 0, 96, 96); g2.addColorStop(0, '#c4b5fd'); g2.addColorStop(1, '#f9a8d4');
      x.fillStyle = g2; x.fillRect(0, 0, 96, 96); x.fillStyle = 'rgba(30,27,75,0.55)'; x.beginPath(); x.moveTo(0, 96); x.lineTo(34, 50); x.lineTo(60, 80); x.lineTo(78, 60); x.lineTo(96, 96); x.fill();
    } else return null;
    return c.toDataURL('image/jpeg', 0.85);
  }
  var QR = (function () {
    var N = 29, c = canvas(N * 8, N * 8), x = c.getContext('2d'), seed = 11;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    x.fillStyle = '#fff'; x.fillRect(0, 0, N * 8, N * 8); x.fillStyle = '#0a0a0a';
    var cell = function (cx, cy) { x.fillRect(cx * 8, cy * 8, 8, 8); };
    var finder = function (ox, oy) {
      for (var yy = 0; yy < 7; yy++) for (var xx = 0; xx < 7; xx++) {
        var edge = xx === 0 || yy === 0 || xx === 6 || yy === 6, mid = xx > 1 && xx < 5 && yy > 1 && yy < 5;
        if (edge || mid) cell(ox + xx, oy + yy);
      }
    };
    for (var y = 0; y < N; y++) for (var z = 0; z < N; z++) {
      var inF = (z < 8 && y < 8) || (z > N - 9 && y < 8) || (z < 8 && y > N - 9);
      if (!inF && rnd() > 0.5) cell(z, y);
    }
    finder(0, 0); finder(N - 7, 0); finder(0, N - 7);
    return c.toDataURL('image/png');
  })();

  // ---------- Players (controle de mídia do Windows) ----------
  var SONGS = [
    { title: 'Maré Alta', artist: 'Lua Serena', album: 'Litoral', duration: 204, art: ['#fb923c', '#db2777', 'sun'] },
    { title: 'Neon na Chuva', artist: 'Os Satélites', album: 'Cidade Acesa', duration: 171, art: ['#22d3ee', '#4f46e5', 'rings'] },
    { title: 'Café às Sete', artist: 'Bia Moreno', album: 'Manhãs', duration: 189, art: ['#a3e635', '#0f766e', 'wave'] },
    { title: 'Avenida Paulista', artist: 'Trio Concreto', album: 'Asfalto', duration: 233, art: ['#f43f5e', '#7c3aed', 'tri'] }
  ];
  var artCache = {};
  function artFor(i) { if (!artCache[i]) { var a = SONGS[i].art; artCache[i] = cover(i, a[0], a[1], a[2]); } return artCache[i]; }
  var spotify = { id: 'Spotify.exe', i: 0, status: 4, position: 72, updated: Date.now() };
  var yt = { id: 'chrome', title: 'Violão para iniciantes: os 4 acordes que tocam tudo', artist: 'Canal Toca Aí', status: 5, position: 312, duration: 845, updated: Date.now() };
  var artRev = 0;
  function spotPos() { return spotify.status === 4 ? spotify.position + (Date.now() - spotify.updated) / 1000 : spotify.position; }
  function sessionsNow() {
    var S = SONGS[spotify.i];
    return [
      { id: spotify.id, title: S.title, artist: S.artist, album: S.album, status: spotify.status, duration: S.duration, position: spotify.position, updated: spotify.updated, canPrev: true, canNext: true, canSeek: true },
      { id: yt.id, title: yt.title, artist: yt.artist, album: '', status: yt.status, duration: yt.duration, position: yt.position, updated: yt.updated, canPrev: false, canNext: true, canSeek: true }
    ];
  }
  function pushState() { emit('media:state', { at: Date.now(), sessions: sessionsNow() }); }
  function pushArt() {
    artRev++;
    emit('media:art', { id: spotify.id, rev: artRev, url: artFor(spotify.i) });
  }
  var ytArt = null;
  function pushYtArt() {
    if (!ytArt) ytArt = cover(9, '#ef4444', '#7f1d1d', 'tri');
    emit('media:art', { id: yt.id, rev: 1, url: ytArt });
  }
  function setSong(i) { spotify.i = (i + SONGS.length) % SONGS.length; spotify.position = 0; spotify.updated = Date.now(); pushState(); pushArt(); }
  // A música acaba: passa para a próxima, como no Spotify.
  setInterval(function () {
    if (spotify.status === 4 && spotPos() >= SONGS[spotify.i].duration) setSong(spotify.i + 1);
  }, 1000);

  // ---------- Som dos apps (mixer do Windows) ----------
  var APPS = [
    { name: 'Discord.exe', desc: 'Discord', path: 'C:\\Users\\voce\\AppData\\Local\\Discord\\app-1.0.9187\\Discord.exe', pid: 4120, muted: false, talk: true },
    { name: 'claude.exe', desc: 'Claude', path: 'C:\\Users\\voce\\AppData\\Local\\AnthropicClaude\\claude.exe', pid: 7736, muted: false, talk: true, phase: 2.1 },
    { name: 'Spotify.exe', desc: 'Spotify', path: 'C:\\Users\\voce\\AppData\\Roaming\\Spotify\\Spotify.exe', pid: 9012, muted: false }
  ];
  // Nível de som de mentira: fala tem pausas (Discord, Claude); música é contínua (Spotify).
  function peakOf(a, t) {
    if (a.name === 'Spotify.exe') return spotify.status === 4 ? 0.22 + 0.12 * Math.abs(Math.sin(t * 3.1)) + Math.random() * 0.08 : 0;
    var talk = Math.sin(t * 0.9 + (a.phase || 0)) + Math.sin(t * 0.37 + (a.phase || 0) * 2);
    if (talk < -0.25) return 0.002; // pausa entre as falas
    return 0.05 + Math.abs(Math.sin(t * 7 + (a.phase || 0))) * 0.22 + Math.random() * 0.05;
  }
  function audioList() {
    var t = performance.now() / 1000;
    return APPS.map(function (a) { return { name: a.name, desc: a.desc, path: a.path, pid: a.pid, peak: peakOf(a, t), muted: a.muted }; });
  }
  var visible = !HERO, audioI = 0;
  function audioLoop(onNow) {
    clearInterval(audioI);
    if (onNow) audioI = setInterval(function () { emit('media:audio', audioList()); }, 120);
  }

  // ---------- Prateleira ----------
  var HOME = 'C:\\Users\\voce\\';
  var shelf = HERO ? [] : [
    { path: HOME + 'Pictures\\Praia de Ubatuba.jpg', name: 'Praia de Ubatuba.jpg', exists: true, thumb: 'praia' },
    { path: HOME + 'Documents\\Orçamento 2027.pdf', name: 'Orçamento 2027.pdf', exists: true },
    { path: HOME + 'Pictures\\Retrato.png', name: 'Retrato.png', exists: true, thumb: 'foto' },
    { path: HOME + 'Downloads\\Projeto final.zip', name: 'Projeto final.zip', exists: true }
  ];
  var dropped = {}; // arquivos soltos de verdade na ilha do site: miniatura feita na hora (nada sai do seu PC)
  function pushShelf() { emit('shelf', shelf.map(function (f) { return { path: f.path, name: f.name, exists: f.exists }; })); }

  // ---------- Celular e Ilhas por perto ----------
  var phoneFiles = [];
  function pushPhone() { emit('share:phoneFiles', phoneFiles.slice()); }
  var phoneOnNow = false;
  function fakeTransfer(names, dir, to, done) {
    var i = 0, pct = 0;
    var tick = setInterval(function () {
      pct += 18 + Math.random() * 20;
      if (pct >= 100) {
        emit('share:progress', { dir: dir, name: names[i], i: i + 1, n: names.length, pct: 100 });
        if (dir === 'out' && to) emit('share:sent', { to: to, name: names[i] });
        i++; pct = 0;
        if (i >= names.length) { clearInterval(tick); if (done) done(); }
        return;
      }
      emit('share:progress', { dir: dir, name: names[i], i: i + 1, n: names.length, pct: Math.round(pct) });
    }, 260);
  }

  // ---------- Conversas de exemplo do assistente ----------
  // Cada conversa: [o que a pessoa disse, a resposta, a anotação (quando tem)], em cada idioma do site.
  var convI = 0, siteLang = 'pt';
  var FALAS = {
    pt: [['Pipo, coloca um timer de 5 minutos', 'Pronto! Timer de 5 minutos começando agora.'], ['Pula essa música', 'Feito, passei para a próxima.'], ['Anota aí: comprar pão amanhã cedo', 'Anotei nas suas notas: comprar pão amanhã cedo.', 'Comprar pão amanhã cedo'], ['Que horas são?', 'Agora são {h}.'], ['Abre o Discord', 'Abrindo o Discord para você.']],
    en: [['Pipo, set a 5 minute timer', 'Done! 5 minute timer starting now.'], ['Skip this song', 'Done, skipped to the next one.'], ['Take a note: buy bread tomorrow morning', 'Added to your notes: buy bread tomorrow morning.', 'Buy bread tomorrow morning'], ['What time is it?', 'It is {h} now.'], ['Open Discord', 'Opening Discord for you.']],
    es: [['Pipo, pon un temporizador de 5 minutos', '¡Listo! Temporizador de 5 minutos empezando ahora.'], ['Salta esta canción', 'Hecho, pasé a la siguiente.'], ['Apunta: comprar pan mañana temprano', 'Lo anoté en tus notas: comprar pan mañana temprano.', 'Comprar pan mañana temprano'], ['¿Qué hora es?', 'Son las {h}.'], ['Abre Discord', 'Abriendo Discord para ti.']],
    fr: [['Pipo, mets un minuteur de 5 minutes', 'C’est fait ! Minuteur de 5 minutes lancé.'], ['Passe cette chanson', 'C’est fait, je suis passé à la suivante.'], ['Note : acheter du pain demain matin', 'C’est noté : acheter du pain demain matin.', 'Acheter du pain demain matin'], ['Quelle heure est-il ?', 'Il est {h}.'], ['Ouvre Discord', 'J’ouvre Discord pour toi.']],
    de: [['Pipo, stell einen Timer auf 5 Minuten', 'Erledigt! Der 5-Minuten-Timer läuft.'], ['Überspring diesen Song', 'Erledigt, nächster Song.'], ['Notiere: morgen früh Brot kaufen', 'Notiert: morgen früh Brot kaufen.', 'Morgen früh Brot kaufen'], ['Wie spät ist es?', 'Es ist {h} Uhr.'], ['Öffne Discord', 'Ich öffne Discord für dich.']],
    it: [['Pipo, metti un timer di 5 minuti', 'Fatto! Timer di 5 minuti avviato.'], ['Salta questa canzone', 'Fatto, sono passato alla prossima.'], ['Annota: comprare il pane domani mattina', 'Annotato: comprare il pane domani mattina.', 'Comprare il pane domani mattina'], ['Che ore sono?', 'Sono le {h}.'], ['Apri Discord', 'Apro Discord per te.']]
  };
  var CALLS = [
    [{ name: 'set_timer', args: { seconds: 300 } }],
    [{ name: 'media_control', args: { action: 'next' } }],
    [{ name: 'add_note', args: { text: '' } }],
    [],
    [{ name: 'open_app', args: { name: 'Discord' } }]
  ];
  var CONVERSA = CALLS.map(function (calls, i) {
    return function () {
      var f = (FALAS[siteLang] || FALAS.pt)[i], d = new Date();
      var h = d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
      var c = JSON.parse(JSON.stringify(calls));
      if (f[2] && c[0]) c[0].args.text = f[2];
      return { heard: f[0], text: f[1].replace('{h}', h), calls: c };
    };
  });

  // ---------- Configurações ----------
  var cfg = { theme: 'blue', fx: 'inside', artColors: true, timerSound: false, hoverExpand: true, offsetY: 10, dock: 'float', hpos: 'center', player: 'auto', showSeconds: false };
  if (HERO) cfg.dock = 'top'; // no topo do site, a ilha fica grudada (formato de "notch")
  try { var saved = JSON.parse(localStorage.getItem('ilha.site.cfg') || 'null'); if (saved && !HERO) Object.assign(cfg, saved, { timerSound: false }); } catch (e) { /* ok */ }
  function setCfg(patch) {
    Object.assign(cfg, patch, { timerSound: false });
    if (!HERO) try { localStorage.setItem('ilha.site.cfg', JSON.stringify({ theme: cfg.theme, fx: cfg.fx, artColors: cfg.artColors, dock: cfg.dock, hpos: cfg.hpos, offsetY: cfg.offsetY })); } catch (e) { /* ok */ }
    emit('config', Object.assign({}, cfg));
    toParent({ type: 'config', cfg: cfg });
  }

  // ---------- A ponte ----------
  window.ilha = {
    hit: function () {},
    hover: function () {},
    demo: function () { emit('demo'); },
    onDemo: function (fn) { on('demo', fn); },
    onAway: function (fn) { on('away', fn); },
    // Bichinho: no PC ele sai quando você fica um tempo sem mexer; no site, quem manda é a página (ilha-site.js).
    onPet: function (fn) { on('pet', fn); },
    // Datas especiais (Natal, Ano Novo): a própria Ilha escolhe pela data; o site pode mostrar a outra por uns segundos.
    onSeason: function (fn) { on('season', fn); },
    petDemo: function () { emit('pet', { out: true, demo: true }); },
    // Assistente de voz (Pipo): perguntas e respostas prontas. Nada vai para a internet e nada é falado.
    assistant: {
      get: function () { return ok({ name: 'Pipo', voice: 'Zephyr', volume: 70, hasKey: true }); },
      set: function () { return ok(); },
      setKey: function () { return ok(); },
      busy: function () {},
      ask: function () {
        var c = CONVERSA[convI++ % CONVERSA.length]();
        return later(1100, c);
      },
      speak: function () { return ok(null); }, // sem voz: o cartão só mostra o texto
      tryNow: function () { emit('assistant:go'); },
      keyPage: function () { return ok(); },
      openSite: function (url) { toParent({ type: 'note', text: 'No PC, o Pipo abriria {x}.', x: url }); return ok(); },
      openApp: function (name) { toParent({ type: 'note', text: 'No PC, o Pipo abriria o {x}.', x: name }); return ok(); },
      onGo: function (fn) { on('assistant:go', fn); },
      on: function (fn) { on('assistant', fn); }
    },
    keyboard: function () { return Promise.resolve(true); },
    copyText: function (t) { try { navigator.clipboard.writeText(t); } catch (e) { /* ok */ } return ok(); },
    sysStats: function () {
      var t = performance.now() / 1000;
      return ok({
        cpu: Math.round(14 + 10 * Math.abs(Math.sin(t / 3)) + Math.random() * 6),
        totalMem: 16 * 1073741824, freeMem: (5.6 + Math.sin(t / 7) * 0.4) * 1073741824,
        disk: { total: 476 * 1073741824, free: 183.4 * 1073741824 },
        uptime: 3 * 3600 + 42 * 60 + Math.floor(t)
      });
    },
    share: {
      phone: function () {
        phoneOnNow = true;
        setTimeout(function () { if (phoneOnNow) emit('share:phoneStatus', { connected: true }); }, 2600);
        return later(350, { qr: QR, url: 'http://192.168.0.12:5317', files: phoneFiles.length });
      },
      phoneStop: function () { phoneOnNow = false; emit('share:phoneStatus', { connected: false }); return ok(); },
      visible: function () { return ok(true); },
      discover: function (onNow) {
        clearTimeout(window.ilha._peerT);
        if (onNow) window.ilha._peerT = setTimeout(function () { emit('share:peers', [{ id: 'sala', name: 'PC da sala' }, { id: 'note', name: 'Notebook da Ana' }]); }, 1400);
        return ok();
      },
      send: function (id) {
        var names = shelf.filter(function (f) { return f.exists; }).map(function (f) { return f.name; });
        if (!names.length) return Promise.resolve({ ok: false, error: 'A prateleira está vazia.' });
        var to = id === 'sala' ? 'PC da sala' : 'Notebook da Ana';
        return new Promise(function (res) { fakeTransfer(names, 'out', to, function () { res({ ok: true, data: names.length }); }); });
      },
      answer: function () { return ok(); },
      status: function () { return ok({ phone: phoneOnNow }); },
      openInbox: function () { return ok(); },
      pushPick: function () {
        var add = [{ path: HOME + 'Pictures\\Praia de Ubatuba.jpg', name: 'Praia de Ubatuba.jpg' }];
        add.forEach(function (f) { if (!phoneFiles.some(function (p) { return p.path === f.path; })) phoneFiles.push(f); });
        pushPhone();
        fakeTransfer(add.map(function (f) { return f.name; }), 'out');
        return later(300, add.length);
      },
      phoneFiles: function () { return ok(phoneFiles.slice()); },
      phoneRemove: function (p) { phoneFiles = phoneFiles.filter(function (f) { return f.path !== p; }); pushPhone(); return ok(); },
      phoneClear: function () { phoneFiles = []; pushPhone(); return ok(); },
      push: function (paths) {
        paths.forEach(function (p) { if (!phoneFiles.some(function (f) { return f.path === p; })) phoneFiles.push({ path: p, name: p.split('\\').pop() }); });
        pushPhone();
        fakeTransfer(paths.map(function (p) { return p.split('\\').pop(); }), 'out');
        return ok(paths.length);
      },
      on: function (ev, fn) { on('share:' + ev, fn); }
    },
    media: {
      cmd: function (cmd, id, arg) {
        if (id === yt.id) {
          if (cmd === 'play' || cmd === 'pause') { yt.position = yt.status === 4 ? yt.position + (Date.now() - yt.updated) / 1000 : yt.position; yt.status = cmd === 'play' ? 4 : 5; yt.updated = Date.now(); }
          if (cmd === 'seek') { yt.position = arg; yt.updated = Date.now(); }
          setTimeout(pushState, 120);
          return;
        }
        if (cmd === 'play' || cmd === 'pause') { spotify.position = spotPos(); spotify.status = cmd === 'play' ? 4 : 5; spotify.updated = Date.now(); }
        if (cmd === 'next') return setTimeout(function () { setSong(spotify.i + 1); }, 160);
        if (cmd === 'prev') return setTimeout(function () { if (spotPos() > 3) { spotify.position = 0; spotify.updated = Date.now(); pushState(); } else setSong(spotify.i - 1); }, 160);
        if (cmd === 'seek') { spotify.position = arg; spotify.updated = Date.now(); }
        setTimeout(pushState, 120);
      },
      focus: function () { toParent({ type: 'note', text: 'No PC, isso abre o player (Spotify ou o navegador).' }); return ok(); },
      sessions: function () { return ok(sessionsNow()); },
      onState: function (fn) { on('media:state', fn); },
      onArt: function (fn) { on('media:art', fn); },
      onAudio: function (fn) { on('media:audio', fn); },
      audio: function () { return ok(audioList()); },
      mute: function (pids, m) { APPS.forEach(function (a) { if (pids.indexOf(a.pid) >= 0) a.muted = !!m; }); },
      appIcon: function (exe) {
        if (/discord/i.test(exe)) return ok(svgIcon('#5865F2', brandInner('discord')));
        if (/claude/i.test(exe)) return ok(svgIcon('#D97757', claudeInner()));
        if (/spotify/i.test(exe)) return ok(svgIcon('#121212', brandInner('spotify'), '#1ED760'));
        return ok(null);
      },
      focusApp: function (name) { toParent({ type: 'note', text: 'No PC, isso traz o {x} para a frente.', x: name.charAt(0).toUpperCase() + name.slice(1) }); return ok(); }
    },
    config: { get: function () { return ok(Object.assign({}, cfg)); }, set: function (p) { setCfg(p); return ok(); }, on: function (fn) { on('config', fn); } },
    shelf: {
      add: function (paths) {
        paths.forEach(function (p) { if (!shelf.some(function (f) { return f.path === p; })) shelf.push({ path: p, name: p.split('\\').pop(), exists: true }); });
        pushShelf(); return ok();
      },
      remove: function (p) { shelf = shelf.filter(function (f) { return f.path !== p; }); pushShelf(); return ok(); },
      clear: function () { shelf = []; pushShelf(); return ok(); },
      open: function () { toParent({ type: 'note', text: 'No PC, isso abre o arquivo.' }); return ok(); },
      reveal: function () { toParent({ type: 'note', text: 'No PC, isso mostra o arquivo na pasta.' }); return ok(); },
      icon: function (p) {
        if (dropped[p]) return ok(dropped[p]);
        var f = shelf.filter(function (x) { return x.path === p; })[0];
        return ok(f && f.thumb ? fileThumb(f.thumb) : null);
      },
      drag: function () {}, dragMany: function () {},
      copyPath: function (p) { try { navigator.clipboard.writeText(p); } catch (e) { /* ok */ } return ok(); },
      zip: function (p) { return later(900, p.replace(/\.[^.\\]+$/, '') + '.zip'); },
      on: function (fn) { on('shelf', fn); },
      // Arquivo solto de verdade na ilha do site: usa só o nome (e uma miniatura, se for imagem). Nada é enviado.
      pathFor: function (file) {
        var p = HOME + 'Downloads\\' + file.name;
        if (/^image\//.test(file.type)) try { dropped[p] = URL.createObjectURL(file); } catch (e) { /* ok */ }
        return p;
      }
    },
    timerDone: function () { toParent({ type: 'note', text: 'O timer terminou. No PC chega uma notificação; aqui no site fica sem som.' }); },
    settings: { open: function () { toParent({ type: 'settings' }); }, close: function () {}, minimize: function () {} },
    update: { get: function () { return ok({ state: 'idle' }); }, check: function () { return ok(); }, install: function () {}, on: function () {} }
  };

  // Primeiro desenho: depois que o island.js se inscreveu nos eventos.
  window.addEventListener('DOMContentLoaded', function () {
    pushState(); pushArt(); pushYtArt(); pushShelf(); pushPhone();
    emit('config', Object.assign({}, cfg));
    audioLoop(visible);
  });

  // Recados do site (a página de fora).
  window.addEventListener('message', function (e) {
    var m = e.data || {};
    if (m.to !== 'ilha-demo') return;
    if (m.type === 'visible') { visible = !!m.on; audioLoop(visible); }
    if (m.type === 'config') setCfg(m.patch || {});
    if (m.type === 'demo') emit('demo');
    if (m.type === 'pet') emit('pet', { out: !!m.out, demo: !!m.demo });
    if (m.type === 'assistant') emit('assistant:go');
    if (m.type === 'season') emit('season', m.season);
    if (m.type === 'lang') {
      // Idioma do site → idioma da Ilha (a própria Ilha traduz a tela; o 'pt' do site é o 'pt-BR' dela).
      siteLang = m.lang || 'pt';
      setCfg({ lang: siteLang === 'pt' ? 'pt-BR' : siteLang });
    }
  });
  window.ILHA_MOCK = { emit: emit, cfg: cfg, HERO: HERO };
})();
