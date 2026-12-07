const HOME = 'https://teams.cloud.microsoft/';
function trusted(value, auth = true) {
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.port || u.username || u.password) return false;
    return ['teams.microsoft.com', 'teams.cloud.microsoft', 'teams.live.com'].some(h => u.hostname === h || u.hostname.endsWith('.' + h)) ||
      (auth && ['login.microsoftonline.com', 'login.live.com', 'login.microsoft.com', 'account.live.com'].includes(u.hostname));
  } catch { return false; }
}
module.exports = { HOME, trusted };
