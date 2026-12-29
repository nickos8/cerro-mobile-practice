import { Router } from 'express';
import { hasText, stop, tappedAt } from '../check.js';
import { compact, dateText } from '../dates.js';

const TYPES = ['breakdown', 'accident', 'damage', 'delay', 'failed', 'other'];

export function incidentRoutes(store) {
  const router = Router();

  // GUESS: invented path and fields
  router.post('/mobile/incidents', (req, res) => {
    const { incidents } = store.data;
    const { request_id, type, description, photos, trip_id, location } = req.body ?? {};
    const tapped_at = tappedAt(req.body);

    // The phone makes this id, so a retry after a lost answer doesn't report it twice.
    if (!hasText(request_id)) stop(422, 'request_id is missing');
    if (incidents.some((i) => i.request_id === request_id)) stop(409, 'Already inputted');
    if (!TYPES.includes(type)) stop(422, 'Pick the type of incident');
    if (!hasText(description)) stop(422, 'Say what happened');
    if (!Array.isArray(photos) || photos.length > 3) stop(422, 'Add up to 3 photos');

    const number = String(118 + incidents.length).padStart(4, '0');
    const incident = {
      request_id, incident_no: `INC-${compact(dateText(new Date(tapped_at)))}-${number}`,
      type, description, photos, trip_id, location, tapped_at, by: req.user.name, status: 'open',
    };
    incidents.push(incident);
    store.save();
    res.json({ incident_no: incident.incident_no });
  });

  return router;
}
