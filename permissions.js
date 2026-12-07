const { trusted } = require('./policy');
const permissions = new Set(['display-capture', 'media', 'notifications', 'fullscreen', 'clipboard-sanitized-write']);
function installPermissions(ses) {
  const allowed = (wc, p, origin) => !!wc && trusted(wc.getURL(), false) && trusted(origin, false) && permissions.has(p);
  ses.setPermissionCheckHandler((wc, p, origin) => (!wc && p === 'notifications' && trusted(origin, false)) || allowed(wc, p, origin));
  ses.setPermissionRequestHandler((wc, p, cb, details) => cb(allowed(wc, p, details.requestingUrl)));
}
module.exports = { installPermissions };
