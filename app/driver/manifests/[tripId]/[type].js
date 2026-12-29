import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { RefreshControl, Text } from 'react-native';
import { useTrips } from '../../../../src/api/trips';
import { ProgressCard } from '../../../../src/components/ProgressCard';
import { Screen } from '../../../../src/components/Screen';
import { Tabs } from '../../../../src/components/Tabs';
import { TYPES } from '../../../../src/constants/manifestTypes';
import { manifestsOf, progress } from '../../../../src/offline/tripView';

function badgeOf({ done, failed, total }) {
  if (!total) return { label: 'No stops yet', tone: 'gray' };
  if (done < total) return done ? { label: 'In progress', tone: 'teal' } : { label: 'Ready', tone: 'gray' };
  return failed ? { label: `${failed} failed`, tone: 'red' } : { label: 'Done', tone: 'gray' };
}

// The PMs or the DMs of one trip.
export default function Manifests() {
  const { tripId, type } = useLocalSearchParams();
  const router = useRouter();
  const { trips, refetch } = useTrips();
  const [tab, setTab] = useState(null);

  const trip = trips.find((t) => t.id === Number(tripId));
  const all = trip ? manifestsOf(trip, type).map((m) => ({ ...m, ...progress(m.records) })) : [];
  const finished = (m) => m.total > 0 && m.done === m.total;
  const pending = all.filter((m) => !finished(m));
  const completed = all.filter(finished);
  const current = tab ?? (pending.length ? 'pending' : 'completed');
  const shown = current === 'pending' ? pending : completed;

  return (
    <Screen title={TYPES[type].title} subtitle={trip?.trip_no} refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} />}>
      <Tabs value={current} onChange={setTab} options={[{ id: 'pending', label: `Pending · ${pending.length}` }, { id: 'completed', label: `Completed · ${completed.length}` }]} />
      {shown.map((m) => (
        <ProgressCard
          key={m.id}
          title={m.no}
          subtitle={m.area}
          badge={badgeOf(m)}
          done={m.done}
          failed={m.failed}
          total={m.total}
          unit={TYPES[type].unit}
          active={m.done > 0 && m.done < m.total}
          onPress={() => router.push({ pathname: '/driver/manifest/[type]/[id]', params: { type, id: m.id } })}
        />
      ))}
      {shown.length === 0 ? <Text className="py-10 text-center font-barlow text-base text-muted">Nothing here.</Text> : null}
    </Screen>
  );
}
