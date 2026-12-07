const { createToast } = require('./toast');
const { messageAlerts } = require('./message-alerts');
const { trusted } = require('./policy');

// Teams Web prefixes its window title with (N). Do not count individual
// notifications: calls, mentions and messages read on other devices would drift.
function unread(url, title) {
  const match = trusted(url, false) && /^\s*\(\s*(\d{1,9})(\+?)\s*\)/u.exec(title);
  return match && Number(match[1]) ? String(Number(match[1])) + match[2] : '';
}
const glyph = ['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];
// NativeImage's Linux bitmap is BGRA. Use a high-contrast, opaque badge
// inside the icon rather than relying on desktop-specific badge APIs.
function bitmap(count) {
  const size = 32, buf = Buffer.alloc(size * size * 4);
  function rect(x,y,w,h,r,g,b) {
    for (let j=y; j<y+h; j++) for (let i=x; i<x+w; i++) {
      const p = 4*(size*j+i); buf[p]=b; buf[p+1]=g; buf[p+2]=r; buf[p+3]=255;
    }
  }
  rect(1,2,27,27,83,75,171); rect(5,6,16,4,255,255,255); rect(11,10,4,13,255,255,255);
  if (count) {
    const label = parseInt(count,10)>99 || count === '99+' ? '99+' : count;
    const width=label.length*8+2, x=size-width;
    rect(x,18,width,14,180,22,44);
    [...label].forEach((ch,k) => {
      const bits = ch==='+' ? '000010111010000' : glyph[Number(ch)];
      [...bits].forEach((bit,n) => { if(bit==='1') rect(x+2+k*8+n%3*2,20+Math.floor(n/3)*2,2,2,255,255,255); });
    });
  }
  return buf;
}
function installTray(electron, win) {
  const { Tray, nativeImage, Menu, app } = electron;
  const icon = count => nativeImage.createFromBitmap(bitmap(count), { width:32, height:32 });
  const tray = new Tray(icon(''));
  const show = () => { if (!win.isDestroyed()) { if(win.isMinimized()) win.restore(); win.show(); win.focus(); } };
  const popup = createToast(electron, show);
  const alerts = messageAlerts(popup);
  tray.setContextMenu(Menu.buildFromTemplate([
    {label:'Открыть Teams', click:show},
    {label:'Проверить всплывающее уведомление', click:()=>popup.show('')},
    {label:'Всплывающие уведомления', type:'checkbox', checked:true, click:item=>alerts.setEnabled(item.checked)},
    {label:'Выход',click:() => app.quit()}
  ]));
  tray.on('click',show);
  const wc = win.webContents;
  let last, loaded = false;
  function update(title) {
    const count = unread(wc.getURL(), title);
    if (loaded && trusted(wc.getURL(), false)) alerts.update(count);
    if(count === last) return;
    last=count;
    tray.setImage(icon(count));
    tray.setToolTip(count ? `Teams — непрочитанных: ${count}` : 'Teams');
  }
  wc.on('page-title-updated', (_,title) => update(title));
  wc.on('did-navigate', () => { loaded = false; alerts.reset(); update(''); });
  wc.on('did-finish-load', () => { loaded = true; update(wc.getTitle()); });
  win.once('closed', () => { alerts.reset(); tray.destroy(); });
  update('');
}
module.exports = { unread, bitmap, installTray };
