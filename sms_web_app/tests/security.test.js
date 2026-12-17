const assert = require('node:assert/strict');
const { test } = require('node:test');
const { buildSecurityHeaders } = require('../security');

test('adds no-store cache headers for sensitive responses', () => {
  const headers = buildSecurityHeaders({ 'X-Test': '1' });
  assert.equal(headers['Cache-Control'], 'no-store, no-cache, must-revalidate, proxy-revalidate');
  assert.equal(headers.Pragma, 'no-cache');
  assert.equal(headers.Expires, '0');
  assert.equal(headers['X-Test'], '1');
});

test('allows external HTTPS map tiles in the content security policy', () => {
  const headers = buildSecurityHeaders();
  assert.match(headers['Content-Security-Policy'], /img-src 'self' data: https:/);
});
