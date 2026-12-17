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
  link: 'link-round-linear',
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

// Discord (Simple Icons, CC0): para os links do dono do site.
out.discord = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path fill="currentColor" d="M20.317 4.37a19.8 19.8 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.3 18.3 0 0 0-5.487 0a13 13 0 0 0-.617-1.25a.08.08 0 0 0-.079-.037A19.7 19.7 0 0 0 3.677 4.37a.1.1 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.08.08 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.08.08 0 0 0 .084-.028a14 14 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13 13 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10 10 0 0 0 .372-.292a.07.07 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.07.07 0 0 1 .078.01q.181.149.373.292a.077.077 0 0 1-.006.127a12.3 12.3 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.08.08 0 0 0 .084.028a19.8 19.8 0 0 0 6.002-3.03a.08.08 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 0 0-.031-.03M8.02 15.33c-1.182 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418m7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418"/></svg>';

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
