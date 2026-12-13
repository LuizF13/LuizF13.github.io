// Vidro líquido (versão do site, adaptada do glass.js da Barra).
// Cada pedaço de vidro desenha por trás dele o trecho do papel de parede que fica atrás na tela de exemplo
// e passa esse trecho por um filtro SVG: refração nas bordas (como uma lente), leve separação de cores
// na beirada, desfoque e saturação. Por cima vão a cor (tinta) e o brilho.
(function () {
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var defs = document.querySelector('#glassFilters defs');
  var items = new Map();
  var seq = 0;

  function Glass(screen, wallUrl, imgW, imgH) {
    this.screen = screen;
    this.wallUrl = wallUrl;
    this.imgW = imgW; this.imgH = imgH;
    this.params = { refraction: 70, blur: 4, saturate: 1.6 };
    this.list = [];
    var self = this;
    this.ro = 'ResizeObserver' in window ? new ResizeObserver(function (es) { es.forEach(function (e) { var it = items.get(e.target); if (it) self.update(it); }); }) : null;
  }

  // Onde o papel de parede fica (como "background-size: cover").
  Glass.prototype.wallRect = function () {
    var W = this.screen.offsetWidth, H = this.screen.offsetHeight;
    var s = Math.max(W / this.imgW, H / this.imgH);
    var w = this.imgW * s, h = this.imgH * s;
    return { x: (W - w) / 2, y: (H - h) / 2, w: w, h: h };
  };

  // Posição dentro da tela sem contar animações (transform).
  Glass.prototype.pos = function (el) {
    var x = 0, y = 0, n = el;
    while (n && n !== this.screen) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x: x, y: y };
  };

  function radiusOf(el, w, h) {
    var r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    return Math.max(0, Math.min(r, w / 2, h / 2));
  }

  // Mapa de deslocamento: cinza neutro no meio; perto da borda empurra a imagem para dentro.
  function makeMap(w, h, pad, r, bezel) {
    var W = Math.max(1, Math.round(w + pad * 2)), H = Math.max(1, Math.round(h + pad * 2));
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    var img = ctx.createImageData(W, H);
    var d = img.data;
    var x0 = pad, y0 = pad, x1 = pad + w, y1 = pad + h;
    var ix0 = x0 + r, iy0 = y0 + r, ix1 = x1 - r, iy1 = y1 - r;
    for (var py = 0; py < H; py++) {
      for (var px = 0; px < W; px++) {
        var o = (py * W + px) * 4;
        var vx = 0, vy = 0;
        var cx = px + 0.5, cy = py + 0.5;
        if (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1) {
          var qx = Math.min(Math.max(cx, ix0), ix1), qy = Math.min(Math.max(cy, iy0), iy1);
          var dx = cx - qx, dy = cy - qy;
          var len = Math.hypot(dx, dy);
          var dist, nx, ny;
          if (len > 0) { dist = r - len; nx = -dx / len; ny = -dy / len; }
          else {
            var dl = cx - x0, dr = x1 - cx, dt = cy - y0, db = y1 - cy;
            var m = Math.min(dl, dr, dt, db);
            dist = m;
            if (m === dl) { nx = 1; ny = 0; } else if (m === dr) { nx = -1; ny = 0; } else if (m === dt) { nx = 0; ny = 1; } else { nx = 0; ny = -1; }
          }
          if (dist >= 0 && dist < bezel) {
            var mag = Math.pow(1 - dist / bezel, 2.4);
            vx = nx * mag; vy = ny * mag;
          }
        }
        d[o] = 128 + Math.round(vx * 127);
        d[o + 1] = 128 + Math.round(vy * 127);
        d[o + 2] = 128;
        d[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
  }

  function buildFilter(id) {
    var f = document.createElementNS(SVGNS, 'filter');
    f.setAttribute('id', id);
    f.setAttribute('filterUnits', 'userSpaceOnUse');
    f.setAttribute('primitiveUnits', 'userSpaceOnUse');
    f.setAttribute('color-interpolation-filters', 'sRGB');
    f.innerHTML =
      '<feImage result="map" preserveAspectRatio="none" x="0" y="0"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" result="dr"/>' +
      '<feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" result="dg"/>' +
      '<feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" result="db"/>' +
      '<feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/>' +
      '<feBlend in="r" in2="g" mode="screen" result="rg"/>' +
      '<feBlend in="rg" in2="b" mode="screen"/>';
    defs.appendChild(f);
    return f;
  }

  Glass.prototype.register = function (el, kind) {
    if (items.has(el)) return;
    var id = 'lg' + (++seq);
    el.classList.add('glass');
    var wrap = document.createElement('div'); wrap.className = 'g-wrap';
    var bg = document.createElement('div'); bg.className = 'g-bg';
    var tint = document.createElement('div'); tint.className = 'g-tint';
    var rim = document.createElement('div'); rim.className = 'g-rim';
    wrap.appendChild(bg); wrap.appendChild(tint); wrap.appendChild(rim);
    el.insertBefore(wrap, el.firstChild);
    var it = { id: id, el: el, wrap: wrap, bg: bg, filter: buildFilter(id), kind: kind || 'bar', key: '' };
    items.set(el, it);
    this.list.push(it);
    if (this.ro) this.ro.observe(el);
    this.update(it, true);
  };

  Glass.prototype.update = function (it, force) {
    var el = it.el;
    var w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    var P = this.params;
    var blur = it.kind === 'pop' ? Math.max(P.blur, 16) : P.blur;
    var pad = Math.ceil(blur * 2 + 4);
    var r = radiusOf(el, w, h);
    var p = this.pos(el);
    var wall = this.wallRect();
    var bg = it.bg;
    bg.style.inset = '-' + pad + 'px';
    bg.style.backgroundImage = 'url("' + this.wallUrl + '")';
    bg.style.backgroundSize = wall.w + 'px ' + wall.h + 'px';
    bg.style.backgroundPosition = (wall.x - (p.x - pad)) + 'px ' + (wall.y - (p.y - pad)) + 'px';
    var refr = P.refraction;
    var key = w + 'x' + h + '|' + pad + '|' + r;
    if (refr > 0 && (force || key !== it.key)) {
      it.key = key;
      var bezel = Math.max(6, Math.min(r > 0 ? r * 0.9 : 18, h * 0.42, 26));
      var url = makeMap(w, h, pad, r, bezel);
      var W = Math.round(w + pad * 2), H = Math.round(h + pad * 2);
      it.filter.setAttribute('x', 0); it.filter.setAttribute('y', 0);
      it.filter.setAttribute('width', W); it.filter.setAttribute('height', H);
      var fe = it.filter.querySelector('feImage');
      fe.setAttribute('href', url);
      fe.setAttribute('width', W); fe.setAttribute('height', H);
    }
    if (refr > 0) {
      var s = refr * 0.62 * (it.kind === 'pop' ? 1.15 : 1);
      var maps = it.filter.querySelectorAll('feDisplacementMap');
      maps[0].setAttribute('scale', s);
      maps[1].setAttribute('scale', s * 0.93);
      maps[2].setAttribute('scale', s * 0.86);
    }
    var f = [];
    if (refr > 0) f.push('url(#' + it.id + ')');
    if (blur > 0) f.push('blur(' + blur + 'px)');
    f.push('saturate(' + P.saturate + ')');
    bg.style.filter = f.join(' ');
  };

  Glass.prototype.refresh = function () { var self = this; this.list.forEach(function (it) { self.update(it); }); };
  Glass.prototype.setParams = function (p) { for (var k in p) this.params[k] = p[k]; this.refresh(); };
  // Atualiza várias vezes seguidas enquanto algo anda (ex.: troca entre barra e doca).
  Glass.prototype.follow = function (ms) {
    var self = this, until = performance.now() + (ms || 600);
    (function step() { self.refresh(); if (performance.now() < until) requestAnimationFrame(step); })();
  };

  window.LiquidGlass = Glass;
})();
