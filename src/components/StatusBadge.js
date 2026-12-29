import { Text, View } from 'react-native';

const tones = {
  teal: ['bg-brand-100', 'text-brand-800'],
  amber: ['bg-warn-50', 'text-warn-800'],
  red: ['bg-danger-50', 'text-danger-800'],
  gray: ['bg-line', 'text-ink'],
};

export function StatusBadge({ label, tone = 'gray' }) {
  const [box, text] = tones[tone];
  return (
    <View className={`h-6 justify-center rounded-full px-2.5 ${box}`}>
      <Text className={`font-barlow-bold text-xs ${text}`}>{label}</Text>
    </View>
  );
}
