# Site da Família Leve

O site do Leve (launcher e loja de apps) e da Ilha (ilha dinâmica). A Barra saiu do site por enquanto (ainda em ajustes); o código dela continua no histórico do git. É HTML, CSS e JavaScript simples (sem instalar nada), feito para o GitHub Pages.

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
- `assets/js/leve-demo.js`: a janela do Leve que se usa sozinha.
- `assets/js/store.js`: a lista de apps da loja, lida na hora de `LuizF13/leve/catalog/catalog.json` (cópia de reserva em `assets/catalog.json`).
- `scripts/build-og.js`: gera `assets/img/og.jpg`, a imagem que aparece quando alguém compartilha o link.
- `demo-ilha/`: a **Ilha de verdade** (os arquivos `island.*`, `players.js` e `icons.js` são cópias de `../ilha/renderer`).
  O `mock.js` troca o Windows por dados de exemplo (Spotify, Discord, Claude, arquivos, QR) e não toca som nenhum.
  Quando sair versão nova da Ilha, rode `node scripts/sync-ilha.js` para copiar de novo (ele pega sempre a última versão lançada, pela tag do git).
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

## Apoiar o projeto (Pix, cartão) e suporte: arquivo `apoio.json`

O site, a Ilha e o Leve leem o mesmo arquivo: https://luizf13.github.io/apoio.json
Para mudar, abra `apoio.json` no GitHub (repositório LuizF13.github.io), clique no lápis, edite e clique em "Commit changes".

```json
{
  "pix": { "chave": "SUA-CHAVE-ALEATORIA", "nome": "Seu Nome", "cidade": "Sua Cidade" },
  "links": [
    { "titulo": "Cartão, PayPal e outras moedas", "descricao": "Pelo Ko-fi", "url": "https://ko-fi.com/seuusuario" }
  ],
  "suporte": { "email": "seu-email@exemplo.com", "pagina": "" }
}
```

- `pix.chave`: use uma **chave aleatória** (não use CPF nem telefone, porque fica pública). Vazia = o Pix não aparece.
- `nome`: até 25 letras. `cidade`: até 15 letras.
- `links`: só endereços que começam com `https://`. Pode ter vários.
- `suporte.email`: opcional. Sem e-mail, aparece só "Relatar problema" no GitHub.
- Sem Pix e sem links, a parte "Apoiar o projeto" fica escondida no site e nos apps (o Suporte continua). Para esconder mesmo com Pix preenchido, acrescente `"apoiar": false`.
- Os apps guardam o arquivo por 10 minutos; o site lê na hora.

## Idiomas

O site está em Português (Brasil), English, Español, Français, Deutsch e Italiano (bandeirinhas no topo).
O texto em português fica no `index.html`; as traduções ficam em `assets/js/i18n-dict.js`.
Mudou um texto em português? Mude também a mesma linha no `i18n-dict.js` (senão aquele texto fica em português nos outros idiomas).
Para testar um idioma: abra o site com `?lang=en` (ou es, fr, de, it, pt) no fim do endereço.

## Seu nome e seus links (topo e rodapé)

Em `assets/js/config.js`:
- `DONO`: o nome que aparece em "Ideia e direção" (hoje `LuizF13`).
- `LINKS`: seus links. Para acrescentar um, copie uma linha e troque `tipo`, `nome` e `url` (sempre com `https://`).
  Tipos com ícone próprio: `discord` e `github`; os outros usam um ícone de link.
