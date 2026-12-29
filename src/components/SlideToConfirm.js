import { useMemo, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import ChevronsRight from 'lucide-react-native/icons/chevrons-right';
import { Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const KNOB = 48;
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

// Slide the knob to the end to confirm. Letting go too early slides it back.
// A quick flick is not enough on purpose: this records a pickup or a delivery.
export function SlideToConfirm({ label, tone = 'success', onConfirm }) {
  const x = useSharedValue(0);
  const start = useSharedValue(0);
  const end = useSharedValue(0);
  const done = useSharedValue(false);

  // The gesture is made once, so it reads the newest onConfirm from here.
  const latest = useRef(onConfirm);
  latest.current = onConfirm;

  // The code inside the gesture runs on the phone's UI thread, so the knob stays smooth when the app is busy.
  const pan = useMemo(() => {
    const confirm = () => latest.current();
    const buzz = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); };

    return Gesture.Pan()
      .minDistance(0)
      .onStart(() => { start.set(x.get()); })
      .onUpdate((e) => {
        if (!done.get()) x.set(Math.max(0, Math.min(start.get() + e.translationX, end.get())));
      })
      .onEnd((e, success) => {
        if (done.get()) return;
        if (success && end.get() > 0 && x.get() > end.get() * 0.85) {
          done.set(true);
          scheduleOnRN(buzz);
          x.set(withTiming(end.get(), { duration: 150, easing: EASE_OUT }, () => { scheduleOnRN(confirm); }));
        } else {
          x.set(withSpring(0, { duration: 400, dampingRatio: 1, velocity: e.velocityX, overshootClamping: true }));
        }
      });
  }, [x, start, end, done]);

  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  const good = tone === 'success';
  return (
    <View
      accessible
      accessibilityRole="button"
      accessibilityLabel={label.replace('Slide for', 'Record')}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={onConfirm}
      onLayout={({ nativeEvent }) => { end.set(nativeEvent.layout.width - KNOB - 8); }}
      className={`h-14 justify-center rounded-full p-1 ${good ? 'bg-brand-100' : 'bg-danger-50'}`}
    >
      <Text className={`pl-12 text-center font-barlow-bold text-[15px] ${good ? 'text-brand-800' : 'text-danger-800'}`}>{label}</Text>
      <GestureDetector gesture={pan}>
        <Animated.View
          style={[
            {
              position: 'absolute', left: 4, width: KNOB, height: KNOB, borderRadius: KNOB / 2,
              alignItems: 'center', justifyContent: 'center', backgroundColor: good ? '#31d7b4' : '#d92d2d',
            },
            knob,
          ]}
        >
          <ChevronsRight size={22} color={good ? '#1f2423' : '#ffffff'} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
