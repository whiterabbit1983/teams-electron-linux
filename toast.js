const path = require('node:path');
function createToast({ BrowserWindow, screen }, open) {
  let current;
  function close() {
    if (current && !current.isDestroyed()) current.destroy();
  }
  function show(count) {
    close();
    const area = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
    const width = Math.min(350, area.width), height = Math.min(108, area.height);
    const win = new BrowserWindow({ width, height, x: area.x + Math.max(0, area.width-width-12), y: area.y+12,
      frame:false, resizable:false, alwaysOnTop:true, skipTaskbar:true, show:false, backgroundColor:'#23243b',
      webPreferences:{sandbox:true, contextIsolation:true, nodeIntegration:false, preload:path.join(__dirname,'toast-preload.js')} });
    current = win;
    const wc = win.webContents;
    wc.setWindowOpenHandler(() => ({ action:'deny' }));
    wc.on('will-navigate', e => e.preventDefault());
    wc.ipc.on('toast-action', (e, action) => {
      if (current !== win || e.senderFrame !== wc.mainFrame) return;
      if (action === 'open') open();
      if (action === 'open' || action === 'dismiss') close();
    });
    let timer;
    win.once('closed', () => { clearTimeout(timer); if (current === win) current = undefined; });
    win.loadFile(path.join(__dirname,'toast.html'), {query:{count:String(count)}}).then(() => {
      if (current !== win) return;
      win.showInactive(); timer = setTimeout(close, 8000);
    }).catch(() => { if (current === win) close(); });
    return win;
  }
  return {show, close};
}
module.exports = { createToast };
