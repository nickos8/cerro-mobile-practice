import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Box from 'lucide-react-native/icons/box';
import Phone from 'lucide-react-native/icons/phone';
import ScanLine from 'lucide-react-native/icons/scan-line';
import { Linking, Modal, Pressable, RefreshControl, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTrips } from '../../../../src/api/trips';
import { Button } from '../../../../src/components/Button';
import { Fact, LinkRow, Rows } from '../../../../src/components/Row';
import { Scanner } from '../../../../src/components/Scanner';
import { Screen } from '../../../../src/components/Screen';
import { Sheet } from '../../../../src/components/Sheet';
import { SlideToConfirm } from '../../../../src/components/SlideToConfirm';
import { StatusBadge } from '../../../../src/components/StatusBadge';
import { Tabs } from '../../../../src/components/Tabs';
import { TYPES } from '../../../../src/constants/manifestTypes';
import { isDone, isFailed, isOpen, manifestsOf } from '../../../../src/offline/tripView';
import { toast } from '../../../../src/store/toast';
import { BRAND, useColors } from '../../../../src/theme';
import { count, dialable, join } from '../../../../src/utils/words';

// One PM with its TNs, or one DM with its HWBs.
export default function Manifest() {
  const { type, id, open } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { trips, refetch } = useTrips();
  const [tab, setTab] = useState('pending');
  const [openId, setOpenId] = useState(open ? Number(open) : null);
  const [scanning, setScanning] = useState(false);

  const words = TYPES[type];
  const trip = trips.find((t) => manifestsOf(t, type).some((m) => m.id === Number(id)));
  const manifest = trip && manifestsOf(trip, type).find((m) => m.id === Number(id));
  const records = manifest?.records ?? [];
  const pending = records.filter((r) => !isDone(r));
  const completed = records.filter(isDone);
  const shown = tab === 'pending' ? pending : completed;
  const record = records.find((r) => r.id === openId);
  const canUpdate = record && isOpen(record) && !record.waiting && ['ready', 'in_progress'].includes(trip.status);

  // Closes the sheet first: a new page can't open behind it.
  const go = (pathname, params = {}) => {
    const target = { pathname, params: { type, id: record.id, ...params } };
    setOpenId(null);
    router.push(target);
  };

  function onCode(code) {
    const found = records.find((r) => [r.trn_no, r.hwb_no].includes(code));
    if (!found) return `${code} is not on this manifest`;
    setScanning(false);
    setOpenId(found.id);
  }

  return (
    <Screen
      title={manifest?.no ?? words.title}
      subtitle={manifest && join([words.title, manifest.area])}
      refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} />}
      right={
        <Pressable accessibilityRole="button" accessibilityLabel="Scan" onPress={() => setScanning(true)} className="mr-2 h-12 w-12 items-center justify-center rounded-xl bg-onbrand active:opacity-80">
          <ScanLine size={22} color={BRAND} />
        </Pressable>
      }
    >
      <Tabs value={tab} onChange={setTab} options={[{ id: 'pending', label: `Pending · ${pending.length}` }, { id: 'completed', label: `Completed · ${completed.length}` }]} />
      {shown.length ? (
        <Rows>
          {shown.map((r) => (
            <RecordRow key={r.id} record={r} words={words} onPress={() => setOpenId(r.id)} />
          ))}
        </Rows>
      ) : (
        <Text className="py-10 text-center font-barlow text-base text-muted">{tab === 'pending' ? 'All done on this manifest.' : 'Nothing finished yet.'}</Text>
      )}

      <Sheet open={!!record} onClose={() => setOpenId(null)} title={record?.trn_no} subtitle={record && join([record[words.who], count(record.packages, 'pc')])}>
        {record ? (
          <>
            <Rows>
              {record.hwb_no ? <Fact label="HWB">{record.hwb_no}</Fact> : null}
              <Fact label="Shipper">{record.shipper}</Fact>
              <Fact label="Consignee">{record.consignee}</Fact>
              <Fact label="Contact">{join([record.contact, record.phone], '\n')}</Fact>
              <Fact label="Address">{record.address}</Fact>
              <Fact label="Status">{record.waiting ? 'Waiting to send' : record.status}</Fact>
            </Rows>
            <Rows>
              <LinkRow label="See history" onPress={() => go('/history/[type]/[id]')} />
              {type === 'delivery' && record.status === 'Delivery Successful' ? <LinkRow label="Signed HWB" onPress={() => go('/hwb/[id]')} /> : null}
              {type === 'pickup' && record.status === 'Accepted by courier' ? <LinkRow label="TN labels" onPress={() => go('/driver/labels/[id]')} /> : null}
            </Rows>
            {canUpdate ? (
              <View className="gap-3">
                <SlideToConfirm label={words.slideOk} onConfirm={() => go('/driver/update/[type]/[id]', { result: 'ok', manifestId: id })} />
                <SlideToConfirm label={words.slideFail} tone="danger" onConfirm={() => go('/driver/update/[type]/[id]', { result: 'fail', manifestId: id })} />
              </View>
            ) : null}
          </>
        ) : null}
      </Sheet>

      <Modal visible={scanning} animationType="slide" onRequestClose={() => setScanning(false)} statusBarTranslucent navigationBarTranslucent>
        <View className="flex-1 bg-page" style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 8 }}>
          <Scanner onCode={onCode} />
          <View className="px-4"><Button title="Close" variant="outline" onPress={() => setScanning(false)} /></View>
        </View>
      </Modal>
    </Screen>
  );
}

function RecordRow({ record, words, onPress }) {
  const colors = useColors();
  const number = dialable(record.phone);
  const call = () => Linking.openURL(`tel:${number}`).catch(() => toast("This phone can't make calls"));
  const badge = record.waiting
    ? { label: 'Waiting to send', tone: 'amber' }
    : isFailed(record) ? { label: 'Failed', tone: 'red' } : isDone(record) ? { label: words.done, tone: 'teal' } : null;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${record.trn_no}, ${record[words.who]}`} onPress={onPress} className="flex-row items-center gap-3 p-3.5 active:bg-page">
      <View className="h-11 w-11 items-center justify-center rounded-xl bg-brand-50"><Box size={20} color={colors.brand800} /></View>
      <View className="flex-1 gap-0.5">
        <Text className="font-barlow-bold text-[15px] text-ink">{record.trn_no}</Text>
        <Text className="font-barlow text-[13px] text-muted">{record[words.who]}</Text>
        {record.contact ? <Text className="font-barlow text-[13px] text-ink">{record.contact}</Text> : null}
        {number ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`Call ${record.contact ?? record[words.who]}`} hitSlop={10} onPress={call} className="mt-0.5 flex-row items-center gap-1 self-start">
            <Phone size={13} color={colors.brand700} />
            <Text className="shrink font-barlow-bold text-[13px] text-ink">{record.phone}</Text>
          </Pressable>
        ) : null}
      </View>
      <View className="items-end gap-1">
        {badge ? <StatusBadge {...badge} /> : null}
        <Text className="font-barlow-bold text-[13px] text-ink">{count(record.packages, 'pc')}</Text>
      </View>
    </Pressable>
  );
}
