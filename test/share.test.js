const test = require('node:test');
const assert = require('node:assert/strict');
const { installScreenShare } = require('../screen-share');
const origin = 'https://teams.microsoft.com';
function fixture(pick) {
  const frame = { origin }, wc = { isDestroyed: () => false, getURL: () => origin };
  const request = { frame, securityOrigin: origin, userGesture: true, videoRequested: true };
  let handle, scans = 0;
  installScreenShare({ setDisplayMediaRequestHandler: h => handle = h }, {
    desktopCapturer: { getSources: async () => { scans++; return [{ id: 'screen:0' }, { id: 'window:1' }]; } },
    webContents: { fromFrame: () => wc }, BrowserWindow: { fromWebContents: () => ({ isDestroyed: () => false }) }
  }, () => pick(frame));
  return { request, run: () => new Promise(resolve => handle(request, resolve)), scans: () => scans };
}
test('shares only selected source, without loopback audio', async () => {
  assert.deepEqual(await fixture(() => 'window:1').run(), { video: { id: 'window:1' } });
});
test('dismissal, stale source and detached frame deny capture', async () => {
  for (const pick of [() => null, () => 'missing', f => { f.detached = true; return 'screen:0'; }]) assert.deepEqual(await fixture(pick).run(), {});
});
test('rejects unauthorized requests before enumerating windows', async () => {
  for (const change of [{ userGesture: false }, { securityOrigin: 'https://login.live.com' }, { frame: null }, { videoRequested: false }]) {
    const f = fixture(() => 'screen:0'); Object.assign(f.request, change); assert.deepEqual(await f.run(), {}); assert.equal(f.scans(), 0);
  }
});
