import { useQuery } from '@tanstack/react-query';
import { manifestsOf } from '../offline/tripView';
import { api } from './client';
import { useTrips } from './trips';

const PATHS = { pickup: '/api/booking-trns', delivery: '/api/mobile/hwbs' };

// One TN or HWB with its full history and proof. Without signal it shows what the trip list has.
export function useRecord(type, id) {
  const { trips } = useTrips();
  const saved = trips
    .flatMap((t) => manifestsOf(t, type))
    .flatMap((m) => m.records)
    .find((r) => r.id === Number(id));
  const { data, isPending } = useQuery({
    queryKey: ['record', type, Number(id), saved?.status],
    queryFn: async () => (await api.get(`${PATHS[type]}/${id}`)).data,
  });
  return { record: data ?? saved, waiting: !!saved?.waiting, isPending };
}
