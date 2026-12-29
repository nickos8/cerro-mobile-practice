import { submitUpdate } from './submitUpdate';

// GUESS: all field names. request_id lets the server notice a report it already has.
export function reportIncident({ requestId, type, description, photos, tripId, location }) {
  return submitUpdate({
    kind: 'incident',
    key: `incident:${requestId}`,
    path: '/api/mobile/incidents',
    body: { request_id: requestId, type, description, photos, trip_id: tripId, location },
  });
}
