import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import { newApp, signIn } from './helpers.js';

test('test data replaces the trips only while it is chosen', async () => {
  const app = newApp();
  const s = await signIn(app);
  const trips = async () => (await s.get('/api/mobile/trips')).body.trips;
  const before = await trips();

  const keys = (trip) => Object.keys(trip).sort();
  for (const [set, count] of [['worst', 4], ['empty', 0], ['one', 1], ['many', 61]]) {
    await request(app).get(`/mock/${set}`).expect(302);
    const shown = await trips();
    assert.equal(shown.length, count, set);
    shown.forEach((t) => assert.deepEqual(keys(t), keys(before[0]), set));
  }

  await request(app).get('/mock/demo').expect(302);
  assert.deepEqual(await trips(), before);
});
