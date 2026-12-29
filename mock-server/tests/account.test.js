import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import { alex, newApp, signIn } from './helpers.js';

const newUser = { company: 'Demo Shop', name: 'Pat Sample', email: 'Pat@Example.com', mobile: '0900 000 0000', password: 'longenough' };

test('sign up makes a customer account that can sign in', async () => {
  const app = newApp();
  assert.equal((await request(app).post('/api/sign-up').send(newUser)).status, 200);
  const { user } = await signIn(app, { email: 'pat@example.com', password: 'longenough' });
  assert.deepEqual(user.roles, ['customer']);
  assert.equal((await request(app).post('/api/sign-up').send(newUser)).status, 422);
});

test('sign up refuses missing fields and short passwords, and ignores a role', async () => {
  const app = newApp();
  for (const bad of [{ name: '' }, { email: 'nope' }, { password: 'short' }, { company: undefined }]) {
    assert.equal((await request(app).post('/api/sign-up').send({ ...newUser, ...bad })).status, 422);
  }
  await request(app).post('/api/sign-up').send({ ...newUser, roles: ['management'] });
  const { user } = await signIn(app, { email: 'pat@example.com', password: 'longenough' });
  assert.deepEqual(user.roles, ['customer']);
});

test('change password needs the current one; the new one then works', async () => {
  const app = newApp();
  const s = await signIn(app);
  const change = (current_password, new_password) => s.post('/api/change-password', { current_password, new_password });
  assert.equal((await change('wrong', 'brandnew1')).status, 422);
  assert.equal((await change(alex.password, 'short')).status, 422);
  assert.equal((await change(alex.password, 'brandnew1')).status, 200);
  assert.equal((await request(app).post('/api/login').send(alex)).status, 401);
  assert.equal((await request(app).post('/api/login').send({ ...alex, password: 'brandnew1' })).status, 200);
});

test('forgot password never says whether the email exists', async () => {
  const app = newApp();
  const ask = (email) => request(app).post('/api/forgot-password').send({ email });
  const [known, unknown] = [await ask(alex.email), await ask('nobody@example.com')];
  assert.equal(known.status, 200);
  assert.deepEqual(known.body, unknown.body);
});
