// Gera assets/img/og.jpg (1200x630): a imagem que aparece quando alguém compartilha o link do site.
// Rode com: node scripts/build-og.js   (usa o "sharp"; pega o do Leve se não tiver aqui)
const path = require('path');
let sharp;
try { sharp = require('sharp'); } catch { sharp = require(path.join(__dirname, '..', '..', 'leve', 'node_modules', 'sharp')); }
const img = (p) => path.join(__dirname, '..', 'assets', 'img', p);
const W = 1200, H = 630;

const text = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0a0a0a" stop-opacity="0.82"/><stop offset="0.62" stop-color="#0a0a0a" stop-opacity="0.35"/><stop offset="1" stop-color="#0a0a0a" stop-opacity="0"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#fade)"/>
  <g font-family="Segoe UI Variable Display, Segoe UI, Arial, sans-serif" fill="#fafafa">
    <text x="80" y="300" font-size="92" font-weight="700" letter-spacing="-3">Leve e Ilha</text>
    <text x="82" y="370" font-size="34" font-weight="400" fill-opacity="0.82">Seu Windows, do seu jeito.</text>
    <text x="82" y="430" font-size="26" font-weight="400" fill-opacity="0.62">Ilha dinâmica · loja de apps · grátis</text>
    <g font-size="23" font-weight="600"><rect x="80" y="470" width="600" height="52" rx="26" fill="#0a0a0a" fill-opacity="0.55"/><text x="104" y="504">Ideia: LuizF13 · Feito com IA (Claude) · Código aberto</text></g>
  </g>
  <rect x="680" y="70" width="440" height="96" rx="48" fill="#0a0a0a"/>
  <rect x="704" y="94" width="48" height="48" rx="12" fill="#f97316"/>
  <circle cx="722" cy="124" r="11" fill="#fde68a"/>
  <g font-family="Segoe UI, Arial, sans-serif" fill="#fafafa"><text x="770" y="114" font-size="22" font-weight="600">Maré Alta</text><text x="770" y="142" font-size="19" fill-opacity="0.55">Lua Serena</text></g>
  <g fill="#3b82f6"><rect x="1040" y="104" width="7" height="28" rx="3"/><rect x="1053" y="96" width="7" height="44" rx="3"/><rect x="1066" y="108" width="7" height="20" rx="3"/><rect x="1079" y="100" width="7" height="36" rx="3"/></g>
</svg>`;

(async () => {
  const bg = await sharp(img('wall.webp')).resize(W, H, { fit: 'cover' }).toBuffer();
  const leve = await sharp(img('leve.png')).resize(96, 96).toBuffer();
  const ilha = await sharp(img('ilha.png')).resize(96, 96).toBuffer();
  await sharp(bg)
    .composite([{ input: Buffer.from(text) }, { input: leve, left: 80, top: 100 }, { input: ilha, left: 190, top: 100 }])
    .flatten({ background: '#1e1b4b' }).jpeg({ quality: 86, mozjpeg: true })
    .toFile(img('og.jpg'));
  console.log('ok', img('og.jpg'));
})();
