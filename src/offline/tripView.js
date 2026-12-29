// Pure helpers that turn the server's trips into what the screens show. No imports, so easy to test.

const PICKUP_KINDS = ['pickup_accept', 'pickup_failed'];
// The same list as the server's. Only these can still be picked up or delivered.
const OPEN = ['For pickup first attempt', 'For pickup second attempt', 'Received at Destination'];
const GOOD = ['Accepted by courier', 'Accepted to warehouse', 'Delivery Successful'];
const BAD = ['Failed', 'Failed Delivery'];

export const isOpen = (record) => OPEN.includes(record.status);
export const isFailed = (record) => BAD.includes(record.status);
export const isDone = (record) => GOOD.includes(record.status) || isFailed(record);

// Shows updates that are saved on the phone but not on the server yet.
export function withWaiting(trips, items) {
  const waiting = items.filter((i) => i.state === 'waiting');
  const has = (key, ...kinds) => waiting.some((i) => i.key === key && kinds.includes(i.kind));
  const mark = (records, prefix, kinds) =>
    records.map((r) => (has(`${prefix}:${r.id}`, ...kinds) ? { ...r, waiting: true } : r));

  return trips
    .filter((t) => !has(`trip:${t.id}`, 'decline'))
    .map((t) => ({
      ...t,
      status: has(`trip:${t.id}`, 'acknowledge') ? 'ready' : t.status,
      pickup_manifests: t.pickup_manifests.map((m) => ({ ...m, trns: mark(m.trns, 'trn', PICKUP_KINDS) })),
      delivery_manifests: t.delivery_manifests.map((m) => ({ ...m, hwbs: mark(m.hwbs, 'hwb', ['delivery']) })),
    }));
}

// PMs and DMs in one shape, so the screens are built once for both.
export function manifestsOf(trip, type) {
  const pickups = trip.pickup_manifests.map(({ id, pm_no, area, trns }) => ({
    type: 'pickup', id, no: pm_no, area, records: trns,
  }));
  const deliveries = trip.delivery_manifests.map(({ id, dm_no, area, hwbs }) => ({
    type: 'delivery', id, no: dm_no, area, records: hwbs,
  }));
  return [...pickups, ...deliveries].filter((m) => !type || m.type === type);
}

export function progress(records) {
  return {
    done: records.filter(isDone).length,
    failed: records.filter(isFailed).length,
    total: records.length,
  };
}

// Finds the TN or HWB that belongs to a scanned or typed code.
export function findByCode(trips, code) {
  const wanted = code.trim().toUpperCase();
  for (const manifest of trips.flatMap((t) => manifestsOf(t))) {
    const record = manifest.records.find((r) => [r.trn_no, r.hwb_no].includes(wanted));
    if (record) return { type: manifest.type, manifestId: manifest.id, recordId: record.id };
  }
  return null;
}
