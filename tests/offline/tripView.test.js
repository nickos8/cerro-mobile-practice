import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildSeed } from '../../mock-server/seed/seed.js';
import { findByCode, isDone, isOpen, manifestsOf, progress, withWaiting } from '../../src/offline/tripView.js';

// The seed stores ids; the app gets full records, so build those here.
function trips() {
  const { trips: list, trns, hwbs } = buildSeed('2027-01-01');
  return list.map((t) => ({
    ...t,
    pickup_manifests: t.pickup_manifests.map((m) => ({ ...m, trns: m.trn_ids.map((id) => trns.find((r) => r.id === id)) })),
    delivery_manifests: t.delivery_manifests.map((m) => ({ ...m, hwbs: m.hwb_ids.map((id) => hwbs.find((r) => r.id === id)) })),
  }));
}
const waiting = (kind, key) => ({ kind, key, state: 'waiting' });

test('a waiting acknowledge already shows as ready, a waiting decline is hidden', () => {
  const view = withWaiting(trips(), [waiting('acknowledge', 'trip:1'), waiting('decline', 'trip:2')]);
  assert.deepEqual(view.map((t) => [t.id, t.status]), [[1, 'ready'], [3, 'completed']]);
});

test('a waiting result marks only its own record', () => {
  const [trip] = withWaiting(trips(), [waiting('pickup_accept', 'trn:3'), waiting('delivery', 'hwb:3')]);
  assert.equal(trip.pickup_manifests[0].trns.find((r) => r.id === 3).waiting, true);
  assert.equal(trip.delivery_manifests[0].hwbs.filter((r) => r.waiting).length, 0);
});

test('sent and failed updates change nothing', () => {
  const view = withWaiting(trips(), [{ kind: 'acknowledge', key: 'trip:1', state: 'failed' }]);
  assert.equal(view[0].status, 'for_acknowledgement');
});

test('progress counts finished and failed records', () => {
  const [today, , yesterday] = trips();
  assert.deepEqual(progress(manifestsOf(today).flatMap((m) => m.records)), { done: 0, failed: 0, total: 9 });
  assert.deepEqual(progress(manifestsOf(yesterday).flatMap((m) => m.records)), { done: 3, failed: 1, total: 3 });
});

test('a scanned code finds its TN or HWB, in any letter case', () => {
  const list = trips();
  const tn = list[0].pickup_manifests[1].trns[0];
  const hwb = list[0].delivery_manifests[0].hwbs[2];
  assert.deepEqual(findByCode(list, tn.trn_no.toLowerCase()), { type: 'pickup', manifestId: 2, recordId: tn.id });
  assert.deepEqual(findByCode(list, hwb.hwb_no), { type: 'delivery', manifestId: 1, recordId: hwb.id });
  assert.deepEqual(findByCode(list, hwb.trn_no), { type: 'delivery', manifestId: 1, recordId: hwb.id });
  assert.equal(findByCode(list, 'NOPE'), null);
});

test('only an open TN or HWB can be updated, and one the warehouse took is done', () => {
  const view = (status) => [isOpen({ status }), isDone({ status })];
  assert.deepEqual(view('For pickup second attempt'), [true, false]);
  assert.deepEqual(view('Received at Destination'), [true, false]);
  assert.deepEqual(view('Accepted to warehouse'), [false, true]);
  assert.deepEqual(view('In-Transit'), [false, false]);
});
