const { trusted } = require('./policy');

// Keep selection and authorization in the main process. Never give a page the
// list of local window titles or grant the first source by default.
function installScreenShare(ses, { desktopCapturer, webContents, BrowserWindow }, pick) {
  ses.setDisplayMediaRequestHandler(async (request, callback) => {
    let streams = {};
    try {
      const frame = request.frame;
      if (!frame || !request.userGesture || !request.videoRequested || !trusted(request.securityOrigin, false)) return;
      const wc = webContents.fromFrame(frame);
      const owner = wc && BrowserWindow.fromWebContents(wc);
      const valid = () => owner && !owner.isDestroyed() && !wc.isDestroyed() && request.frame === frame && !frame.detached && trusted(wc.getURL(), false) && trusted(frame.origin, false) && frame.origin === new URL(request.securityOrigin).origin;
      if (!valid()) return;
      const sources = await desktopCapturer.getSources({ types: ['screen', 'window'], thumbnailSize: { width: 0, height: 0 } });
      if (!sources.length || !valid()) return;
      const id = await pick(owner, sources);
      const video = sources.find(s => s.id === id);
      if (video && valid()) streams = { video };
    } catch (error) {
      console.warn('Screen sharing unavailable:', error.message);
    } finally {
      // Electron can throw synchronously while rejecting a video request without a source.
      try { callback(streams); } catch (error) { if (streams.video) console.warn('Capture request ended:', error.message); }
    }
  });
}

// A native, scrollable menu; Escape, dismissal or closing the meeting cancels.
function pickSource(Menu, owner, sources) {
  return new Promise(resolve => {
    let choice = null;
    const closed = () => resolve(null);
    const menu = Menu.buildFromTemplate([
      { label: 'Поделиться экраном или окном', enabled: false },
      ...sources.map(s => ({ label: s.name.replaceAll('&', '&&'), click: () => { choice = s.id; resolve(choice); } })),
      { type: 'separator' }, { label: 'Отмена', click: closed }
    ]);
    owner.once('closed', closed);
    menu.popup({ window: owner, callback: () => { owner.removeListener('closed', closed); setImmediate(() => resolve(choice)); } });
  });
}
module.exports = { installScreenShare, pickSource };
