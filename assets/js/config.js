// ============================================================================
//  PRÉVIA DE LANÇAMENTO (contagem regressiva)
//  Para ligar: troque  mostrar: false  por  mostrar: true  e coloque a data.
//  A data vai no formato  ANO-MÊS-DIA T HORA:MINUTO  com o fuso de Brasília (-03:00).
//  Exemplo: 20 de janeiro de 2027 às 19h  →  '2027-01-20T19:00:00-03:00'
//  Quando a data chegar, a contagem some e aparece o botão de baixar.
//  (Para testar sem publicar, abra o site com  ?lancamento=2027-01-20T19:00  no fim do endereço.)
// ============================================================================
window.LANCAMENTO = {
  mostrar: false,
  data: '',                       // ex.: '2027-01-20T19:00:00-03:00'
  app: 'leve',                    // qual app o botão de baixar leva: 'leve' ou 'ilha'
  etiqueta: 'Prévia de lançamento',
  titulo: 'Vem novidade por aí',
  texto: 'Uma versão nova está chegando. Marque na agenda!',
  tituloDepois: 'Já chegou!',
  textoDepois: 'A versão nova está no ar. Baixe agora, é grátis.'
};

// Repositórios do GitHub de cada app (de onde vêm as versões e os instaladores).
window.APPS = {
  leve: { repo: 'LuizF13/leve', nome: 'Leve', artigo: 'o' },
  ilha: { repo: 'LuizF13/ilha', nome: 'Ilha', artigo: 'a' }
};

// ============================================================================
//  QUEM FEZ e LINKS do dono do site (aparecem no topo e no rodapé)
//  Para acrescentar um link, copie uma linha e troque tipo, nome e url.
//  Tipos com ícone próprio: discord, github. Qualquer outro tipo usa um ícone de link.
//  suporte: true = aparece também na parte "Suporte" do site.
// ============================================================================
window.DONO = 'LuizF13';            // nome que aparece em "Ideia e direção"
window.LINKS = [
  { tipo: 'discord', nome: 'Discord', url: 'https://discord.com/users/654071717492162570' },
  { tipo: 'discord', nome: 'Servidor no Discord', url: 'https://discord.gg/XPaJKd38kG', suporte: true },
  { tipo: 'github', nome: 'GitHub', url: 'https://github.com/LuizF13' }
];
