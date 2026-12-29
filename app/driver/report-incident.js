import { useState } from 'react';
import { useRouter } from 'expo-router';
import Camera from 'lucide-react-native/icons/camera';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import X from 'lucide-react-native/icons/x';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import { reportIncident } from '../../src/api/incidents';
import { useTrips } from '../../src/api/trips';
import { Button } from '../../src/components/Button';
import { CameraModal } from '../../src/components/CameraModal';
import { Input } from '../../src/components/Input';
import { Screen } from '../../src/components/Screen';
import { INCIDENT_TYPES } from '../../src/constants/incidents';
import { useColors } from '../../src/theme';
import { getLocation } from '../../src/utils/location';
import { useDiscardGuard } from '../../src/utils/useDiscardGuard';

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export default function ReportIncident() {
  const router = useRouter();
  const colors = useColors();
  const { trips, vehicle } = useTrips();
  const [requestId] = useState(makeId); // the same for every tap on Send
  const [type, setType] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState([]);
  const [camera, setCamera] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(null);

  const trip = trips.find((t) => t.status === 'in_progress') ?? trips.find((t) => t.status === 'ready');
  const picked = INCIDENT_TYPES.find((t) => t.id === type);
  const leave = useDiscardGuard(!sent && (!!type || !!description || photos.length > 0));

  async function send() {
    setSending(true);
    try {
      const location = await getLocation();
      const { state, note } = await reportIncident({ requestId, type, description: description.trim(), photos, tripId: trip?.id ?? null, location });
      if (state === 'failed') return Alert.alert('The server refused this', note);
      setSent(state);
    } catch {
      Alert.alert("It wasn't saved", 'This phone could not save the report. Try again.');
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <Screen title="Report incident" footer={<Button title="Back to home" className="flex-1" onPress={() => router.back()} />}>
        <View className="items-center gap-2 py-10">
          <CircleCheck size={64} color={colors.brand700} />
          <Text accessibilityRole="header" className="font-barlow-bold text-2xl text-ink">{sent === 'waiting' ? 'Report saved' : 'Report sent'}</Text>
          <Text className="text-center font-barlow text-base text-muted">
            {sent === 'waiting' ? "It's on this phone and sent when you're back online." : `${picked.name}. Dispatch can see it now. They'll call you if they need more.`}
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      title="Report incident"
      subtitle={trip?.trip_no}
      onBack={leave}
      footer={
        <>
          <Button title="Cancel" variant="outline" onPress={leave} disabled={sending} />
          <Button title="Send report" variant="danger" className="flex-1" onPress={send} loading={sending} disabled={!type || description.trim().length < 4} />
        </>
      }
    >
      <Text className="font-barlow text-sm text-ink">Type of incident</Text>
      <View className="flex-row flex-wrap justify-between gap-y-3">
        {INCIDENT_TYPES.map(({ id, name, Icon }) => {
          const on = id === type;
          return (
            <Pressable key={id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setType(id)} className={`h-[84px] w-[31.5%] items-center justify-center gap-1.5 rounded-xl border px-1 ${on ? 'border-danger bg-danger-50' : 'border-line bg-card'}`}>
              <Icon size={22} color={on ? colors.danger800 : colors.ink} />
              <Text className={`text-center font-barlow-bold text-[13px] ${on ? 'text-danger-800' : 'text-ink'}`}>{name}</Text>
            </Pressable>
          );
        })}
      </View>

      <View className="gap-1 rounded-xl border border-line bg-card p-4">
        <Text className="font-barlow text-[13px] text-muted">Trip</Text>
        <Text className="font-barlow-bold text-[15px] text-ink">{trip ? `${trip.trip_no} · ${trip.route_name}` : 'Not on a trip'}</Text>
        <Text className="font-barlow text-[13px] text-muted">{vehicle?.plate}</Text>
      </View>

      <Input label="What happened" value={description} onChangeText={setDescription} multiline placeholder={picked?.hint ?? 'Pick the type first'} />

      <Text className="font-barlow text-sm text-ink">Photos (up to 3)</Text>
      <View className="flex-row gap-3">
        {photos.map((photo, i) => (
          <View key={photo.slice(-40)}>
            <Image source={{ uri: photo }} accessibilityLabel={`Photo ${i + 1}`} className="h-24 w-24 rounded-xl" />
            <Pressable accessibilityRole="button" accessibilityLabel={`Remove photo ${i + 1}`} hitSlop={10} onPress={() => setPhotos(photos.filter((p) => p !== photo))} className="absolute right-1 top-1 h-7 w-7 items-center justify-center rounded-full bg-black/60">
              <X size={16} color="#ffffff" />
            </Pressable>
          </View>
        ))}
        {photos.length < 3 ? (
          <Pressable accessibilityRole="button" onPress={() => setCamera(true)} className="h-24 w-24 items-center justify-center gap-1 rounded-xl border border-dashed border-muted bg-card">
            <Camera size={22} color={colors.muted} />
            <Text className="font-barlow-bold text-xs text-ink">Take photo</Text>
          </Pressable>
        ) : null}
      </View>
      <Text className="font-barlow text-[13px] text-muted">Your location is added if you allow it. No signal? The report is saved on this phone and sent later.</Text>
      <CameraModal open={camera} onClose={() => setCamera(false)} onPhoto={(photo) => setPhotos((old) => [...old, photo])} />
    </Screen>
  );
}
