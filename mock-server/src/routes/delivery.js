import { Router } from 'express';
import { addHistory, hasText, stop, tappedAt } from '../check.js';
import { isOpen, mustBeAcknowledged, updateProgress } from '../tripRules.js';

function checkResult(r) {
  if (r.result === 'delivered') {
    if (![r.received_by_type, r.received_by].every(hasText)) stop(422, 'Say who received the cargo');
    if (!hasText(r.photo)) stop(422, 'Take a photo of the cargo');
    if (!hasText(r.signature)) stop(422, 'Ask the receiver to sign');
  } else if (r.result === 'failed') {
    if (![r.reason, r.remarks].every(hasText)) stop(422, 'Give a reason and remarks');
  } else {
    stop(422, 'The result must be delivered or failed');
  }
}

export function deliveryRoutes(store) {
  const router = Router();

  // The path is the web's. GUESS: all field names.
  router.post('/delivery-run', (req, res) => {
    const { hwbs, trips } = store.data;
    const { delivery_manifest_id, results } = req.body ?? {};
    const hasManifest = (dm) => dm.id === Number(delivery_manifest_id);
    const trip = trips.find((t) => t.delivery_manifests.some(hasManifest)) ?? stop(404, 'DM not found');
    const manifest = trip.delivery_manifests.find(hasManifest);

    if (!Array.isArray(results) || results.length === 0) stop(422, 'There are no results');
    const ids = results.map((r) => Number(r?.hwb_id));
    if (new Set(ids).size !== ids.length) stop(422, 'The same HWB is in here twice');
    const records = ids.map(
      (id) => (manifest.hwb_ids.includes(id) && hwbs.find((h) => h.id === id)) || stop(404, 'HWB not found')
    );
    if (!records.every(isOpen)) stop(409, 'Already inputted');
    mustBeAcknowledged(trip);

    // Check everything before changing anything, so one bad result saves none of them.
    const at = tappedAt(req.body);
    results.forEach(checkResult);

    results.forEach((r, i) => {
      const by = req.user.name;
      const good = r.result === 'delivered';
      const remarks = good ? `${r.received_by_type}: ${r.received_by}` : `${r.reason}. ${r.remarks.trim()}`;
      addHistory(records[i], 'Delivery attempt', { at, by }); // GUESS: when the web sets this
      addHistory(records[i], good ? 'Delivery Successful' : 'Failed Delivery', { at, by, remarks });
      const { photo, signature, location } = r;
      const signed_by = good ? r.received_by : r.signed_by;
      records[i].proof = { photo, signature, signed_by, location, remarks: r.remarks, at };
    });
    updateProgress(store.data, trip);
    store.save();
    res.json({ hwbs: records });
  });

  return router;
}
