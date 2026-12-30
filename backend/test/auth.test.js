import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../src/models/User.js';
import { generateToken, verifyToken } from '../src/utils/jwt.js';
import { protect } from '../src/middleware/auth.middleware.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { loginUser } from '../src/services/auth.service.js';

test('User validates required fields, normalizes email and hides passwordHash', async () => {
  const user = new User({ name: 'Test', email: ' USER@EXAMPLE.COM ', passwordHash: 'hash' });
  await user.validate();
  assert.equal(user.email, 'user@example.com');
  assert.equal(User.schema.path('passwordHash').options.select, false);
  const invalid = new User({ email: 'bad', passwordHash: '' });
  await assert.rejects(invalid.validate());
});

test('bcrypt hash verifies password without exposing it in JSON', async () => {
  const hash = await bcrypt.hash('CorrectHorse7', 4);
  assert.notEqual(hash, 'CorrectHorse7');
  assert.equal(await bcrypt.compare('CorrectHorse7', hash), true);
  assert.equal(await bcrypt.compare('wrong', hash), false);
  const user = new User({ name: 'Test', email: 'a@b.com', passwordHash: hash });
  assert.equal(JSON.stringify(user).includes(hash), false);
  assert.equal(Object.hasOwn(user.toJSON(), 'passwordHash'), false);
  assert.equal(Object.hasOwn(user.toObject(), 'passwordHash'), false);
  assert.equal(user.passwordHash, hash, 'the in-memory document retains the hash for authentication');
});

test('login explicitly selects passwordHash and returns only safe user data', async () => {
  const originalFindOne = User.findOne;
  const originalSecret = process.env.JWT_SECRET;
  const passwordHash = await bcrypt.hash('CorrectHorse7', 4);
  const storedUser = {
    _id: '507f1f77bcf86cd799439011',
    name: 'Test User',
    email: 'user@example.com',
    role: 'user',
    passwordHash,
  };
  let filter;
  let selection;

  process.env.JWT_SECRET = 'test-only-secret';
  User.findOne = (query) => {
    filter = query;
    return {
      select(fields) {
        selection = fields;
        return Promise.resolve(storedUser);
      },
    };
  };

  try {
    const result = await loginUser({ email: ' USER@EXAMPLE.COM ', password: 'CorrectHorse7' });
    assert.deepEqual(filter, { email: 'user@example.com' });
    assert.equal(selection, '+passwordHash');
    assert.deepEqual(result.user, {
      id: storedUser._id,
      name: storedUser.name,
      email: storedUser.email,
      role: storedUser.role,
    });
    assert.equal(Object.hasOwn(result.user, 'passwordHash'), false);
    assert.equal(verifyToken(result.token).id, storedUser._id);
  } finally {
    User.findOne = originalFindOne;
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
  }
});

test('JWT verifies, rejects malformed and expired tokens', () => {
  process.env.JWT_SECRET = 'test-only-secret';
  const token = generateToken({ _id: '507f1f77bcf86cd799439011', role: 'user' });
  assert.deepEqual(Object.keys(verifyToken(token)).filter((key) => ['id', 'role'].includes(key)), ['id', 'role']);
  assert.throws(() => verifyToken('bad.token.value'));
  assert.throws(() => verifyToken(jwt.sign({ id: 'x' }, process.env.JWT_SECRET, { expiresIn: -1 })));
});

test('protect sets exactly id and role and rejects missing/invalid bearer', () => {
  process.env.JWT_SECRET = 'test-only-secret';
  const req = { headers: { authorization: `Bearer ${generateToken({ id: '507f1f77bcf86cd799439011', role: 'user' })}` } };
  let nextError;
  protect(req, {}, (error) => { nextError = error; });
  assert.equal(nextError, undefined);
  assert.deepEqual(req.user, { id: '507f1f77bcf86cd799439011', role: 'user' });
  assert.deepEqual(Object.keys(req.user).sort(), ['id', 'role']);
  protect({ headers: {} }, {}, (error) => { nextError = error; });
  assert.equal(nextError.statusCode, 401);
});

test('error handler maps duplicate email race to 409', () => {
  let status; let body;
  const res = { status(code) { status = code; return this; }, json(value) { body = value; return this; } };
  errorHandler({ code: 11000, keyPattern: { email: 1 }, message: 'duplicate' }, {}, res, () => {});
  assert.equal(status, 409);
  assert.equal(body.message, 'Email is already registered.');
});
