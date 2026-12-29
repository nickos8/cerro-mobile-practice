import { stop } from './check.js';

const OPEN = ['For pickup first attempt', 'For pickup second attempt', 'Received at Destination'];

// Open = the driver still has to pick it up or deliver it.
export const isOpen = (record) => OPEN.includes(record.status);

export function tripRecords({ trns, hwbs }, trip) {
  const pick = (list, ids) => ids.map((id) => list.find((record) => record.id === id));
  return [
    ...trip.pickup_manifests.flatMap((pm) => pick(trns, pm.trn_ids)),
    ...trip.delivery_manifests.flatMap((dm) => pick(hwbs, dm.hwb_ids)),
  ];
}

export function mustBeAcknowledged(trip) {
  if (!['ready', 'in_progress'].includes(trip?.status)) stop(403, 'Acknowledge the trip first');
}

// The first result starts the trip and the last one completes it.
export function updateProgress(data, trip) {
  trip.status = tripRecords(data, trip).some(isOpen) ? 'in_progress' : 'completed';
}
