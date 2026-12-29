import { Pressable, Text, View } from 'react-native';

// Two or more choices next to each other. options: [{ id, label }]
export function Tabs({ options, value, onChange }) {
  return (
    <View accessibilityRole="tablist" className="flex-row rounded-[10px] border border-line bg-card p-1">
      {options.map(({ id, label }) => {
        const on = id === value;
        return (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(id)}
            className={`h-10 flex-1 items-center justify-center rounded-[7px] ${on ? 'bg-brand' : 'active:bg-page'}`}
          >
            <Text className={`font-barlow-bold text-[15px] ${on ? 'text-onbrand' : 'text-muted'}`}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
