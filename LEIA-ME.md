# Site da Família Leve

O site do Leve, da Ilha e da Barra. É HTML, CSS e JavaScript simples (sem instalar nada), feito para o GitHub Pages.

## Ver no computador

```powershell
node scripts/serve.js
```

Depois abra http://localhost:5173 no navegador.

## Onde mexer

- `index.html`: os textos de todas as seções.
- `assets/css/site.css`: cores, tamanhos e animações.
- `assets/js/config.js`: **prévia de lançamento** (contagem regressiva) e os repositórios dos apps.
- `assets/js/site.js`: menu, versões mais novas (API do GitHub) e a contagem.
- `assets/js/leve-demo.js`, `ilha-demo.js`, `barra-demo.js`, `glass.js`: as demonstrações animadas.
- `demo-ilha/`: a **Ilha de verdade** (os arquivos `island.*`, `players.js` e `icons.js` são cópias de `../ilha/renderer`).
  O `mock.js` troca o Windows por dados de exemplo (Spotify, Discord, Claude, arquivos, QR) e não toca som nenhum.
  Quando sair versão nova da Ilha, rode `node scripts/sync-ilha.js` para copiar de novo.
- `assets/js/ilha-site.js`: os botões do site que mexem na Ilha (abas, cores, grudar, demonstração).
- `assets/img/`: ícones dos apps (copiados de `build/icon.png` de cada app) e o papel de parede das telas.

## Baixar sempre a versão mais nova

Os botões perguntam ao GitHub, na hora, qual é o instalador mais novo de cada app (Releases → Latest)
e apontam direto para o arquivo `...-Setup-<versão>.exe`. Não precisa mudar nada no site quando sair versão nova.
Se o GitHub não responder, o botão abre a página do último Release.

## Ligar a prévia de lançamento

Abra `assets/js/config.js`, troque `mostrar: false` por `mostrar: true` e coloque a data, por exemplo
`data: '2027-01-20T19:00:00-03:00'`. Para testar antes, abra o site com `?lancamento=2027-01-20T19:00` no fim do endereço.

## Publicar no GitHub Pages

1. Crie o repositório público (sugestão: `LuizF13.github.io`, que vira https://luizf13.github.io, ou `site`, que vira https://luizf13.github.io/site).
2. Envie o código (`git push`).
3. No GitHub: Settings → Pages → Branch `main`, pasta `/ (root)` → Save.

## Refazer ícones e papel de parede (só se mudar)

```powershell
node scripts/build-icons.js
```

```powershell
node scripts/build-wallpaper.js
```

Licença MIT (veja `LICENSE.txt`).
