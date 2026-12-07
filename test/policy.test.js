const test = require('node:test');
const assert = require('node:assert/strict');
const { HOME, trusted } = require('../policy');
test('Teams and Microsoft sign-in navigation', () => {
  assert.equal(HOME, 'https://teams.cloud.microsoft/');
  for (const url of [HOME, 'https://teams.microsoft.com', 'https://login.microsoftonline.com/common']) assert.ok(trusted(url));
  assert.equal(trusted('https://login.live.com', false), false);
});
test('rejects spoofed, privileged and insecure URLs', () => {
  for (const url of ['https://teams.microsoft.com.evil.example', 'https://evil.example@teams.microsoft.com', 'http://teams.microsoft.com', 'file:///etc/passwd', 'javascript:alert(1)', 'https://teams.microsoft.com:8080', '']) assert.equal(trusted(url), false);
});
