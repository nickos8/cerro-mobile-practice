import { useState } from 'react';
import { cssInterop } from 'nativewind';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';
import { ON_BRAND, useColors } from '../theme';

// Lets the animated button use className like a normal one.
const AnimatedPressable = cssInterop(Animated.createAnimatedComponent(Pressable), { className: 'style' });

const press = { transitionProperty: 'transform', transitionDuration: 120, transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1) };

const looks = {
  primary: { box: 'bg-brand active:opacity-80', text: 'text-onbrand' },
  outline: { box: 'border border-line bg-card active:bg-line', text: 'text-ink' },
  danger: { box: 'bg-danger active:opacity-80', text: 'text-white' },
  dangerOutline: { box: 'border border-line bg-card active:bg-line', text: 'text-danger-800' },
};

export function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, Icon, className = '' }) {
  const colors = useColors();
  const [pressed, setPressed] = useState(false);
  const reduced = useReducedMotion();
  const off = disabled || loading;
  const look = looks[variant];
  const iconColor = { primary: ON_BRAND, outline: colors.ink, danger: '#ffffff', dangerOutline: colors.danger800 }[variant];

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: off, busy: loading }}
      disabled={off}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={{ ...press, transform: [{ scale: pressed && !off && !reduced ? 0.97 : 1 }] }}
      className={`h-12 flex-row items-center justify-center gap-2 rounded-lg px-4 ${look.box} ${disabled ? 'opacity-45' : ''} ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={iconColor} />
      ) : (
        <>
          {Icon ? <Icon size={18} color={iconColor} /> : null}
          <Text className={`font-barlow-bold text-base ${look.text}`}>{title}</Text>
        </>
      )}
    </AnimatedPressable>
  );
}
