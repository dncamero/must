const assert = require('node:assert/strict');
const { test } = require('node:test');
const crypto = require('node:crypto');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(String(password || ''), salt, 120000, 32, 'sha256').toString('hex');
  return `pbkdf2$120000$${salt}$${hash}`;
}

function verifyPassword(password, storedHash) {
  const [scheme, iterations, salt, expected] = String(storedHash || '').split('$');
  if (scheme !== 'pbkdf2' || !iterations || !salt || !expected) return false;
  const actual = crypto.pbkdf2Sync(String(password || ''), salt, Number(iterations), 32, 'sha256').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(actual, 'hex'), Buffer.from(expected, 'hex'));
}

test('password hashing verifies matching plain text', () => {
  const password = 'StrongPassword123!';
  const hash = hashPassword(password);
  assert.equal(verifyPassword(password, hash), true);
});

test('password hashing rejects incorrect plain text', () => {
  const password = 'StrongPassword123!';
  const hash = hashPassword(password);
  assert.equal(verifyPassword('WrongPassword', hash), false);
});
