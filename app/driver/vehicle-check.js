import { useState } from 'react';
import { useRouter } from 'expo-router';
import Camera from 'lucide-react-native/icons/camera';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import TriangleAlert from 'lucide-react-native/icons/triangle-alert';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import { useTrips } from '../../src/api/trips';
import { submitVehicleCheck } from '../../src/api/vehicleCheck';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { PhotoField } from '../../src/components/PhotoField';
import { Fact, Rows, SwitchRow } from '../../src/components/Row';
import { Screen } from '../../src/components/Screen';
import { Sheet } from '../../src/components/Sheet';
import { Tabs } from '../../src/components/Tabs';
import { BLOWBAGETS } from '../../src/constants/blowbagets';
import { useQueue } from '../../src/offline';
import { useColors } from '../../src/theme';
import { useDiscardGuard } from '../../src/utils/useDiscardGuard';

const km = (n) => Number(n).toLocaleString('en-US');
const WORDS = {
  pre_trip: { sheet: 'Start your vehicle check', odometer: 'Odometer before trip' },
  post_trip: { sheet: 'Return check', odometer: 'Odometer on return' },
};

export default function VehicleCheck() {
  const { vehicle } = useTrips();
  const waiting = useQueue((s) => s.items).filter((i) => i.kind === 'vehicle_check' && i.state === 'waiting');
  const [type, setType] = useState(vehicle?.status === 'check_needed' ? 'pre_trip' : 'post_trip');
  const [result, setResult] = useState(null);

  if (!vehicle) return <Screen title="Vehicle check"><Text className="font-barlow text-base text-muted">Your vehicle isn&apos;t loaded yet.</Text></Screen>;
  if (result) return <Result {...result} vehicle={vehicle} />;

  const isWaiting = waiting.some((i) => i.body.type === type);
  const preDone = vehicle.status !== 'check_needed';
  const message =
    isWaiting ? 'Your check is saved on this phone, waiting to send.'
    : type === 'pre_trip' && vehicle.status === 'on_hold' ? 'This vehicle is on hold. Wait for a replacement vehicle.'
    : type === 'pre_trip' && preDone ? "Today's check is done. The key is released."
    : type === 'post_trip' && vehicle.returned ? "Today's return check is done."
    : type === 'post_trip' && !preDone ? 'Do the pre-trip check first.'
    : null;
  const tabs = (
    <View className="px-4 pt-4">
      <Tabs value={type} onChange={setType} options={[{ id: 'pre_trip', label: 'Pre-trip' }, { id: 'post_trip', label: 'Post-trip (return)' }]} />
    </View>
  );

  if (message) {
    return (
      <Screen title="Vehicle check" subtitle={vehicle.plate} top={tabs}>
        <Text className="py-10 text-center font-barlow text-base text-muted">{message}</Text>
      </Screen>
    );
  }
  // A new key gives an empty form when you change tabs.
  return <CheckForm key={type} type={type} vehicle={vehicle} tabs={tabs} onDone={setResult} />;
}

function CheckForm({ type, vehicle, tabs, onDone }) {
  const [odometer, setOdometer] = useState('');
  const [photo, setPhoto] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(true);
  const [answers, setAnswers] = useState({}); // name -> { result, note, photo, critical }
  const [sending, setSending] = useState(false);

  const reading = Number(odometer);
  const tooLow = odometer !== '' && reading < vehicle.last_odometer_km;
  const odometerDone = odometer !== '' && !tooLow && !!photo;
  const count = Object.keys(answers).length;
  const critical = Object.values(answers).some((a) => a.result === 'defect' && a.critical);
  const leave = useDiscardGuard(odometer !== '' || !!photo || count > 0);

  const answer = (name, changes) => setAnswers((old) => ({ ...old, [name]: { ...old[name], ...changes } }));
  const markRest = () => setAnswers((old) => ({ ...Object.fromEntries(BLOWBAGETS.map((i) => [i.name, { result: 'ok' }])), ...old }));

  async function submit() {
    setSending(true);
    const items = BLOWBAGETS.map(({ name }) => {
      const a = answers[name];
      const bad = a.result === 'defect';
      return { name, result: a.result, critical: bad && !!a.critical, note: bad ? a.note ?? '' : '', photo: bad ? a.photo ?? null : null };
    });
    try {
      const { state, note } = await submitVehicleCheck({ plate: vehicle.plate, type, odometer: reading, odometerPhoto: photo, items });
      if (state === 'failed') return Alert.alert('The server refused this', note);
      onDone({ type, state, critical, reading, defects: items.filter((i) => i.result === 'defect').length });
    } catch {
      Alert.alert("It wasn't saved", 'This phone could not save the check. Try again.');
    } finally {
      setSending(false);
    }
  }

  const missing = !odometerDone ? 'Add the odometer reading and photo.' : count < 10 ? `${10 - count} items left.` : '';

  return (
    <Screen
      title="Vehicle check"
      subtitle={`${type === 'pre_trip' ? 'Required before you start' : 'When you bring it back'} · ${vehicle.plate}`}
      onBack={leave}
      top={tabs}
      footer={
        <View className="flex-1 gap-2">
          {missing ? <Text className="text-center font-barlow text-[13px] text-muted">{missing}</Text> : null}
          <Button title={critical ? 'Submit and flag vehicle' : 'Submit check'} variant={critical ? 'danger' : 'primary'} disabled={!!missing} loading={sending} onPress={submit} />
        </View>
      }
    >
      <Pressable accessibilityRole="button" accessibilityLabel="Edit odometer" onPress={() => setSheetOpen(true)} className="flex-row items-center gap-3 rounded-xl border border-line bg-card p-4 active:opacity-80">
        <OdometerPhoto photo={photo} />
        <View className="flex-1">
          <Text className="font-barlow text-[13px] text-muted">{WORDS[type].odometer}</Text>
          <Text className="font-barlow-bold text-lg text-ink">{odometer ? `${km(reading)} km` : 'Not entered'}</Text>
        </View>
        <Text className="font-barlow-bold text-sm text-brand-700">Edit</Text>
      </Pressable>

      <View className="flex-row items-center justify-between px-1 pt-1">
        <Text className="font-barlow-bold text-base text-ink">Checklist <Text className="font-barlow text-muted">{count}/10</Text></Text>
        <Pressable accessibilityRole="button" hitSlop={10} disabled={count === 10} onPress={markRest} className={count === 10 ? 'opacity-40' : ''}>
          <Text className="font-barlow-bold text-sm text-brand-700">Mark rest OK</Text>
        </Pressable>
      </View>

      <Rows>
        {BLOWBAGETS.map((item) => (
          <CheckItem key={item.name} item={item} answer={answers[item.name]} onChange={(changes) => answer(item.name, changes)} />
        ))}
      </Rows>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title={WORDS[type].sheet} subtitle={`${vehicle.plate} · ${vehicle.model}`}>
        <Input
          label="Odometer reading (km)"
          value={odometer}
          onChangeText={(text) => setOdometer(text.replace(/\D/g, '').slice(0, 7))}
          keyboardType="number-pad"
          placeholder={String(vehicle.last_odometer_km)}
          error={tooLow ? `It can't be lower than the last reading, ${km(vehicle.last_odometer_km)} km.` : ''}
          hint={`Last recorded: ${km(vehicle.last_odometer_km)} km`}
        />
        <PhotoField label="Take photo of the odometer" value={photo} onChange={setPhoto} />
        <Button title="Continue to checklist" disabled={!odometerDone} onPress={() => setSheetOpen(false)} />
      </Sheet>
    </Screen>
  );
}

function OdometerPhoto({ photo }) {
  const colors = useColors();
  if (photo) return <Image source={{ uri: photo }} className="h-12 w-12 rounded-lg" />;
  return <View className="h-12 w-12 items-center justify-center rounded-lg bg-page"><Camera size={20} color={colors.muted} /></View>;
}

function CheckItem({ item: { name, hint, Icon }, answer, onChange }) {
  const colors = useColors();
  const bad = answer?.result === 'defect';
  return (
    <View className="gap-3 p-3.5">
      <View className="flex-row items-center gap-3">
        <View className="h-10 w-10 items-center justify-center rounded-lg bg-brand-50"><Icon size={19} color={colors.brand800} /></View>
        <View className="flex-1">
          <Text className="font-barlow-bold text-[15px] text-ink">{name}</Text>
          <Text className="font-barlow text-xs text-muted">{hint}</Text>
        </View>
        <Pill label="OK" name={`${name} OK`} on={answer?.result === 'ok'} colour="bg-brand border-brand" text="text-onbrand" onPress={() => onChange({ result: 'ok' })} />
        <Pill label="Defect" name={`${name} has a defect`} on={bad} colour="bg-danger border-danger" text="text-white" onPress={() => onChange({ result: 'defect' })} />
      </View>
      {bad ? (
        <View className="gap-3">
          <Input label="What is wrong" value={answer.note ?? ''} onChangeText={(note) => onChange({ note })} />
          <PhotoField label="Add photo of the defect" value={answer.photo} onChange={(photo) => onChange({ photo })} />
          <View className="rounded-lg border border-line">
            <SwitchRow label="Critical defect" hint="Unsafe to drive. Vehicle goes on hold." color="#d92d2d" value={!!answer.critical} onChange={(critical) => onChange({ critical })} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

function Pill({ label, name, on, colour, text, onPress }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={name} accessibilityState={{ selected: on }} hitSlop={4} onPress={onPress} className={`h-10 justify-center rounded-full border px-3.5 ${on ? colour : 'border-line bg-card'}`}>
      <Text className={`font-barlow-bold text-[13px] ${on ? text : 'text-ink'}`}>{label}</Text>
    </Pressable>
  );
}

function Result({ type, state, critical, reading, defects, vehicle }) {
  const router = useRouter();
  const colors = useColors();
  const saved = state === 'waiting';
  const Icon = critical ? TriangleAlert : CircleCheck;
  const title = critical ? 'Vehicle flagged · on hold' : type === 'pre_trip' ? 'Sent for verification' : 'Return check done';
  const text = critical
    ? 'Wait for a replacement vehicle.'
    : type === 'pre_trip' ? 'The dispatcher checks it and releases the key.' : 'Thanks. You can hand over the key.';

  return (
    <Screen
      title="Vehicle check"
      subtitle={vehicle.plate}
      onBack={() => router.back()}
      footer={<Button title="Back to home" className="flex-1" onPress={() => router.back()} />}
    >
      <View className="items-center gap-2 py-8">
        <Icon size={64} color={critical ? colors.danger800 : colors.brand700} />
        <Text accessibilityRole="header" className="text-center font-barlow-bold text-2xl text-ink">{title}</Text>
        <Text className="text-center font-barlow text-base text-muted">{saved ? "Saved on this phone. It's sent when you're back online." : text}</Text>
      </View>
      <Rows>
        <Fact label="Vehicle">{vehicle.plate}</Fact>
        <Fact label="Mileage">{km(reading)} km</Fact>
        <Fact label="Checklist">{defects ? `${10 - defects} OK, ${defects} defect${defects === 1 ? '' : 's'}` : 'All 10 OK'}</Fact>
        <Fact label="Status">{saved ? 'Waiting to send' : vehicle.status === 'on_hold' ? 'On hold' : type === 'post_trip' ? 'Recorded' : 'Verified, key released'}</Fact>
      </Rows>
    </Screen>
  );
}
