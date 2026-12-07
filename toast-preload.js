const { ipcRenderer } = require('electron');
window.addEventListener('DOMContentLoaded', () => {
  const count = new URLSearchParams(location.search).get('count');
  document.getElementById('detail').textContent = count ? 'Непрочитанных: ' + count : 'Проверка уведомлений';
  for (const action of ['open','dismiss']) document.getElementById(action).onclick = () => ipcRenderer.send('toast-action', action);
  window.addEventListener('keydown', e => { if (e.key === 'Escape') ipcRenderer.send('toast-action','dismiss'); });
});
