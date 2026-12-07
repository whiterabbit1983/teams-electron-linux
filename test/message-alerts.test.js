const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { messageAlerts } = require('../message-alerts');
test('native banner follows increases, opens Teams and respects mute and reset', () => {
  const shown = []; let clicks = 0;
  class Notification extends EventEmitter {
    static isSupported() { return true; }
    constructor(options) { super(); this.options = options; }
    show() { shown.push(this); }
    close() { this.closed = true; this.emit('close'); }
  }
  const alerts = messageAlerts(Notification, () => clicks++);
  for (const n of ['7','7','5','6','6']) alerts.update(n);
  assert.equal(shown.length, 1); assert.match(shown[0].options.body, /6$/);
  shown[0].emit('click'); assert.equal(clicks, 1);
  alerts.update(''); assert.ok(shown[0].closed);
  alerts.setEnabled(false); alerts.update('8'); alerts.setEnabled(true); alerts.update('8');
  alerts.reset(); alerts.update('10'); assert.equal(shown.length, 1);
  alerts.update('11'); assert.equal(shown.length, 2);
});
