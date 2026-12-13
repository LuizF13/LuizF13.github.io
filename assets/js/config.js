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
  app: 'leve',                    // qual app o botão de baixar leva: 'leve', 'ilha' ou 'barra'
  etiqueta: 'Prévia de lançamento',
  titulo: 'Vem novidade por aí',
  texto: 'Uma versão nova está chegando. Marque na agenda!',
  tituloDepois: 'Já chegou!',
  textoDepois: 'A versão nova está no ar. Baixe agora, é grátis.'
};

// Repositórios do GitHub de cada app (de onde vêm as versões e os instaladores).
window.APPS = {
  leve: { repo: 'LuizF13/leve', nome: 'Leve', artigo: 'o' },
  ilha: { repo: 'LuizF13/ilha', nome: 'Ilha', artigo: 'a' },
  barra: { repo: 'LuizF13/barra', nome: 'Barra', artigo: 'a' }
};
