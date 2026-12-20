// "Apoiar o projeto" e "Suporte": lê /apoio.json (o mesmo arquivo que a Ilha e o Leve usam).
// Pix: gera o "copia e cola" (BR Code do Banco Central, igual ao dos apps) e o QR na hora.
// Se o arquivo estiver vazio, mostra só "Em breve".
(function () {
  'use strict';
  var box = document.getElementById('apoioCard');
  if (!box) return;
  var t = function (s) { return window.t ? window.t(s) : s; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  function crc16(s) {
    var crc = 0xffff;
    for (var i = 0; i < s.length; i++) {
      crc ^= s.charCodeAt(i) << 8;
      for (var b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
    return ('0000' + crc.toString(16).toUpperCase()).slice(-4);
  }
  function plain(tx, max) { return String(tx || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ]/g, '').toUpperCase().trim().slice(0, max); }
  function field(id, v) { return id + ('0' + v.length).slice(-2) + v; }
  function pixPayload(key, name, city) {
    var acc = field('00', 'br.gov.bcb.pix') + field('01', String(key).trim());
    var p = field('00', '01') + field('26', acc) + field('52', '0000') + field('53', '986') + field('58', 'BR') +
      field('59', plain(name, 25) || 'APOIO') + field('60', plain(city, 15) || 'BRASIL') + field('62', field('05', '***'));
    p += '6304';
    return p + crc16(p);
  }
  window.pixPayload = pixPayload; // para conferir nos testes

  function loadQrLib() {
    if (window.QRCode) return Promise.resolve();
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'assets/js/vendor/qrcode.js';
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  var data = null;
  function render() {
    if (!data) return;
    var any = false;
    var pix = data.pix || {};
    var pixBox = document.getElementById('pixBox');
    // "qr": { "url": "https://livepix.gg/..." } mostra o QR Code de uma página de apoio (LivePix etc.) no lugar da chave.
    var qrUrl = data.qr && /^https:\/\//.test(data.qr.url || '') ? data.qr.url : '';
    if (pix.chave || qrUrl) {
      any = true;
      var code = qrUrl || pixPayload(pix.chave, pix.nome, pix.cidade);
      document.getElementById('pixCode').value = code;
      document.getElementById('pixBankTxt').classList.toggle('hidden', !!qrUrl);
      document.getElementById('pixCodeRow').classList.toggle('hidden', !!qrUrl);
      document.getElementById('pixQrTxt').classList.toggle('hidden', !qrUrl);
      var lk = document.getElementById('pixLink');
      lk.classList.toggle('hidden', !qrUrl);
      if (qrUrl) { lk.href = qrUrl; lk.textContent = qrUrl.replace(/^https:\/\//, ''); }
      pixBox.classList.remove('hidden');
      loadQrLib().then(function () {
        window.QRCode.toString(code, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' }, function (err, svg) {
          if (!err) document.getElementById('pixQr').innerHTML = svg;
        });
      }).catch(function () { /* sem QR: fica o copia e cola */ });
    } else pixBox.classList.add('hidden');

    var links = (Array.isArray(data.links) ? data.links : []).filter(function (l) { return l && /^https:\/\//.test(l.url || ''); });
    if (links.length) any = true;
    document.getElementById('payLinks').innerHTML = links.map(function (l) {
      return '<a class="sup" href="' + esc(l.url) + '" target="_blank" rel="noopener"><span class="sup-ico"><i data-icon="heart"></i></span><div><strong>' +
        esc(t(String(l.titulo || l.title || 'Apoiar').slice(0, 60))) + '</strong><span>' + esc(t(String(l.descricao || '').slice(0, 120))) + '</span></div><i data-icon="arrowUp"></i></a>';
    }).join('');
    document.getElementById('apoioSoon').classList.add('hidden');
    // Sem Pix nem links (ou com "apoiar": false), a parte de apoio some do site inteiro; o Suporte fica.
    var show = any && data.apoiar !== false;
    box.classList.toggle('hidden', !show);
    document.getElementById('footApoio').classList.toggle('hidden', !show);
    document.getElementById('helpGrid').classList.toggle('solo', !show);

    var s = data.suporte || {};
    var mail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.email || '') ? s.email : '';
    var page = /^https:\/\//.test(s.pagina || '') ? s.pagina : '';
    var em = document.getElementById('supEmail'), pg = document.getElementById('supPage');
    em.classList.toggle('hidden', !mail);
    if (mail) { em.href = 'mailto:' + mail; document.getElementById('supEmailTxt').textContent = mail; }
    pg.classList.toggle('hidden', !page);
    if (page) { pg.href = page; document.getElementById('supPageTxt').textContent = page.replace(/^https:\/\//, ''); }
    if (window.fillIcons) window.fillIcons(box.parentNode);
  }

  document.getElementById('pixCopy').addEventListener('click', function () {
    var inp = document.getElementById('pixCode');
    var label = this.querySelector('span');
    var done = function () { label.textContent = t('Copiado!'); setTimeout(function () { label.textContent = t('Copiar'); }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(inp.value).then(done, function () { inp.select(); document.execCommand('copy'); done(); });
    else { inp.select(); document.execCommand('copy'); done(); }
  });

  // ?apoio=arquivo.json serve só para testar com outro arquivo (ex.: um exemplo preenchido).
  var src = new URLSearchParams(location.search).get('apoio') || 'apoio.json';
  if (!/^[\w.-]+\.json$/.test(src)) src = 'apoio.json';
  fetch(src + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
    .then(function (d) { data = d || {}; render(); });
  document.addEventListener('langchange', render);
})();
