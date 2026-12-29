import CircleCheck from 'lucide-react-native/icons/circle-check';
import { Text, View } from 'react-native';
import { useColors } from '../theme';

export function DoneBanner({ title, text }) {
  const colors = useColors();
  return (
    <View accessibilityRole="alert" className="flex-row items-center gap-3 bg-brand-100 p-4">
      <CircleCheck size={28} color={colors.brand800} />
      <View className="flex-1">
        <Text className="font-barlow-bold text-base text-brand-800">{title}</Text>
        <Text className="font-barlow text-[13px] text-brand-800">{text}</Text>
      </View>
    </View>
  );
}
