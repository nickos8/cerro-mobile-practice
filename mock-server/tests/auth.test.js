import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import { alex, newApp, signIn } from './helpers.js';

test('correct login gives a token and the roles', async () => {
  const res = await request(newApp()).post('/api/login').send(alex);
  assert.equal(res.status, 200);
  assert.ok(res.body.token);
  assert.deepEqual(res.body.user.roles, ['driver', 'dispatcher', 'warehouse']);
  assert.equal(res.body.user.password, undefined);
});

test('email ignores capitals', async () => {
  const res = await request(newApp())
    .post('/api/login')
    .send({ ...alex, email: 'Alex.Sample@Example.com' });
  assert.equal(res.status, 200);
});

test('wrong password gives 401 and a message', async () => {
  const res = await request(newApp()).post('/api/login').send({ ...alex, password: 'nope' });
  assert.equal(res.status, 401);
  assert.equal(res.body.message, 'Wrong email or password');
});

test('login without a body gives 401, not a crash', async () => {
  const res = await request(newApp()).post('/api/login');
  assert.equal(res.status, 401);
});

test('GET /api/user needs a valid token', async () => {
  const app = newApp();
  assert.equal((await request(app).get('/api/user')).status, 401);
  assert.equal((await request(app).get('/api/user').set('Authorization', 'Bearer wrong')).status, 401);

  const { body } = await request(app).post('/api/login').send(alex);
  const res = await request(app).get('/api/user').set('Authorization', `Bearer ${body.token}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.email, alex.email);
  assert.equal(res.body.password, undefined);
});

test('the customer and manager accounts have their own role', async () => {
  const app = newApp();
  const chris = await signIn(app, { email: 'chris@example.com', password: 'demo1234' });
  const morgan = await signIn(app, { email: 'morgan@example.com', password: 'demo1234' });
  assert.deepEqual(chris.user.roles, ['customer']);
  assert.deepEqual(morgan.user.roles, ['management']);
});
