import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { test } from 'node:test';
import request from 'supertest';
import { STATUSES } from '../../src/constants/statuses.js';
import { buildSeed } from '../seed/seed.js';
import { createApp } from '../src/app.js';
import { newApp, newDataFile, signIn } from './helpers.js';

const seed = buildSeed('2027-01-01');
const last = (list) => list[list.length - 1];

test('trips gives 3 trips and a vehicle that still needs its check', async () => {
  const { get } = await signIn(newApp());
  const { status, body } = await get('/api/mobile/trips');
  assert.equal(status, 200);
  assert.equal(body.trips.length, 3);
  assert.equal(body.vehicle.status, 'check_needed');
  assert.deepEqual(body.week.pickups, { done: 18, total: 25 });
});

test('a trip carries its full TNs and HWBs', async () => {
  const { get } = await signIn(newApp());
  const [today] = (await get('/api/mobile/trips')).body.trips;
  assert.deepEqual(today.pickup_manifests.map((m) => m.trns.length), [4, 2]);
  assert.deepEqual(today.delivery_manifests.map((m) => m.hwbs.length), [3]);
  assert.ok(today.pickup_manifests[0].trns[0].shipper);
});

test('dates follow the given day, also across a new year', () => {
  assert.deepEqual(seed.trips.map((t) => t.date), ['2027-01-01', '2027-01-02', '2026-12-31']);
  assert.equal(seed.trips[0].trip_no, 'TRP-20270101-0031');
});

test('record ids and numbers are unique', () => {
  for (const [list, no] of [[seed.trns, 'trn_no'], [seed.hwbs, 'hwb_no'], [seed.trips, 'trip_no']]) {
    assert.equal(new Set(list.map((r) => r.id)).size, list.length);
    assert.equal(new Set(list.map((r) => r[no])).size, list.length);
  }
});

test('histories use real status names, run in order and end at the current status', () => {
  assert.equal(STATUSES.length, 14);
  for (const record of [...seed.trns, ...seed.hwbs]) {
    assert.equal(record.history[0].status, 'Initiated');
    assert.equal(last(record.history).status, record.status);
    record.history.forEach((h) => assert.ok(STATUSES.includes(h.status), h.status));
    const times = record.history.map((h) => h.at);
    assert.deepEqual(times, times.toSorted());
  }
});

test("every HWB's history says when the HWB was created", () => {
  seed.hwbs.forEach((h) => assert.ok(h.history.some((e) => e.remarks === 'HWB created')));
});

test('one TN is on its second attempt, after an earlier failure', () => {
  const second = seed.trns.filter((t) => t.status === 'For pickup second attempt');
  assert.equal(second.length, 1);
  assert.ok(second[0].history.some((h) => h.status === 'Failed'));
});

test('history of one TN and one HWB; an unknown one gives 404', async () => {
  const { get } = await signIn(newApp());
  assert.equal((await get(`/api/booking-trns/${seed.trns[0].id}`)).body.history[0].status, 'Initiated');
  assert.equal((await get(`/api/mobile/hwbs/${seed.hwbs[0].id}`)).body.history[0].status, 'Initiated');
  assert.equal((await get('/api/booking-trns/999999')).status, 404);
  assert.equal((await get('/api/mobile/hwbs/999999')).status, 404);
});

test('the data calls need a token', async () => {
  const app = newApp();
  for (const path of ['/api/mobile/trips', '/api/booking-trns/1', '/api/mobile/hwbs/1']) {
    assert.equal((await request(app).get(path)).status, 401);
  }
  assert.equal((await request(app).post('/api/mock/reset')).status, 401);
});

test('restart: a new server on the same file accepts the old token', async () => {
  const dataFile = newDataFile();
  const { body } = await request(createApp({ dataFile })).post('/api/login').send({ email: 'alex.sample@example.com', password: 'demo1234' });
  const res = await request(createApp({ dataFile })).get('/api/user').set('Authorization', `Bearer ${body.token}`);
  assert.equal(res.status, 200);
});

test('a damaged data file loads the seed instead of crashing', async () => {
  const dataFile = newDataFile();
  writeFileSync(dataFile, '{"trips": [');
  const { get } = await signIn(createApp({ dataFile }));
  assert.equal((await get('/api/mobile/trips')).body.trips.length, 3);
});

test('reset puts the seed back and keeps you signed in', async () => {
  const dataFile = newDataFile();
  await signIn(createApp({ dataFile }));
  const changed = JSON.parse(readFileSync(dataFile, 'utf8'));
  changed.trips.pop();
  writeFileSync(dataFile, JSON.stringify(changed));

  const { get, post } = await signIn(createApp({ dataFile }));
  assert.equal((await get('/api/mobile/trips')).body.trips.length, 2);
  assert.deepEqual((await post('/api/mock/reset')).body, { ok: true });
  assert.equal((await get('/api/mobile/trips')).body.trips.length, 3);
});
