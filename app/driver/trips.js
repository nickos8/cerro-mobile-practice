import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, RefreshControl, Text, View } from 'react-native';
import { acknowledgeTrip, declineTrip, useTrips } from '../../src/api/trips';
import { Button } from '../../src/components/Button';
import { ProgressCard } from '../../src/components/ProgressCard';
import { Fact, LinkRow, Rows } from '../../src/components/Row';
import { Screen } from '../../src/components/Screen';
import { Sheet } from '../../src/components/Sheet';
import { Tabs } from '../../src/components/Tabs';
import { manifestsOf, progress } from '../../src/offline/tripView';
import { toast } from '../../src/store/toast';
import { tripTime } from '../../src/utils/dates';
import { count } from '../../src/utils/words';

const BADGES = {
  for_acknowledgement: { label: 'Acknowledge', tone: 'amber' },
  ready: { label: 'Ready', tone: 'gray' },
  in_progress: { label: 'In progress', tone: 'teal' },
  completed: { label: 'Done', tone: 'gray' },
};

const recordsOf = (trip) => manifestsOf(trip).flatMap((m) => m.records);

export default function Trips() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { trips, vehicle, refetch } = useTrips();
  const [tab, setTab] = useState('pending');
  const [openId, setOpenId] = useState(params.open ? Number(params.open) : null);
  const [busy, setBusy] = useState('');

  const pending = trips.filter((t) => t.status !== 'completed');
  const completed = trips.filter((t) => t.status === 'completed');
  const shown = tab === 'pending' ? pending : completed;
  const trip = trips.find((t) => t.id === openId);
  const close = () => setOpenId(null);

  async function answer(name, send, words) {
    setBusy(name);
    const { state, note } = await send(trip.id);
    setBusy('');
    if (state === 'failed') return Alert.alert("That didn't work", note);
    if (name === 'decline') close();
    toast(state === 'waiting' ? `${words}. It's sent when you're back online.` : words);
  }

  function askDecline() {
    Alert.alert("Can't take this trip?", 'It goes back to dispatch.', [
      { text: 'Cancel', style: 'cancel' },
      { text: "Can't take", style: 'destructive', onPress: () => answer('decline', declineTrip, 'Sent back to dispatch') },
    ]);
  }

  function openManifests(type) {
    close();
    router.push({ pathname: '/driver/manifests/[tripId]/[type]', params: { tripId: trip.id, type } });
  }

  return (
    <Screen title="My trips" refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} />}>
      <Tabs
        value={tab}
        onChange={setTab}
        options={[{ id: 'pending', label: `Pending · ${pending.length}` }, { id: 'completed', label: `Completed · ${completed.length}` }]}
      />
      {shown.map((t) => {
        const p = progress(recordsOf(t));
        return (
          <ProgressCard
            key={t.id}
            title={t.route_name}
            subtitle={`${t.trip_no} · ${tripTime(t)}`}
            badge={p.failed && t.status === 'completed' ? { label: `${p.failed} failed`, tone: 'red' } : BADGES[t.status]}
            {...p}
            unit="stop"
            active={t.status === 'in_progress'}
            onPress={() => setOpenId(t.id)}
          />
        );
      })}
      {shown.length === 0 ? <Text className="py-10 text-center font-barlow text-base text-muted">{tab === 'pending' ? 'No trips waiting for you.' : 'No finished trips yet.'}</Text> : null}

      <Sheet open={!!trip} onClose={close} title={trip?.route_name} subtitle={trip && `${trip.trip_no} · ${tripTime(trip)}`}>
        {trip ? (
          <>
            <Rows>
              <Fact label="Stops">{count(recordsOf(trip).length, 'stop')}</Fact>
              <Fact label="Vehicle">{trip.plate}</Fact>
              <Fact label="Helper">{trip.helper}</Fact>
              <Fact label="Assigned by">{trip.assigned_by}</Fact>
            </Rows>
            {trip.status === 'for_acknowledgement' ? (
              <>
                {vehicle?.status !== 'released' ? <Text className="font-barlow text-sm text-muted">Do your vehicle check first.</Text> : null}
                <View className="flex-row gap-3">
                  <Button title="Can't take" variant="outline" onPress={askDecline} loading={busy === 'decline'} disabled={!!busy || vehicle?.status !== 'released'} />
                  <Button title="Acknowledge" className="flex-1" onPress={() => answer('acknowledge', acknowledgeTrip, 'Trip acknowledged')} loading={busy === 'acknowledge'} disabled={!!busy || vehicle?.status !== 'released'} />
                </View>
              </>
            ) : manifestsOf(trip).length === 0 ? (
              <Text className="py-4 text-center font-barlow text-base text-muted">No stops yet.</Text>
            ) : (
              <Rows>
                {['pickup', 'delivery'].map((type) => {
                  const n = manifestsOf(trip, type).length;
                  return n ? <LinkRow key={type} label={type === 'pickup' ? 'Pickup' : 'Delivery'} value={count(n, 'manifest')} onPress={() => openManifests(type)} /> : null;
                })}
              </Rows>
            )}
          </>
        ) : null}
      </Sheet>
    </Screen>
  );
}
