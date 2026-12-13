// Gera assets/js/icons.js com os ícones Solar usados no site (480 Design, licença CC BY 4.0).
// Rode com: npm run icons   (precisa do pacote @iconify-json/solar: npm install)
const fs = require('fs');
const path = require('path');

let solar;
try { solar = require('@iconify-json/solar/icons.json'); }
catch { solar = require(path.join(__dirname, '..', '..', 'leve', 'node_modules', '@iconify-json', 'solar', 'icons.json')); }

const WANT = {
  download: 'download-minimalistic-linear',
  downloadBold: 'download-minimalistic-bold',
  code: 'code-square-linear',
  shield: 'shield-check-linear',
  home: 'home-smile-linear',
  explore: 'compass-linear',
  chat: 'chat-round-dots-linear',
  apps: 'widget-5-linear',
  rocket: 'rocket-2-linear',
  trash: 'trash-bin-trash-linear',
  shop: 'shop-2-linear',
  search: 'magnifer-linear',
  cpu: 'cpu-bolt-linear',
  ram: 'server-square-linear',
  bolt: 'bolt-linear',
  music: 'music-note-2-linear',
  play: 'play-bold',
  pause: 'pause-bold',
  next: 'skip-next-bold',
  prev: 'skip-previous-bold',
  stopwatch: 'stopwatch-linear',
  hourglass: 'hourglass-linear',
  notes: 'notes-linear',
  shelf: 'archive-linear',
  phone: 'smartphone-linear',
  qr: 'qr-code-linear',
  palette: 'pallete-2-linear',
  pill: 'pill-linear',
  monitor: 'monitor-linear',
  layers: 'layers-linear',
  tuning: 'tuning-2-linear',
  volume: 'volume-loud-linear',
  battery: 'battery-full-linear',
  wifi: 'wi-fi-router-linear',
  calendar: 'calendar-linear',
  weather: 'cloud-sun-2-linear',
  widget: 'widget-linear',
  sparkle: 'star-shine-linear',
  arrow: 'arrow-right-linear',
  arrowUp: 'arrow-right-up-linear',
  down: 'alt-arrow-down-linear',
  menu: 'hamburger-menu-linear',
  close: 'close-circle-linear',
  heart: 'heart-linear',
  doc: 'document-text-linear',
  users: 'users-group-rounded-linear',
  check: 'check-circle-linear',
  feather: 'feather-bold',
  clock: 'clock-circle-linear',
  wallpaper: 'gallery-wide-linear',
  magic: 'magic-stick-3-linear',
  refresh: 'refresh-linear',
  drop: 'waterdrop-linear',
  game: 'gamepad-linear',
  bell: 'bell-linear',
  settings: 'settings-linear',
  confetti: 'confetti-minimalistic-linear',
  dots: 'menu-dots-bold',
  verified: 'verified-check-bold',
  lock: 'lock-keyhole-minimalistic-linear',
  sun: 'sun-2-linear',
  folder: 'folder-with-files-linear',
  file: 'file-linear',
  send: 'plain-2-linear',
  upload: 'upload-minimalistic-linear',
  zoom: 'magnifer-zoom-in-linear',
  like: 'like-linear',
  chart: 'chart-2-linear',
  star: 'star-bold',
  danger: 'danger-triangle-linear'
};

const W = solar.width || 24, H = solar.height || 24;
const out = {};
for (const [key, name] of Object.entries(WANT)) {
  let ic = solar.icons[name];
  if (!ic && solar.aliases && solar.aliases[name]) ic = { ...solar.icons[solar.aliases[name].parent], ...solar.aliases[name] };
  if (!ic) { console.error('Ícone não encontrado:', name); process.exit(1); }
  const w = ic.width || W, h = ic.height || H;
  out[key] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="1em" height="1em" aria-hidden="true">${ic.body}</svg>`;
}
// GitHub não está no Solar: marca oficial (Octicons "mark-github", licença MIT).
out.github = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true"><path fill="currentColor" d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/></svg>';

const file = path.join(__dirname, '..', 'assets', 'js', 'icons.js');
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file,
  '// Gerado por scripts/build-icons.js. Ícones: Solar (480 Design), licença CC BY 4.0, via @iconify-json/solar.\n' +
  '// Troca cada <i data-icon="nome"></i> da página pelo desenho do ícone.\n' +
  'window.ICONS = ' + JSON.stringify(out, null, 1) + ';\n' +
  '(function () {\n' +
  '  function fill(root) { (root || document).querySelectorAll("i[data-icon]:not([data-done])").forEach(function (el) { var s = window.ICONS[el.dataset.icon]; if (s) { el.innerHTML = s; el.setAttribute("data-done", ""); } }); }\n' +
  '  window.fillIcons = fill;\n' +
  '  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { fill(); }); else fill();\n' +
  '})();\n');
console.log('Ícones:', Object.keys(out).length, '→', path.relative(process.cwd(), file));
