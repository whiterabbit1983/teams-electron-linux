const electron = require('electron');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createToast } = require('../toast');
electron.app.whenReady().then(async () => {
  let opened = false;
  const popup = createToast(electron, () => { opened = true; });
  const win = popup.show('12'); await once(win, 'show');
  assert.equal(await win.webContents.executeJavaScript("document.querySelector('#detail').textContent"), 'Непрочитанных: 12');
  const closed = once(win, 'closed'); win.webContents.executeJavaScript("document.querySelector('#open').click()").catch(()=>{});
  await closed; assert.ok(opened); electron.app.exit(0);
}).catch(e => { console.error(e); electron.app.exit(1); });
