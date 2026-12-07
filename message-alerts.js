// An additional generic alert for Teams sessions that update the unread
// title but do not send a web notification. Never read or store chat text.
function messageAlerts(Notification, open) {
  let previous, active, enabled = true;
  function close() {
    const old = active; active = undefined;
    if (old) old.close();
  }
  function reset() { previous = undefined; close(); }
  function update(count) {
    const current = parseInt(count, 10) || 0;
    const increase = previous !== undefined && current > previous;
    previous = current;
    if (!current) close();
    if (!increase || !enabled || !Notification.isSupported()) return;
    close();
    const n = new Notification({ title: 'Microsoft Teams', body: 'Новые сообщения. Непрочитанных: ' + count });
    active = n;
    n.on('click', open);
    n.once('close', () => { if (active === n) active = undefined; });
    n.show();
  }
  return { update, reset, setEnabled(value) { enabled = value; if (!enabled) close(); } };
}
module.exports = { messageAlerts };
