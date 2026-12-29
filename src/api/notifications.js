import { usePrefs } from '../store/prefs';
import { tripTime } from '../utils/dates';
import { useTrips } from './trips';

// The list is worked out from the trips and the vehicle, so the server needs no extra call.
export function useNotifications() {
  const { vehicle, trips, announcements } = useTrips();
  const readNotes = usePrefs((s) => s.readNotes);

  const notes = [];
  const today = new Date().toDateString();
  if (vehicle?.status === 'check_needed') {
    notes.push({ id: `check-${today}`, kind: 'Vehicle check', title: 'Vehicle check needed before you start', text: `${vehicle.plate} · BLOWBAGETS and mileage`, href: '/driver/vehicle-check' });
  } else if (vehicle?.status === 'on_hold') {
    notes.push({ id: `hold-${today}`, kind: 'Vehicle check', title: 'Vehicle on hold', text: `${vehicle.plate} · wait for a replacement vehicle` });
  } else if (vehicle) {
    notes.push({ id: `key-${today}`, kind: 'Vehicle check', title: 'Pre-trip check verified · key released', text: `${vehicle.plate} · verified by Dana Dispatch`, href: '/driver/trips' });
  }
  for (const trip of trips.filter((t) => t.status === 'for_acknowledgement')) {
    notes.push({
      id: `trip-${trip.trip_no}`, kind: 'New trip', title: 'New trip assigned · acknowledge',
      text: `${trip.trip_no} · ${trip.route_name} · ${tripTime(trip)}`,
      href: vehicle?.status === 'released' ? '/driver/trips' : undefined,
    });
  }
  notes.push(...announcements.map(({ id, kind, title, text, at }) => ({ id, kind, title, text, at })));

  const list = notes.map((n) => ({ ...n, unread: !readNotes.includes(n.id) }));
  const markRead = (ids) => usePrefs.getState().change({ readNotes: [...new Set([...readNotes, ...ids])].slice(-200) });
  return { list, unread: list.filter((n) => n.unread).length, markRead };
}
