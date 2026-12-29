process.env.JWT_SECRET = 'test-secret';
const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const createApp = require('../src/app');
const { openDb } = require('../src/db');

const api = request(createApp(openDb(':memory:')));
const account = { name: 'Test User', email: 't@example.com', password: 'Password123' };
let auth;

test('signup creates a normal user, ignoring a requested role', async () => {
  const res = await api.post('/api/auth/signup').send({ ...account, role: 'admin' }).expect(201);
  assert.equal(res.body.user.role, 'user');
  await api.post('/api/auth/signup').send(account).expect(409);
  await api.post('/api/auth/signup').send({ email: 'bad' }).expect(400);
});

test('login checks the password', async () => {
  await api.post('/api/auth/login').send({ ...account, password: 'wrong' }).expect(401);
  const res = await api.post('/api/auth/login').send(account).expect(200);
  auth = { Authorization: `Bearer ${res.body.token}` };
});

test('tasks need a token and support create, update, delete', async () => {
  await api.get('/api/tasks').expect(401);
  const { body } = await api.post('/api/tasks').set(auth).send({ title: 'Ship it' }).expect(201);
  const res = await api.patch(`/api/tasks/${body.id}`).set(auth).send({ done: true }).expect(200);
  assert.equal(res.body.done, 1);
  await api.delete(`/api/tasks/${body.id}`).set(auth).expect(204);
});

test('admin route rejects normal users', async () => {
  await api.get('/api/admin/users').set(auth).expect(403);
});
