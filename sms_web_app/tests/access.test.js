const assert = require('node:assert/strict');
const { test } = require('node:test');
const { routeRequiresAuthentication } = require('../access');

test('allows public reads like config without a session', () => {
  assert.equal(routeRequiresAuthentication('GET', '/api/config'), false);
  assert.equal(routeRequiresAuthentication('GET', '/api/health'), false);
});

test('keeps protected routes behind authentication', () => {
  assert.equal(routeRequiresAuthentication('GET', '/api/status'), true);
  assert.equal(routeRequiresAuthentication('POST', '/api/auth/login'), false);
});
