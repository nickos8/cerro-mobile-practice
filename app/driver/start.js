import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import Check from 'lucide-react-native/icons/check';
import CloudOff from 'lucide-react-native/icons/cloud-off';
import { ActivityIndicator, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { queryClient } from '../../src/api/queryClient';
import { loadTrips, savedTrips } from '../../src/api/trips';
import { Button } from '../../src/components/Button';
import { STATUSES } from '../../src/constants/statuses';
import { TYPES } from '../../src/constants/manifestTypes';
import { manifestsOf } from '../../src/offline/tripView';
import { ON_BRAND } from '../../src/theme';

const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const recordsOf = (data, type) => data.trips.flatMap((t) => manifestsOf(t, type)).flatMap((m) => m.records);

// What the phone has now, compared with what it had before (null on the first sign-in).
function whatChanged(before, now) {
  if (!before) {
    const reasons = TYPES.pickup.reasons.length + TYPES.delivery.reasons.length;
    return [
      ['My assigned trips', count(now.trips.length, 'trip')],
      ['My assigned pickups', count(recordsOf(now, 'pickup').length, 'stop')],
      ['My assigned deliveries', count(recordsOf(now, 'delivery').length, 'drop')],
      ['Status and reason lists', `${STATUSES.length + reasons} entries`],
    ];
  }
  const isNew = (list, old, key) => list.filter((x) => !old.some((y) => y[key] === x[key])).length;
  const all = (data) => [...recordsOf(data, 'pickup'), ...recordsOf(data, 'delivery')];
  const old = new Map(all(before).map((r) => [r.trn_no, r]));
  const changed = all(now).filter((r) => old.has(r.trn_no) && (old.get(r.trn_no).status !== r.status || old.get(r.trn_no).address !== r.address));
  return [
    ['New trips', String(isNew(now.trips, before.trips, 'trip_no'))],
    ['Changed stops and addresses', String(changed.length)],
    ['New announcements', String(isNew(now.announcements, before.announcements, 'id'))],
  ];
}

// Shown when the driver opens the app: gets the newest data and keeps it on the phone.
export default function DriverStart() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [before] = useState(savedTrips);
  const [state, setState] = useState({ step: 'loading', rows: [] });

  async function load() {
    setState({ step: 'loading', rows: [] });
    try {
      const now = await loadTrips();
      queryClient.setQueryData(['trips'], now);
      setState({ step: 'done', rows: whatChanged(before, now) });
    } catch (error) {
      setState({ step: error.response ? 'error' : 'offline', rows: [] });
    }
  }
  useEffect(() => {
    load();
  }, []);

  const busy = state.step === 'loading';
  const text = {
    loading: before ? ['Checking for updates', 'This takes a moment.'] : ['Preparing offline data', 'Keep the app open and stay connected.'],
    done: before
      ? ['Up to date', 'You have the newest trips.']
      : ['Ready for offline use', "Your pickups and deliveries work without signal. Updates sync when you're back online."],
    offline: before
      ? ["You're offline", 'You can work with the data saved on this phone.']
      : ["Can't reach the server", 'The first time, the app needs a connection to get your trips.'],
    error: ["Your trips didn't load", 'Try again in a moment.'],
  }[state.step];
  const mayContinue = state.step === 'done' || (state.step === 'offline' && before);

  return (
    <View className="flex-1 overflow-hidden bg-brand px-6" style={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}>
      <View pointerEvents="none" className="absolute -left-24 top-24 h-72 w-72 rounded-full border-[28px] border-white/20" />
      <View pointerEvents="none" className="absolute -right-24 top-80 h-60 w-60 rounded-full bg-white/20" />

      <View className="flex-1 items-center justify-center gap-1">
        <Text className="font-barlow-bold text-5xl text-onbrand">Cerro</Text>
        <Text className="font-barlow-bold text-sm tracking-[4px] text-onbrand">DRIVER</Text>
      </View>

      <View className="gap-4">
        <View accessibilityLiveRegion="polite" className="flex-row items-center gap-3">
          {busy ? <ActivityIndicator color={ON_BRAND} /> : state.step === 'done' ? <Check size={24} color={ON_BRAND} /> : <CloudOff size={24} color={ON_BRAND} />}
          <View className="flex-1">
            <Text className="font-barlow-bold text-xl text-onbrand">{text[0]}</Text>
            <Text className="font-barlow text-sm text-onbrand">{text[1]}</Text>
          </View>
        </View>

        {state.rows.length > 0 ? (
          <View className="rounded-xl bg-white/40 px-4 py-2">
            {state.rows.map(([name, value]) => (
              <View key={name} className="min-h-9 flex-row items-center gap-3">
                <Check size={16} color={ON_BRAND} />
                <Text className="flex-1 font-barlow-bold text-[15px] text-onbrand">{name}</Text>
                <Text className="font-barlow text-sm text-onbrand">{value}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {mayContinue ? <Button title="Continue" variant="outline" onPress={() => router.replace('/driver')} /> : null}
        {!busy && !mayContinue ? <Button title="Try again" variant="outline" onPress={load} /> : null}
      </View>
    </View>
  );
}
