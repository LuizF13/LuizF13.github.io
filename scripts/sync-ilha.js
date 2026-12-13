// Copia a Ilha DE VERDADE (pasta ../ilha) para site/demo-ilha, sem mudar o código dela.
// Pega sempre a ÚLTIMA VERSÃO LANÇADA (a tag mais nova do git), nunca o que ainda está sendo mexido.
// No site, a "ponte" com o Windows (window.ilha) é trocada por demo-ilha/mock.js, que inventa os dados:
// Spotify tocando, Discord e Claude fazendo som, prateleira, QR... Nada toca de verdade.
// Rode de novo quando sair versão nova da Ilha:  node scripts/sync-ilha.js   (ou: node scripts/sync-ilha.js v1.2.0)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const repo = path.join(__dirname, '..', '..', 'ilha');
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const ref = process.argv[2] || git('describe', '--tags', '--abbrev=0').trim();
const read = (p) => git('show', `${ref}:${p}`);
const out = path.join(__dirname, '..', 'demo-ilha');
fs.mkdirSync(out, { recursive: true });

// Todos os scripts que o island.html carrega (icons.js, players.js, island.js, pet.js...).
const scripts = [...read('renderer/island.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
for (const f of scripts) fs.writeFileSync(path.join(out, f), read('renderer/' + f));

// A fonte já está no site: aponta para ela em vez de copiar de novo.
let css = read('renderer/island.css');
css = css.replace('url("fonts/Geist-Variable.woff2")', 'url("../assets/fonts/Geist-Variable.woff2")');
fs.writeFileSync(path.join(out, 'island.css'), css);

let html = read('renderer/island.html');
if (!html.includes('<script src="icons.js"></script>')) throw new Error('island.html mudou: confira onde entra o mock.js');
html = html
  .replace('<title>Ilha</title>', '<title>Ilha (demonstração)</title>')
  .replace("img-src 'self' data:;", "img-src 'self' data: blob:;")
  .replace('<script src="icons.js"></script>', '<script src="mock.js"></script>\n  <script src="icons.js"></script>')
  .replace('<script src="island.js"></script>', '<script src="island.js"></script>\n  <script src="glue.js"></script>');
fs.writeFileSync(path.join(out, 'island.html'), html);

const ver = JSON.parse(read('package.json')).version;
fs.writeFileSync(path.join(out, 'VERSION.txt'), `Ilha ${ver} (tag ${ref}, copiada por scripts/sync-ilha.js)\n`);
console.log('Ilha', ver, '(' + ref + ') copiada para', path.relative(process.cwd(), out));
