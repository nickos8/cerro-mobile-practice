import { submitUpdate } from './submitUpdate';

// GUESS: all field names. The prototype has no pickup time, so the time of the tap is used.
export const acceptPickup = ({ trnId, releasedByType, releasedBy, photo, signature, remarks }) =>
  submitUpdate({
    kind: 'pickup_accept',
    key: `trn:${trnId}`,
    path: '/api/pickup-updater/accept',
    body: {
      booking_trn_id: trnId,
      actual_datetime: new Date().toISOString(),
      released_by_type: releasedByType,
      released_by: releasedBy,
      photo,
      signature,
      remarks,
    },
  });

export const failPickup = ({ trnId, reason, remarks, photo, signature, signedBy }) =>
  submitUpdate({
    kind: 'pickup_failed',
    key: `trn:${trnId}`,
    path: '/api/pickup-updater/failed',
    body: { booking_trn_id: trnId, reason, remarks, photo, signature, signed_by: signedBy },
  });
