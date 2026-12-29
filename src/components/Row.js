import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { Pressable, Switch, Text, View } from 'react-native';
import { BRAND, useColors } from '../theme';

// A white box with rows in it, and lines between the rows.
export function Rows({ title, children }) {
  const rows = [children].flat().filter(Boolean);
  return (
    <View className="gap-2">
      {title ? <Text className="px-1 font-barlow-bold text-xs uppercase text-muted">{title}</Text> : null}
      <View className="overflow-hidden rounded-xl border border-line bg-card">
        {rows.map((row, i) => (
          <View key={row.key ?? i} className={i > 0 ? 'border-t border-line' : ''}>
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}

export function LinkRow({ label, value, onPress }) {
  const colors = useColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[52px] flex-row items-center gap-2 px-4 active:bg-page">
      <Text className="flex-1 font-barlow text-[15px] text-ink">{label}</Text>
      {value ? <Text className="font-barlow text-sm text-muted">{value}</Text> : null}
      <ChevronRight size={18} color={colors.muted} />
    </Pressable>
  );
}

export function SwitchRow({ label, hint, value, onChange, color = BRAND }) {
  return (
    <View className="min-h-[52px] flex-row items-center gap-2 px-4 py-1">
      <View className="flex-1">
        <Text className="font-barlow text-[15px] text-ink">{label}</Text>
        {hint ? <Text className="font-barlow text-xs text-muted">{hint}</Text> : null}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ true: color, false: '#a0a8b2' }}
        thumbColor="#ffffff"
      />
    </View>
  );
}

// A label with its value, for details. Says so when there is no value.
export function Fact({ label, children }) {
  return (
    <View className="flex-row gap-3 px-4 py-2.5">
      <Text className="w-24 font-barlow text-sm text-muted">{label}</Text>
      <Text className={`flex-1 font-barlow text-sm ${children ? 'text-ink' : 'text-muted'}`}>{children || 'Not given'}</Text>
    </View>
  );
}
