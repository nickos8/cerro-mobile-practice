import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import Storage from 'expo-sqlite/kv-store';
import { useQueue } from '../offline';
import { withWaiting } from '../offline/tripView';
import { api } from './client';
import { submitUpdate } from './submitUpdate';

const CACHE = 'trips';
const EMPTY = { vehicle: null, week: null, announcements: [], trips: [] };

// The last answer stays on the phone, so the app still opens without signal.
export const savedTrips = () => JSON.parse(Storage.getItemSync(CACHE) ?? 'null');
export const forgetTrips = () => Storage.removeItemSync(CACHE);

export async function loadTrips() {
  const { data } = await api.get('/api/mobile/trips');
  const saved = { ...data, synced_at: new Date().toISOString() };
  Storage.setItemSync(CACHE, JSON.stringify(saved));
  return saved;
}

// The trips as the driver should see them: the server's data plus updates that are still waiting.
export function useTrips() {
  const items = useQueue((s) => s.items);
  const { data, isPending, isFetching, refetch } = useQuery({
    queryKey: ['trips'],
    queryFn: loadTrips,
    initialData: () => savedTrips() ?? undefined,
    initialDataUpdatedAt: 0,
  });
  const trips = useMemo(() => withWaiting(data?.trips ?? [], items), [data, items]);
  return { ...EMPTY, ...data, trips, isPending, isFetching, refetch };
}

export const acknowledgeTrip = (id) =>
  submitUpdate({ kind: 'acknowledge', key: `trip:${id}`, path: `/api/mobile/trips/${id}/acknowledge`, body: {} });

export const declineTrip = (id) =>
  submitUpdate({ kind: 'decline', key: `trip:${id}`, path: `/api/mobile/trips/${id}/decline`, body: {} });
