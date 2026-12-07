// Offline integration: a trusted synthetic page, real Chromium getDisplayMedia
// and Xvfb screen, with a deterministic selection instead of a human click.
const electron = require('electron');
const { installScreenShare } = require('../screen-share');
const { app, BrowserWindow, session } = electron;
// Xvfb is a software framebuffer; do not race GPU initialization.
app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const ses = session.defaultSession;
  ses.protocol.handle('https', () => new Response('<title>Teams capture fixture</title><body style="background:green">Capture fixture</body>', { headers: { 'content-type': 'text/html' } }));
  installScreenShare(ses, electron, (_, sources) => (sources.find(s => s.name === 'Teams capture fixture') ?? sources.find(s => s.id.startsWith('screen:')))?.id);
  const win = new BrowserWindow({ webPreferences: { sandbox: true } });
  await win.loadURL(require('../policy').HOME);
  const size = await win.webContents.executeJavaScript(
    '(' + (async () => {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      try {
        const video = document.createElement('video'); video.muted = true; video.srcObject = stream;
        await video.play(); await new Promise(resolve => video.requestVideoFrameCallback(resolve));
        return [video.videoWidth, video.videoHeight];
      } finally { stream.getTracks().forEach(t => t.stop()); }
    }).toString() + ')()', true);
  if (!size.every(n => n > 0)) throw new Error('Empty frame');
  console.log('Captured X11 frame:', size); app.exit(0);
}).catch(e => { console.error(e); app.exit(1); });
