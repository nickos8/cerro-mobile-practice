import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToast } from '../store/toast';

export function Toast() {
  const text = useToast((s) => s.text);
  const insets = useSafeAreaInsets();
  if (!text) return null;
  return (
    <View pointerEvents="none" className="absolute inset-x-4 items-center" style={{ bottom: insets.bottom + 96 }}>
      <View accessibilityLiveRegion="polite" className="rounded-xl bg-onbrand px-4 py-3">
        <Text className="text-center font-barlow-bold text-sm text-white">{text}</Text>
      </View>
    </View>
  );
}
