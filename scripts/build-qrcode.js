// Junta a biblioteca "qrcode" (MIT, de soldair) num arquivo só para o navegador: assets/js/vendor/qrcode.js
// Usada para o QR do Pix na seção "Apoiar o projeto". Rode com: node scripts/build-qrcode.js
// (pega o pacote do ../ilha/node_modules, que já tem ele instalado)
const fs = require('fs');
const path = require('path');

const roots = [path.join(__dirname, '..', 'node_modules'), path.join(__dirname, '..', '..', 'ilha', 'node_modules')];
const nm = roots.find((r) => fs.existsSync(path.join(r, 'qrcode', 'lib', 'browser.js')));
if (!nm) throw new Error('pacote qrcode não encontrado');
const entry = path.join(nm, 'qrcode', 'lib', 'browser.js');

const mods = new Map(); // caminho -> { id, code, deps }
function resolve(from, req) {
  if (req.startsWith('.')) {
    let p = path.resolve(path.dirname(from), req);
    if (fs.existsSync(p + '.js')) return p + '.js';
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
    if (fs.existsSync(path.join(p, 'index.js'))) return path.join(p, 'index.js');
    throw new Error('não achei ' + req + ' em ' + from);
  }
  // pacote: procura na pasta node_modules mais próxima
  let dir = path.dirname(from);
  while (dir !== path.dirname(dir)) {
    const pkg = path.join(dir, 'node_modules', req);
    if (fs.existsSync(pkg)) {
      const main = JSON.parse(fs.readFileSync(path.join(pkg, 'package.json'), 'utf8')).main || 'index.js';
      return resolve(path.join(pkg, 'x.js'), './' + main);
    }
    dir = path.dirname(dir);
  }
  throw new Error('pacote ' + req + ' não encontrado');
}
function add(file) {
  if (mods.has(file)) return mods.get(file).id;
  const m = { id: mods.size, code: '', deps: {} };
  mods.set(file, m);
  let code = fs.readFileSync(file, 'utf8');
  code = code.replace(/require\((['"])([^'"]+)\1\)/g, (all, q, req) => {
    const target = resolve(file, req);
    const id = add(target);
    return `__req(${id})`;
  });
  m.code = code;
  return m.id;
}
add(entry);

const license = fs.readFileSync(path.join(nm, 'qrcode', 'license'), 'utf8').trim().replace(/\*\//g, '* /');
let out = `/*! qrcode ${JSON.parse(fs.readFileSync(path.join(nm, 'qrcode', 'package.json'), 'utf8')).version} (browser) — https://github.com/soldair/node-qrcode\n${license}\n*/\n`;
out += '(function () {\n  var defs = {}, cache = {};\n  function __req(id) { if (cache[id]) return cache[id].exports; var module = cache[id] = { exports: {} }; defs[id](module, module.exports); return module.exports; }\n';
for (const [file, m] of mods) out += `  defs[${m.id}] = function (module, exports) { // ${path.relative(nm, file).replace(/\\/g, '/')}\n${m.code}\n};\n`;
out += '  window.QRCode = __req(0);\n})();\n';

const dest = path.join(__dirname, '..', 'assets', 'js', 'vendor', 'qrcode.js');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, out);
console.log('ok:', mods.size, 'módulos,', Math.round(out.length / 1024), 'KB →', path.relative(process.cwd(), dest));
