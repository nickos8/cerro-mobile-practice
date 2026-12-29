import { useState } from 'react';
import { Redirect } from 'expo-router';
import RefreshCw from 'lucide-react-native/icons/refresh-cw';
import { Pressable, Text, View } from 'react-native';
import { useTrips } from '../src/api/trips';
import { Button } from '../src/components/Button';
import { Fact, Rows } from '../src/components/Row';
import { Screen } from '../src/components/Screen';
import { Sheet } from '../src/components/Sheet';
import { StatusBadge } from '../src/components/StatusBadge';
import { queue, useQueue } from '../src/offline';
import { manifestsOf } from '../src/offline/tripView';
import { useSession } from '../src/store/session';
import { toast } from '../src/store/toast';
import { clock, dayAndTime, dayName, isToday } from '../src/utils/dates';

const KINDS = {
  vehicle_check: 'Vehicle check', acknowledge: 'Trip acknowledged', decline: "Can't take trip",
  pickup_accept: 'Pickup', pickup_failed: 'Failed pickup', delivery: 'Delivery', incident: 'Incident report',
};
const kindOf = (item) => (item.kind === 'delivery' && item.body.results[0].result === 'failed' ? 'Failed delivery' : KINDS[item.kind]);
const STATES = {
  waiting: { label: 'Waiting', tone: 'amber' }, sent: { label: 'Sent', tone: 'teal' },
  already_inputted: { label: 'Already inputted', tone: 'gray' }, failed: { label: 'Failed', tone: 'red' },
};

const isPicture = (value) => typeof value === 'string' && value.startsWith('data:');

// What was sent, as short lines. Photos and signatures are too long to show.
function lines(body) {
  return Object.entries(body)
    .filter(([key, value]) => key !== 'tapped_at' && value !== '' && value !== null)
    .map(([key, value]) => {
      const name = key.replaceAll('_', ' ');
      if (isPicture(value)) return [name, 'Included'];
      if (key === 'items') return [name, value.filter((i) => i.result === 'defect').map((i) => `${i.name}: defect`).join(', ') || 'All OK'];
      if (Array.isArray(value)) return [name, String(value.length)];
      if (typeof value === 'object') return [name, Object.values(value).map((v) => (typeof v === 'number' ? v.toFixed(4) : v)).join(', ')];
      return [name, String(value)];
    });
}

export default function SyncLogs() {
  const role = useSession((s) => s.role);
  const { items, online } = useQueue();
  const { trips, synced_at, vehicle } = useTrips();
  const [openId, setOpenId] = useState(null);
  const [busy, setBusy] = useState(false);
  if (role !== 'driver') return <Redirect href="/" />;

  // 'trn:3' -> TN2027010100002219
  const names = new Map(trips.flatMap((t) => [
    [`trip:${t.id}`, t.trip_no],
    ...manifestsOf(t).flatMap((m) => m.records.map((r) => [`${m.type === 'pickup' ? 'trn' : 'hwb'}:${r.id}`, r.trn_no])),
  ]));
  const nameOf = (item) => names.get(item.key) ?? (item.kind === 'vehicle_check' ? vehicle?.plate : '') ?? '';

  const newest = items.toReversed();
  const days = [...new Set(newest.map((i) => dayName(i.tapped_at)))];
  const open = items.find((i) => i.id === openId);
  const count = (test) => items.filter(test).length;
  const waiting = count((i) => i.state === 'waiting');

  async function syncNow() {
    setBusy(true);
    await queue.flush();
    const left = (await queue.list()).filter((i) => i.state === 'waiting').length;
    setBusy(false);
    toast(left ? "Can't reach the server. Your updates are safe on this phone." : 'Everything is sent');
  }

  return (
    <Screen title="Sync logs" subtitle={`${synced_at ? `Last synced ${clock(synced_at)}` : 'Not synced yet'} · ${online ? 'online' : 'offline'}`}>
      <View className="gap-4 rounded-xl border border-line bg-card p-4">
        <View className="flex-row">
          <Count n={waiting} label="Waiting to send" />
          <Count n={count((i) => i.state === 'sent' && isToday(i.sent_at))} label="Sent today" />
          <Count n={count((i) => i.state === 'failed')} label="Failed" bad />
        </View>
        <Button title="Sync now" Icon={RefreshCw} onPress={syncNow} loading={busy} disabled={!waiting} />
      </View>

      {days.map((day) => (
        <Rows key={day} title={day}>
          {newest.filter((i) => dayName(i.tapped_at) === day).map((item) => (
            <Pressable key={item.id} accessibilityRole="button" onPress={() => setOpenId(item.id)} className="flex-row items-center gap-3 p-4 active:bg-page">
              <View className="flex-1">
                <Text className="font-barlow-bold text-[15px] text-ink">{kindOf(item)}</Text>
                <Text className="font-barlow text-[13px] text-muted">{nameOf(item)}</Text>
                {item.state === 'failed' ? <Text className="font-barlow text-[13px] text-danger-800">{item.note}</Text> : null}
              </View>
              <View className="items-end gap-1">
                <Text className="font-barlow text-[13px] text-muted">{clock(item.tapped_at)}</Text>
                <StatusBadge {...STATES[item.state]} />
              </View>
            </Pressable>
          ))}
        </Rows>
      ))}
      {items.length === 0 ? <Text className="py-10 text-center font-barlow text-base text-muted">Your updates show up here.</Text> : null}

      <Sheet open={!!open} onClose={() => setOpenId(null)} title={open && kindOf(open)} subtitle={open && nameOf(open)}>
        {open ? (
          <Rows>
            <Fact label="State">{STATES[open.state].label}</Fact>
            <Fact label="Tapped">{dayAndTime(open.tapped_at)}</Fact>
            {open.sent_at ? <Fact label="Sent">{dayAndTime(open.sent_at)}</Fact> : null}
            {open.note ? <Fact label="Note">{open.note}</Fact> : null}
            {lines(open.kind === 'delivery' ? open.body.results[0] : open.body).map(([name, value]) => <Fact key={name} label={name}>{value}</Fact>)}
          </Rows>
        ) : null}
      </Sheet>
    </Screen>
  );
}

function Count({ n, label, bad }) {
  return (
    <View className="flex-1 items-center">
      <Text className={`font-barlow-bold text-2xl ${bad && n ? 'text-danger-800' : 'text-ink'}`}>{n}</Text>
      <Text className="font-barlow text-xs text-muted">{label}</Text>
    </View>
  );
}
