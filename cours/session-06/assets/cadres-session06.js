/* Adapter la hauteur de chaque illustration à son contenu, y compris sur mobile. */
(() => {
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || !event.data) return;
    if (!['session6-height', 'session06-animation-height'].includes(event.data.type)) return;
    const height = Number(event.data.height);
    if (!Number.isFinite(height) || height < 200 || height > 3000) return;
    document.querySelectorAll('iframe.session6-animation').forEach(frame => {
      if (frame.contentWindow === event.source) frame.style.height = Math.ceil(height + 12) + 'px';
    });
  });
})();
