import { Router } from 'express';
import { TEST_SETS } from '../../seed/worstCase.js';
import { stop, tappedAt } from '../check.js';
import { today } from '../dates.js';
import { vehicleToday } from './vehicleChecks.js';

// GUESS: invented paths and fields. Trips don't exist on the web yet.
export function tripRoutes(store) {
  const router = Router();

  router.get('/mobile/trips', (req, res) => {
    const { data } = store;
    const trips = store.testSet
      ? TEST_SETS[store.testSet](today())
      : data.trips.filter((t) => t.status !== 'declined').map((t) => fullTrip(data, t));
    res.json({ vehicle: vehicleToday(data), week: data.week, announcements: data.announcements, trips });
  });

  router.post('/mobile/trips/:id/acknowledge', (req, res) => {
    const trip = findTrip(req);
    if (trip.status !== 'for_acknowledgement') stop(409, 'Already inputted');
    mustBeReleased();
    answer(trip, 'ready', req);
    res.json(fullTrip(store.data, trip));
  });

  router.post('/mobile/trips/:id/decline', (req, res) => {
    const trip = findTrip(req);
    if (trip.status === 'declined') stop(409, 'Already inputted');
    if (trip.status !== 'for_acknowledgement') stop(422, 'You already acknowledged this trip');
    mustBeReleased();
    answer(trip, 'declined', req);
    res.json(fullTrip(store.data, trip));
  });

  function findTrip(req) {
    return store.data.trips.find((t) => t.id === Number(req.params.id)) ?? stop(404, 'Trip not found');
  }
  function mustBeReleased() {
    if (vehicleToday(store.data).status !== 'released') stop(403, 'Do your vehicle check first');
  }
  function answer(trip, status, req) {
    trip.answered_at = tappedAt(req.body);
    trip.status = status;
    store.save();
  }

  return router;
}

// Trips are stored with only the ids of their TNs and HWBs. The app gets the full records,
// without the photos and signatures, which would make the answer very big.
function fullTrip({ trns, hwbs }, trip) {
  const pick = (list, ids) =>
    ids.map((id) => {
      const { proof, ...record } = list.find((r) => r.id === id);
      return record;
    });
  return {
    ...trip,
    pickup_manifests: trip.pickup_manifests.map(({ trn_ids, ...pm }) => ({ ...pm, trns: pick(trns, trn_ids) })),
    delivery_manifests: trip.delivery_manifests.map(({ hwb_ids, ...dm }) => ({ ...dm, hwbs: pick(hwbs, hwb_ids) })),
  };
}
