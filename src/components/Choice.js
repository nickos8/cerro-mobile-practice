import { Pressable, Text, View } from 'react-native';

// Pick one from a short list.
export function Choice({ label, options, value, onChange }) {
  return (
    <View className="gap-2" accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text className="font-barlow text-sm text-ink">{label}</Text>
      {options.map((option) => {
        const on = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(option)}
            className={`min-h-12 flex-row items-center gap-3 rounded-lg border px-3.5 ${on ? 'border-brand-700 bg-brand-50' : 'border-line bg-card'}`}
          >
            <View className={`h-5 w-5 items-center justify-center rounded-full border-2 ${on ? 'border-brand-700' : 'border-muted'}`}>
              {on ? <View className="h-2.5 w-2.5 rounded-full bg-brand-700" /> : null}
            </View>
            <Text className="flex-1 font-barlow text-[15px] text-ink">{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
