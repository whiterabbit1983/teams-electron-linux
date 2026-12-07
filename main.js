if (process.platform !== 'linux') {
  console.error('This app only runs on Linux.');
  process.exit(1);
}
const electron = require('electron');
const { app, BrowserWindow, dialog, shell, session, Menu } = electron;
const { installScreenShare, pickSource } = require('./screen-share');
const { installTray } = require('./tray');
const { HOME, trusted } = require('./policy');
const smoke = process.argv.includes('--smoke-test');
const prefs = { sandbox: true, contextIsolation: true, nodeIntegration: false, webviewTag: false };
async function external(raw) {
  let u;
  try { u = new URL(raw); } catch { return; }
  if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password) return;
  const { response } = await dialog.showMessageBox({ type: 'question', message: 'Open this link in your browser?', detail: u.href, buttons: ['Cancel', 'Open'], defaultId: 0, cancelId: 0 });
  if (response === 1) await shell.openExternal(u.href);
}
app.on('web-contents-created', (_, wc) => {
  for (const event of ['will-navigate', 'will-redirect']) {
    wc.on(event, e => {
      if (e.isMainFrame && !trusted(e.url)) {
        e.preventDefault();
        if (event === 'will-navigate') external(e.url).catch(console.error);
      }
    });
  }
  wc.setWindowOpenHandler(({ url }) => {
    if (trusted(url)) return { action: 'allow', overrideBrowserWindowOptions: { webPreferences: prefs } };
    external(url).catch(console.error);
    return { action: 'deny' };
  });
});
app.whenReady().then(async () => {
  const ses = session.defaultSession;
  ses.setUserAgent(ses.getUserAgent().split(' ').filter(x => !x.startsWith('Electron/') && !x.startsWith('teams-electron-linux/')).join(' '));
  installScreenShare(ses, electron, (owner, sources) => pickSource(Menu, owner, sources));
  const allowed = (wc, permission, origin) => !!wc && trusted(wc.getURL(), false) && trusted(origin, false) && ['display-capture', 'media', 'notifications', 'fullscreen'].includes(permission);
  ses.setPermissionCheckHandler((wc, p, origin) => (!wc && p === 'notifications' && trusted(origin, false)) || allowed(wc, p, origin));
  ses.setPermissionRequestHandler((wc, p, cb, details) => cb(allowed(wc, p, details.requestingUrl)));
  const win = new BrowserWindow({ width: 1200, height: 800, title: 'Teams for Linux', autoHideMenuBar: true, webPreferences: prefs });
  installTray(electron, win);
  if (smoke) { await win.loadURL('about:blank'); app.quit(); return; }
  while (!win.isDestroyed()) {
    try { await win.loadURL(HOME); break; } catch {
      if (win.isDestroyed()) break;
      const r = await dialog.showMessageBox(win, { message: 'Cannot load Microsoft Teams. Check your connection.', buttons: ['Retry', 'Quit'], cancelId: 1 });
      if (r.response === 1) { app.quit(); break; }
    }
  }
}).catch(err => { console.error(err); app.exit(1); });
app.on('window-all-closed', () => app.quit());
