// Copia a Ilha DE VERDADE (pasta ../ilha/renderer) para site/demo-ilha, sem mudar o código dela.
// No site, a "ponte" com o Windows (window.ilha) é trocada por demo-ilha/mock.js, que inventa os dados:
// Spotify tocando, Discord e Claude fazendo som, prateleira, QR... Nada toca de verdade.
// Rode de novo quando sair versão nova da Ilha:  node scripts/sync-ilha.js
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', '..', 'ilha', 'renderer');
const out = path.join(__dirname, '..', 'demo-ilha');
fs.mkdirSync(out, { recursive: true });

for (const f of ['island.js', 'players.js', 'icons.js']) fs.copyFileSync(path.join(src, f), path.join(out, f));

// A fonte já está no site: aponta para ela em vez de copiar de novo.
let css = fs.readFileSync(path.join(src, 'island.css'), 'utf8');
css = css.replace('url("fonts/Geist-Variable.woff2")', 'url("../assets/fonts/Geist-Variable.woff2")');
fs.writeFileSync(path.join(out, 'island.css'), css);

let html = fs.readFileSync(path.join(src, 'island.html'), 'utf8');
if (!html.includes('<script src="icons.js"></script>')) throw new Error('island.html mudou: confira onde entra o mock.js');
html = html
  .replace('<title>Ilha</title>', '<title>Ilha (demonstração)</title>')
  .replace("img-src 'self' data:;", "img-src 'self' data: blob:;")
  .replace('<script src="icons.js"></script>', '<script src="mock.js"></script>\n  <script src="icons.js"></script>')
  .replace('<script src="island.js"></script>', '<script src="island.js"></script>\n  <script src="glue.js"></script>');
fs.writeFileSync(path.join(out, 'island.html'), html);

const ver = JSON.parse(fs.readFileSync(path.join(src, '..', 'package.json'), 'utf8')).version;
fs.writeFileSync(path.join(out, 'VERSION.txt'), `Ilha ${ver} (copiada de ilha/renderer por scripts/sync-ilha.js)\n`);
console.log('Ilha', ver, 'copiada para', path.relative(process.cwd(), out));
