// Use offline pages and the real X11 clipboard, not a Teams account.
const { app, BrowserWindow, session, clipboard } = require('electron');
const assert = require('node:assert/strict');
const { installPermissions } = require('../permissions');
const { HOME } = require('../policy');
app.whenReady().then(async () => {
  const ses = session.defaultSession;
  installPermissions(ses);
  ses.protocol.handle('https', () => new Response('<p>Текст из чата</p>', { headers: { 'content-type':'text/html; charset=utf-8' } }));
  const win = new BrowserWindow({ webPreferences: { sandbox:true } });
  await win.loadURL(HOME); win.focus();
  const wc = win.webContents;
  await wc.executeJavaScript("navigator.clipboard.writeText('Сообщение Teams')", true);
  assert.equal(await clipboard.readText(), 'Сообщение Teams');
  await wc.executeJavaScript("getSelection().selectAllChildren(document.querySelector('p'))");
  wc.copy();
  for (let i=0; i<50 && await clipboard.readText() !== 'Текст из чата'; i++) await new Promise(r=>setTimeout(r,20));
  assert.equal(await clipboard.readText(), 'Текст из чата');
  const denied = code => wc.executeJavaScript(code + ".then(()=>false,e=>e.name==='NotAllowedError')", true);
  assert.ok(await denied('navigator.clipboard.readText()'));
  await win.loadURL('https://login.live.com/');
  assert.ok(await denied("navigator.clipboard.writeText('not allowed')"));
  app.exit(0);
}).catch(e => { console.error(e); app.exit(1); });
