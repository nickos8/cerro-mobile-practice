import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check, newApp, onTheRoad, PHOTO, signIn, TAPPED } from './helpers.js';

const accept = (id, changes = {}) => ({
  booking_trn_id: id, actual_datetime: TAPPED, released_by_type: 'Released by Shipper', released_by: 'Contact Five',
  photo: PHOTO, signature: PHOTO, remarks: '', tapped_at: TAPPED, ...changes,
});
const fail = (id, changes = {}) => ({
  booking_trn_id: id, reason: 'Cargo not ready', remarks: 'Come back later', photo: null, signature: null,
  signed_by: '', tapped_at: TAPPED, ...changes,
});
const delivered = (id, changes = {}) => ({
  hwb_id: id, result: 'delivered', received_by_type: 'Received by Consignee', received_by: 'Contact One',
  photo: PHOTO, signature: PHOTO, signed_by: 'Contact One', location: null, reason: '', remarks: '', ...changes,
});
const notDelivered = (id, changes = {}) => ({
  hwb_id: id, result: 'failed', reason: 'Refused by consignee', remarks: 'Wrong item', photo: null, signature: null, ...changes,
});
const run = (results, dm = 1) => ({ delivery_manifest_id: dm, results, tapped_at: TAPPED });
const ACCEPT = '/api/pickup-updater/accept';
const FAIL = '/api/pickup-updater/failed';
const DELIVER = '/api/delivery-run';

test('accept works from a first and a second attempt', async () => {
  const s = await onTheRoad();
  for (const id of [3, 5]) {
    const { status, body } = await s.post(ACCEPT, accept(id));
    assert.equal(status, 200);
    assert.equal(body.status, 'Accepted by courier');
    const last = body.history.at(-1);
    assert.equal(last.at, TAPPED);
    assert.equal(last.source, 'mobile');
    assert.equal(last.by, 'Alex Sample');
  }
});

test('accept without its proof gives 422', async () => {
  const s = await onTheRoad();
  for (const field of ['released_by_type', 'released_by', 'photo', 'signature']) {
    assert.equal((await s.post(ACCEPT, accept(3, { [field]: '' }))).status, 422, field);
  }
});

test('fail needs a reason and remarks, not a photo', async () => {
  const s = await onTheRoad();
  assert.equal((await s.post(FAIL, fail(3, { reason: '' }))).status, 422);
  assert.equal((await s.post(FAIL, fail(3, { remarks: '  ' }))).status, 422);
  const { body } = await s.post(FAIL, fail(3));
  assert.equal(body.status, 'Failed');
  assert.match(body.history.at(-1).remarks, /Cargo not ready.*Come back later/);
});

test('a second result gives 409 and changes nothing', async () => {
  const s = await onTheRoad();
  const { body } = await s.post(ACCEPT, accept(3));
  const again = await s.post(FAIL, fail(3));
  assert.equal(again.status, 409);
  assert.equal(again.body.message, 'Already inputted');
  assert.equal((await s.get('/api/booking-trns/3')).body.history.length, body.history.length);
});

test('a trip that is not acknowledged gives 403, an unknown record 404', async () => {
  const s = await signIn(newApp());
  await s.post('/api/mobile/vehicle-checks', check());
  assert.equal((await s.post(ACCEPT, accept(3))).status, 403);
  assert.equal((await s.post(DELIVER, run([delivered(1)]))).status, 403);
  assert.equal((await s.post(ACCEPT, accept(999))).status, 404);
  assert.equal((await s.post(DELIVER, run([delivered(1)], 99))).status, 404);
});

test('the first result starts the trip, the last one completes it', async () => {
  const s = await onTheRoad();
  assert.equal((await s.trip()).status, 'ready');
  await s.post(ACCEPT, accept(3));
  assert.equal((await s.trip()).status, 'in_progress');
  for (const id of [4, 5, 6, 7]) await s.post(ACCEPT, accept(id));
  await s.post(FAIL, fail(8));
  await s.post(DELIVER, run([delivered(1), notDelivered(2)]));
  assert.equal((await s.trip()).status, 'in_progress');
  await s.post(DELIVER, run([delivered(6)]));
  assert.equal((await s.trip()).status, 'completed');
});

test('delivered and failed deliveries both record the attempt first', async () => {
  const s = await onTheRoad();
  const { body } = await s.post(DELIVER, run([delivered(1), notDelivered(2)]));
  assert.deepEqual(body.hwbs[0].history.slice(-2).map((h) => h.status), ['Delivery attempt', 'Delivery Successful']);
  assert.deepEqual(body.hwbs[1].history.slice(-2).map((h) => h.status), ['Delivery attempt', 'Failed Delivery']);
});

test('a delivery without its proof or reason gives 422', async () => {
  const s = await onTheRoad();
  for (const field of ['received_by_type', 'received_by', 'photo', 'signature']) {
    assert.equal((await s.post(DELIVER, run([delivered(1, { [field]: '' })]))).status, 422, field);
  }
  assert.equal((await s.post(DELIVER, run([notDelivered(1, { reason: '' })]))).status, 422);
  assert.equal((await s.post(DELIVER, run([notDelivered(1, { remarks: '' })]))).status, 422);
  assert.equal((await s.post(DELIVER, run([delivered(1, { result: 'maybe' })]))).status, 422);
  assert.equal((await s.post(DELIVER, run([]))).status, 422);
  assert.equal((await s.post(DELIVER, run([delivered(1), delivered(1)]))).status, 422);
});

test('one bad result in a call saves none of them', async () => {
  const s = await onTheRoad();
  assert.equal((await s.post(DELIVER, run([delivered(1), delivered(2, { photo: '' })]))).status, 422);
  assert.equal((await s.get('/api/mobile/hwbs/1')).body.status, 'Received at Destination');
  await s.post(DELIVER, run([delivered(1)]));
  assert.equal((await s.post(DELIVER, run([delivered(1), delivered(2)]))).status, 409);
  assert.equal((await s.get('/api/mobile/hwbs/2')).body.status, 'Received at Destination');
});

test('the proof is kept with the record, but left out of the trip list', async () => {
  const s = await onTheRoad();
  await s.post(DELIVER, run([delivered(1)]));
  assert.equal((await s.get('/api/mobile/hwbs/1')).body.proof.signature, PHOTO);
  assert.equal((await s.trip()).delivery_manifests[0].hwbs[0].proof, undefined);
});
