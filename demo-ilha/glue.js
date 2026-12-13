// Liga a Ilha (código de verdade, carregado antes deste arquivo) ao site:
// os botões de fora abrem abas, e a ilha conta para o site o que está mostrando.
(function () {
  'use strict';
  // Ajuste só do site: na Ilha 1.1.6, ao trocar de um app para outro (Discord → Claude) o botão
  // "Silenciar ..." continuava com o nome do app anterior. Aqui ele é refeito quando o app muda.
  if (typeof renderAudioPane === 'function') {
    var origAudioPane = renderAudioPane;
    renderAudioPane = function (s) { // eslint-disable-line no-global-assign
      var b = document.getElementById('aMute');
      if (s && b.dataset.app !== s.id) { b.dataset.app = s.id; b.dataset.state = ''; }
      return origAudioPane(s);
    };
  }
  function toParent(msg) { try { parent.postMessage(Object.assign({ from: 'ilha-demo' }, msg), '*'); } catch (e) { /* sem pai */ } }
  window.addEventListener('message', function (e) {
    var m = e.data || {};
    if (m.to !== 'ilha-demo') return;
    if (m.type === 'open') {
      if (typeof setTab === 'function') setTab(m.tab || 'media');
      setMode('expanded');
      scheduleCollapse(m.hold || 8000); // fecha sozinha depois, se o mouse não estiver em cima
    }
    if (m.type === 'collapse' && !island.matches(':hover')) setMode('compact');
    if (m.type === 'music' || m.type === 'apps') {
      var b = document.querySelector('#players button[data-kind="' + m.type + '"]');
      if (b) b.click();
    }
  });
  // Conta para o site em que aba/modo a ilha está (para acender o botão certo lá fora).
  var last = '';
  setInterval(function () {
    var k = mode + '|' + tab;
    if (k !== last) { last = k; toParent({ type: 'state', mode: mode, tab: tab }); }
  }, 250);
  toParent({ type: 'ready' });
})();
