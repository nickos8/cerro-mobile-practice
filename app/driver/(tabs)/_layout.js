import { Tabs } from 'expo-router/js-tabs';
import House from 'lucide-react-native/icons/house';
import ScanLine from 'lucide-react-native/icons/scan-line';
import Settings from 'lucide-react-native/icons/settings';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTrips } from '../../../src/api/trips';
import { ON_BRAND, useColors } from '../../../src/theme';

const TABS = {
  index: { label: 'Home', Icon: House },
  settings: { label: 'Settings', Icon: Settings },
};

export default function DriverTabs() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <BottomBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="scan" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}

function BottomBar({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { vehicle } = useTrips();
  const locked = vehicle?.status !== 'released';

  return (
    <View className="flex-row border-t border-line bg-card" style={{ paddingBottom: insets.bottom }}>
      {state.routes.map(({ key, name }, i) => {
        const on = state.index === i;
        const go = () => navigation.navigate(name);
        if (name === 'scan') {
          return (
            <View key={key} className="flex-1 items-center">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={locked ? 'Scan, locked until your vehicle check' : 'Scan'}
                accessibilityState={{ disabled: locked, selected: on }}
                disabled={locked}
                onPress={go}
                className={`-mt-5 h-16 w-16 items-center justify-center rounded-full border-4 border-card ${locked ? 'bg-line' : 'bg-brand active:opacity-80'}`}
              >
                <ScanLine size={26} color={locked ? colors.muted : ON_BRAND} />
              </Pressable>
            </View>
          );
        }
        const { label, Icon } = TABS[name];
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: on }}
            onPress={go}
            className="h-16 flex-1 items-center justify-center gap-1"
          >
            <Icon size={22} color={on ? colors.brand700 : colors.muted} />
            <Text className={`text-xs ${on ? 'font-barlow-bold text-brand-700' : 'font-barlow text-muted'}`}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
