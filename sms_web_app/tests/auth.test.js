const assert = require('node:assert/strict');
const { test } = require('node:test');
const { normalizeUserRole, getUserPermissions, hasPermission } = require('../auth');

test('normalizes admin role correctly', () => {
  assert.equal(normalizeUserRole('Admin'), 'Admin');
  assert.equal(normalizeUserRole('User'), 'User');
  assert.equal(normalizeUserRole('Viewer'), 'Viewer');
});

test('grants permissions from role and explicit permissions', () => {
  const user = { role: 'Viewer', permissions: ['dashboard.view'] };
  assert.deepEqual(getUserPermissions(user), ['dashboard.view', 'config.view', 'users.view', 'audit.view']);
  assert.equal(hasPermission(user, 'dashboard.view'), true);
  assert.equal(hasPermission(user, 'config.manage'), false);
});
