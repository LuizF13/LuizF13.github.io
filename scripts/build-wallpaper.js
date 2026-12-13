// Gera assets/img/wall.webp: o papel de parede das telas de exemplo (desenhado aqui em SVG).
// Rode com: node scripts/build-wallpaper.js   (usa o "sharp"; pega o do Leve se não tiver aqui)
const fs = require('fs');
const path = require('path');
let sharp;
try { sharp = require('sharp'); } catch { sharp = require(path.join(__dirname, '..', '..', 'leve', 'node_modules', 'sharp')); }

const W = 1920, H = 1080;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#c9d6ff"/><stop offset="0.5" stop-color="#b9c4f7"/><stop offset="1" stop-color="#9fe3da"/>
    </linearGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="90"/></filter>
    <filter id="mid" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="28"/></filter>
    <linearGradient id="ray" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <g filter="url(#soft)">
    <circle cx="300" cy="260" r="360" fill="#4b3df5" opacity="0.75"/>
    <circle cx="1560" cy="220" r="320" fill="#5eead4" opacity="0.9"/>
    <circle cx="1320" cy="900" r="420" fill="#0e7490" opacity="0.8"/>
    <circle cx="560" cy="930" r="330" fill="#f472b6" opacity="0.65"/>
    <circle cx="960" cy="520" r="260" fill="#8ab4ff" opacity="0.9"/>
    <circle cx="1820" cy="640" r="240" fill="#fbbf24" opacity="0.45"/>
  </g>
  <g filter="url(#mid)" opacity="0.9">
    <circle cx="1180" cy="380" r="120" fill="#ffffff" opacity="0.35"/>
    <circle cx="420" cy="640" r="90" fill="#312e81" opacity="0.45"/>
  </g>
  <g fill="none" stroke="#fff" stroke-linecap="round">
    <circle cx="960" cy="1180" r="520" stroke-opacity="0.35" stroke-width="3"/>
    <circle cx="960" cy="1180" r="600" stroke-opacity="0.22" stroke-width="2"/>
    <circle cx="960" cy="1180" r="690" stroke-opacity="0.14" stroke-width="2"/>
    <circle cx="1560" cy="220" r="170" stroke-opacity="0.3" stroke-width="2"/>
    <circle cx="300" cy="260" r="210" stroke-opacity="0.22" stroke-width="2"/>
  </g>
  <g transform="rotate(-18 960 540)">
    <rect x="-200" y="430" width="2400" height="16" fill="url(#ray)" opacity="0.7"/>
    <rect x="-200" y="470" width="2400" height="5" fill="url(#ray)" opacity="0.6"/>
    <rect x="-200" y="760" width="2400" height="9" fill="url(#ray)" opacity="0.45"/>
  </g>
</svg>`;

const out = path.join(__dirname, '..', 'assets', 'img', 'wall.webp');
sharp(Buffer.from(svg)).webp({ quality: 80 }).toFile(out).then((i) => console.log('ok', i.width + 'x' + i.height, fs.statSync(out).size, 'bytes'));
