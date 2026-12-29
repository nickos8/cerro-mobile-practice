import { Router } from 'express';
import { addHistory, hasText, stop, tappedAt } from '../check.js';
import { isOpen, mustBeAcknowledged, updateProgress } from '../tripRules.js';

// The paths are the web's. GUESS: all field names.
export function pickupRoutes(store) {
  const router = Router();

  // Checks in this order: does it exist, does it have a result, may you do it now.
  function open(req) {
    const { trns, trips } = store.data;
    const id = Number(req.body?.booking_trn_id);
    const trn = trns.find((t) => t.id === id) ?? stop(404, 'TN not found');
    if (!isOpen(trn)) stop(409, 'Already inputted');
    const trip = trips.find((t) => t.pickup_manifests.some((pm) => pm.trn_ids.includes(id)));
    mustBeAcknowledged(trip);
    return { trn, trip, at: tappedAt(req.body), by: req.user.name };
  }

  function finish(res, trn, trip, proof) {
    trn.proof = proof;
    updateProgress(store.data, trip);
    store.save();
    res.json(trn);
  }

  router.post('/pickup-updater/accept', (req, res) => {
    const { trn, trip, at, by } = open(req);
    const { released_by_type, released_by, photo, signature, remarks, actual_datetime } = req.body;
    if (![released_by_type, released_by].every(hasText)) stop(422, 'Say who released the cargo');
    if (!hasText(photo)) stop(422, 'Take a photo of the cargo');
    if (!hasText(signature)) stop(422, 'Ask the shipper to sign');

    addHistory(trn, 'Accepted by courier', { at, by, remarks: `${released_by_type}: ${released_by}` });
    finish(res, trn, trip, { photo, signature, signed_by: released_by, remarks, actual_datetime });
  });

  router.post('/pickup-updater/failed', (req, res) => {
    const { trn, trip, at, by } = open(req);
    const { reason, remarks, photo, signature, signed_by } = req.body;
    if (![reason, remarks].every(hasText)) stop(422, 'Give a reason and remarks');

    addHistory(trn, 'Failed', { at, by, remarks: `${reason}. ${remarks.trim()}` });
    finish(res, trn, trip, { photo, signature, signed_by, remarks });
  });

  return router;
}
