const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { unread, bitmap, installTray } = require('../tray');
const home = 'https://teams.cloud.microsoft/';
test('reads only a Teams title counter', () => {
  for(const [title, expected] of [['(7) Teams','7'],[' ( 42 ) Чат','42'],['(99+) Teams','99+'],['(0) Teams',''],['Chat (2025)','']]) assert.equal(unread(home,title),expected);
  assert.equal(unread('https://login.microsoftonline.com/', '(12) Login'),'');
});
test('icon pixels contain distinct counts capped at 99+', () => {
  assert.equal(bitmap('').length,4096); assert.notDeepEqual(bitmap(''),bitmap('1'));
  assert.notDeepEqual(bitmap('8'),bitmap('9')); assert.deepEqual(bitmap('100'),bitmap('99+'));
});
test('tray updates without focusing the window and clears after navigation', () => {
  const wc = new EventEmitter(), win = new EventEmitter(), tips=[];
  let url=home, destroyed=false; wc.getURL=()=>url; win.webContents=wc;
  class Tray extends EventEmitter { setContextMenu(){} setImage(){} setToolTip(t){tips.push(t)} destroy(){destroyed=true} }
  installTray({Tray, nativeImage:{createFromBitmap:b=>b}, Menu:{buildFromTemplate:t=>t}},win);
  for(let n of [2,2,1]) wc.emit('page-title-updated',{},'('+n+') Teams');
  url='https://login.live.com'; wc.emit('did-navigate'); wc.emit('page-title-updated',{},'(9) Login');
  assert.deepEqual(tips,['Teams','Teams — непрочитанных: 2','Teams — непрочитанных: 1','Teams']);
  win.emit('closed'); assert.ok(destroyed);
});
