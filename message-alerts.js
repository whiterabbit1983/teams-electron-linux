// Use the Teams unread count, never the contents of a chat.
function messageAlerts(popup) {
  let previous, enabled = true;
  function reset() { previous = undefined; popup.close(); }
  function update(count) {
    const current = parseInt(count, 10) || 0;
    const increase = previous !== undefined && current > previous;
    previous = current;
    if (!current) popup.close();
    else if (increase && enabled) popup.show(count);
  }
  return { update, reset, setEnabled(value) { enabled = value; if (!enabled) popup.close(); } };
}
module.exports = { messageAlerts };
