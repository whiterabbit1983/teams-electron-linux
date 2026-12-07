const test = require('node:test');
const assert = require('node:assert/strict');
const { messageAlerts } = require('../message-alerts');
test('popup follows unread increases and respects mute and reset', () => {
  const shown = []; let closed = 0;
  const alerts = messageAlerts({ show: n => shown.push(n), close: () => closed++ });
  for (const n of ['7','7','5','6','6']) alerts.update(n);
  assert.deepEqual(shown, ['6']); alerts.update(''); assert.equal(closed, 1);
  alerts.setEnabled(false); alerts.update('8'); alerts.setEnabled(true); alerts.update('8');
  alerts.reset(); alerts.update('10'); alerts.update('11'); assert.deepEqual(shown, ['6','11']);
});
