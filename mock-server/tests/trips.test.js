import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check, newApp, PHOTO, signIn, TAPPED, withDefect } from './helpers.js';

const CHECKS = '/api/mobile/vehicle-checks';
const tapped = { tapped_at: TAPPED };
const vehicle = async (s) => (await s.get('/api/mobile/trips')).body.vehicle;

test('all OK releases the vehicle', async () => {
  const s = await signIn(newApp());
  const res = await s.post(CHECKS, check());
  assert.equal(res.status, 200);
  assert.equal(res.body.vehicle.status, 'released');
  assert.equal((await vehicle(s)).last_odometer_km, 48262);
});

test('a normal defect still releases, a critical one puts the vehicle on hold', async () => {
  const a = await signIn(newApp());
  assert.equal((await a.post(CHECKS, withDefect(false))).body.vehicle.status, 'released');
  const b = await signIn(newApp());
  assert.equal((await b.post(CHECKS, withDefect(true))).body.vehicle.status, 'on_hold');
});

test('an incomplete check gives 422', async () => {
  const s = await signIn(newApp());
  const same = check().items.map((i) => ({ ...i, name: 'Oil' }));
  for (const bad of [
    { items: check().items.slice(1) },
    { items: same },
    { items: undefined },
    { odometer_photo: '' },
    { odometer_km: 48209 },
    { odometer_km: 'abc' },
    { type: 'other' },
    { plate: 'XXX 0000' },
    { tapped_at: 'not a date' },
  ]) {
    assert.equal((await s.post(CHECKS, check(bad))).status, 422, JSON.stringify(bad).slice(0, 60));
  }
  assert.equal((await vehicle(s)).status, 'check_needed');
});

test('a second check on the same day gives 409', async () => {
  const s = await signIn(newApp());
  await s.post(CHECKS, check());
  assert.equal((await s.post(CHECKS, check())).status, 409);
});

test("yesterday's check does not release the vehicle today", async () => {
  const s = await signIn(newApp());
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  assert.equal((await s.post(CHECKS, check({ tapped_at: yesterday }))).status, 200);
  assert.equal((await vehicle(s)).status, 'check_needed');
});

test('the return check needs the morning check first, and is done once', async () => {
  const s = await signIn(newApp());
  const back = check({ type: 'post_trip', odometer_km: 48300 });
  assert.equal((await s.post(CHECKS, back)).status, 403);
  await s.post(CHECKS, check());
  assert.equal((await s.post(CHECKS, { ...back, odometer_km: 48000 })).status, 422);
  const res = await s.post(CHECKS, back);
  assert.equal(res.status, 200);
  assert.equal(res.body.vehicle.returned, true);
  assert.equal(res.body.vehicle.last_odometer_km, 48300);
  assert.equal((await s.post(CHECKS, back)).status, 409);
});

test('acknowledge or decline before the vehicle is released gives 403', async () => {
  const s = await signIn(newApp());
  assert.equal((await s.post('/api/mobile/trips/1/acknowledge', tapped)).status, 403);
  assert.equal((await s.post('/api/mobile/trips/1/decline', tapped)).status, 403);
});

test('acknowledge makes the trip ready, once', async () => {
  const s = await signIn(newApp());
  await s.post(CHECKS, check());
  const res = await s.post('/api/mobile/trips/1/acknowledge', tapped);
  assert.equal(res.body.status, 'ready');
  assert.equal((await s.post('/api/mobile/trips/1/acknowledge', tapped)).status, 409);
  assert.equal((await s.post('/api/mobile/trips/1/decline', tapped)).status, 422);
  assert.equal((await s.post('/api/mobile/trips/99/acknowledge', tapped)).status, 404);
});

test('decline takes the trip off the list', async () => {
  const s = await signIn(newApp());
  await s.post(CHECKS, check());
  assert.equal((await s.post('/api/mobile/trips/2/decline', tapped)).status, 200);
  const { trips } = (await s.get('/api/mobile/trips')).body;
  assert.deepEqual(trips.map((t) => t.id), [1, 3]);
  assert.equal((await s.post('/api/mobile/trips/2/decline', tapped)).status, 409);
});

test('an incident gets a number; sending it twice saves it once', async () => {
  const s = await signIn(newApp());
  const incident = {
    request_id: 'a1', type: 'delay', description: 'Road closed', photos: [PHOTO], trip_id: 1, location: null, ...tapped,
  };
  const res = await s.post('/api/mobile/incidents', incident);
  assert.equal(res.status, 200);
  assert.match(res.body.incident_no, /^INC-\d{8}-0118$/);
  assert.equal((await s.post('/api/mobile/incidents', incident)).status, 409);
  for (const bad of [{ type: 'party' }, { description: ' ' }, { photos: [1, 2, 3, 4] }, { request_id: '' }]) {
    assert.equal((await s.post('/api/mobile/incidents', { ...incident, request_id: 'b2', ...bad })).status, 422);
  }
});

test('only drivers can use the driver calls', async () => {
  const chris = await signIn(newApp(), { email: 'chris@example.com', password: 'demo1234' });
  assert.equal((await chris.get('/api/mobile/trips')).status, 403);
  assert.equal((await chris.post(CHECKS, check())).status, 403);
  assert.equal((await chris.post('/api/delivery-run', {})).status, 403);
  assert.equal((await chris.post('/api/pickup-updater/accept', {})).status, 403);
});
