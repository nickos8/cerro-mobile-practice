import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Bell from 'lucide-react-native/icons/bell';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import CloudOff from 'lucide-react-native/icons/cloud-off';
import KeyRound from 'lucide-react-native/icons/key-round';
import MapPin from 'lucide-react-native/icons/map-pin';
import SquareCheck from 'lucide-react-native/icons/square-check-big';
import TriangleAlert from 'lucide-react-native/icons/triangle-alert';
import Trophy from 'lucide-react-native/icons/trophy';
import Truck from 'lucide-react-native/icons/truck';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTrips } from '../../../src/api/trips';
import { ProgressBar } from '../../../src/components/ProgressCard';
import { useNotifications } from '../../../src/api/notifications';
import { useQueue } from '../../../src/offline';
import { manifestsOf, progress } from '../../../src/offline/tripView';
import { useSession } from '../../../src/store/session';
import { ON_BRAND, useColors } from '../../../src/theme';
import { shortDate, thisWeek } from '../../../src/utils/dates';
import { initials } from '../../../src/utils/names';

const WEEK = [
  ['pickups', 'Pickup', 'stops picked up'],
  ['deliveries', 'Delivery', 'HWBs delivered'],
  ['trips', 'Trips', 'trips completed'],
];

export default function DriverHome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useSession((s) => s.user);
  const { items, online } = useQueue();
  const { vehicle, week, trips, isFetching, refetch } = useTrips();
  const { unread } = useNotifications();

  const waiting = items.filter((i) => i.state === 'waiting');
  const checkWaiting = waiting.some((i) => i.kind === 'vehicle_check');
  const locked = vehicle?.status !== 'released';
  const toAnswer = trips.filter((t) => t.status === 'for_acknowledgement').length;
  const current = trips.find((t) => t.status === 'in_progress') ?? trips.find((t) => t.status === 'ready');

  return (
    <View className="flex-1 bg-page">
      <StatusBar style="dark" />
      <ScrollView refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} />} contentContainerStyle={{ paddingBottom: 40 }}>
        <View className="gap-4 bg-brand px-4 pb-10" style={{ paddingTop: insets.top + 16 }}>
          <View className="flex-row items-center gap-3">
            <View className="h-12 w-12 items-center justify-center rounded-full bg-onbrand">
              <Text className="font-barlow-bold text-base text-white">{initials(user.name)}</Text>
            </View>
            <View className="flex-1">
              <Text className="font-barlow-bold text-xl text-onbrand">Hi, {user.name.split(' ')[0]}</Text>
              <Text className="font-barlow text-sm text-onbrand">Driver · {shortDate(new Date())}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Notifications, ${unread} unread`}
              onPress={() => router.push('/driver/notifications')}
              className="h-11 w-11 items-center justify-center rounded-full bg-white/40 active:bg-white/60"
            >
              <Bell size={20} color={ON_BRAND} />
              {unread > 0 ? <Dot text={unread} /> : null}
            </Pressable>
          </View>

          {week ? (
            <View className="gap-3 rounded-xl bg-card p-4">
              <View className="flex-row justify-between">
                <Text className="font-barlow-bold text-[15px] text-ink">This week</Text>
                <Text className="font-barlow text-sm text-muted">{thisWeek()}</Text>
              </View>
              <View className="flex-row gap-4">
                {WEEK.map(([id, title, unit]) => (
                  <View key={id} className="flex-1 gap-1.5">
                    <Text className="font-barlow-bold text-[13px] text-ink">{title}</Text>
                    <Text className="font-barlow-bold text-2xl text-ink">
                      {week[id].done}
                      <Text className="font-barlow text-[13px] text-muted"> / {week[id].total}</Text>
                    </Text>
                    <View className="flex-row"><ProgressBar {...week[id]} /></View>
                    <Text className="font-barlow text-[11px] text-muted">{unit}</Text>
                  </View>
                ))}
              </View>
              <View className="flex-row items-center gap-3 border-t border-line pt-3">
                <View className="h-9 w-9 items-center justify-center rounded-full bg-onbrand"><Trophy size={17} color="#31d7b4" /></View>
                <View className="flex-1">
                  <Text className="font-barlow-bold text-sm text-ink">2nd of 12 drivers in Iloilo</Text>
                  <Text className="font-barlow text-xs text-muted">
                    {Math.max(0, week.deliveries.total - week.deliveries.done)} more deliveries to hit your weekly goal
                  </Text>
                </View>
              </View>
            </View>
          ) : null}
        </View>

        <View className="-mt-5 gap-4 rounded-t-[20px] bg-page px-4 pt-4">
          {!online ? (
            <Banner
              Icon={CloudOff}
              title="You're offline"
              text={waiting.length ? `${waiting.length} update${waiting.length === 1 ? '' : 's'} saved on this phone, sent when you're back online.` : 'You see the data saved on this phone.'}
              onPress={() => router.push('/sync-logs')}
            />
          ) : null}
          {vehicle?.status === 'on_hold' ? (
            <Banner tone="red" Icon={TriangleAlert} title="Vehicle on hold" text={`${vehicle.plate} is not safe to drive. Wait for a replacement vehicle.`} />
          ) : checkWaiting && locked ? (
            <Banner Icon={KeyRound} title="Vehicle check saved" text="Trips unlock when it reaches the server." onPress={() => router.push('/sync-logs')} />
          ) : vehicle?.status === 'check_needed' ? (
            <Banner Icon={KeyRound} title="Do your vehicle check first" text={`BLOWBAGETS and mileage for ${vehicle.plate}. Trips unlock after you submit.`} onPress={() => router.push('/driver/vehicle-check')} />
          ) : null}

          <View className="flex-row gap-3">
            <Tile Icon={SquareCheck} label="Vehicle check" active={vehicle?.status === 'check_needed' && !checkWaiting} badge={vehicle?.status === 'check_needed' && !checkWaiting ? '!' : ''} onPress={() => router.push('/driver/vehicle-check')} />
            <Tile Icon={Truck} label="My trips" locked={locked} badge={toAnswer || ''} onPress={() => router.push('/driver/trips')} />
            <Tile Icon={TriangleAlert} label="Report incident" locked={locked} onPress={() => router.push('/driver/report-incident')} />
          </View>

          {current ? <CurrentTrip trip={current} locked={locked} onPress={() => router.push({ pathname: '/driver/trips', params: { open: current.id } })} /> : null}
          {!vehicle && !isFetching ? <Text className="text-center font-barlow text-sm text-muted">Pull down to load your trips.</Text> : null}
        </View>
      </ScrollView>
    </View>
  );
}

function CurrentTrip({ trip, locked: off, onPress }) {
  const colors = useColors();
  const { done, total } = progress(manifestsOf(trip).flatMap((m) => m.records));
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: off }} disabled={off} onPress={onPress} className={`flex-row items-center gap-3 rounded-xl border border-line bg-card p-4 active:opacity-80 ${off ? 'opacity-45' : ''}`}>
      <View className="h-11 w-11 items-center justify-center rounded-full bg-brand-100"><MapPin size={20} color={colors.brand800} /></View>
      <View className="flex-1">
        <Text className="font-barlow-bold text-[11px] text-muted">{trip.status === 'in_progress' ? 'IN PROGRESS' : 'NEXT'} · TRIP</Text>
        <Text className="font-barlow-bold text-base text-ink">{trip.trip_no}</Text>
        <Text className="font-barlow text-[13px] text-muted">{trip.route_name} · {done} of {total} stops done</Text>
      </View>
      <ChevronRight size={18} color={colors.muted} />
    </Pressable>
  );
}

function Dot({ text, inside }) {
  return (
    <View className={`absolute ${inside ? 'right-2 top-2' : '-right-1 -top-1'} h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1`}>
      <Text className="font-barlow-bold text-[11px] text-white">{text}</Text>
    </View>
  );
}

function Tile({ Icon, label, active, locked, badge, onPress }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={locked ? `${label}, locked until your vehicle check` : label}
      accessibilityState={{ disabled: !!locked }}
      disabled={locked}
      onPress={onPress}
      className={`h-32 flex-1 items-center justify-center gap-2 rounded-xl border bg-card px-1 active:opacity-80 ${active ? 'border-brand' : 'border-line'} ${locked ? 'opacity-45' : ''}`}
    >
      <View className="h-14 w-14 items-center justify-center rounded-full bg-brand-100"><Icon size={24} color={colors.brand800} /></View>
      <Text className="text-center font-barlow-bold text-[13px] text-ink">{label}</Text>
      {badge ? <Dot text={badge} inside /> : null}
    </Pressable>
  );
}

function Banner({ Icon, title, text, tone = 'amber', onPress }) {
  const colors = useColors();
  const red = tone === 'red';
  const ink = red ? 'text-danger-800' : 'text-warn-800';
  const color = red ? colors.danger800 : colors.warn800;
  return (
    <Pressable accessibilityRole={onPress ? 'button' : 'alert'} disabled={!onPress} onPress={onPress} className={`flex-row items-center gap-3 rounded-xl p-4 active:opacity-80 ${red ? 'bg-danger-50' : 'bg-warn-50'}`}>
      <Icon size={22} color={color} />
      <View className="flex-1">
        <Text className={`font-barlow-bold text-[15px] ${ink}`}>{title}</Text>
        <Text className={`font-barlow text-[13px] ${ink}`}>{text}</Text>
      </View>
      {onPress ? <ChevronRight size={18} color={color} /> : null}
    </Pressable>
  );
}
