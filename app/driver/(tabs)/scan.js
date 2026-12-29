import { useIsFocused, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTrips } from '../../../src/api/trips';
import { Scanner } from '../../../src/components/Scanner';
import { findByCode } from '../../../src/offline/tripView';

// Finds a TN or HWB on any trip you are driving, and opens it.
export default function Scan() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused(); // the camera is off while another screen is in front
  const { trips } = useTrips();

  function onCode(code) {
    const found = findByCode(trips.filter((t) => t.status !== 'for_acknowledgement'), code);
    if (!found) return `${code} is not on your trips`;
    router.push({ pathname: '/driver/manifest/[type]/[id]', params: { type: found.type, id: found.manifestId, open: found.recordId } });
  }

  return (
    <View className="flex-1 bg-page" style={{ paddingTop: insets.top + 12 }}>
      <Text accessibilityRole="header" className="px-4 font-barlow-bold text-2xl text-ink">Scan</Text>
      {focused ? <Scanner onCode={onCode} /> : null}
    </View>
  );
}
