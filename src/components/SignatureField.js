import { useRef, useState } from 'react';
import { PanResponder, Pressable, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const HEIGHT = 180;
const INK = '#1f2423';

const toPath = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

// The signature as a small picture made of lines, in the same text form as a photo.
function toImage(paths, width) {
  const lines = paths.map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(width)} ${HEIGHT}">${lines.join('')}</svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

// A box to sign in with a finger. `value` is { paths, image } or null.
export function SignatureField({ value, onChange, onDrawing }) {
  const [line, setLine] = useState([]); // the line being drawn now
  const paths = value?.paths ?? [];

  // PanResponder is made once, so it reads the newest values from here.
  const live = useRef({});
  live.current = { paths, onChange, onDrawing, width: live.current.width ?? 300, points: live.current.points ?? [] };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: ({ nativeEvent }) => {
        live.current.onDrawing?.(true);
        live.current.points = [[nativeEvent.locationX, nativeEvent.locationY]];
      },
      onPanResponderMove: ({ nativeEvent }) => {
        live.current.points = [...live.current.points, [nativeEvent.locationX, nativeEvent.locationY]];
        setLine(live.current.points);
      },
      onPanResponderRelease: finish,
      onPanResponderTerminate: finish,
    })
  ).current;

  function finish() {
    const { points, paths: before, width } = live.current;
    live.current.onDrawing?.(false);
    live.current.points = [];
    setLine([]);
    if (points.length < 3) return; // a tap is not a signature
    const all = [...before, toPath(points)];
    live.current.onChange({ paths: all, image: toImage(all, width) });
  }

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="font-barlow text-sm text-ink">Signature</Text>
        <Pressable accessibilityRole="button" hitSlop={10} disabled={!value} onPress={() => onChange(null)}>
          <Text className={`font-barlow-bold text-sm text-brand-700 ${value ? '' : 'opacity-40'}`}>Clear</Text>
        </Pressable>
      </View>
      {/* Always white, like paper, so the dark ink shows in dark mode too. */}
      <View
        {...pan.panHandlers}
        accessibilityLabel={value ? 'Signature, signed' : 'Signature box, empty'}
        onLayout={({ nativeEvent }) => { live.current.width = nativeEvent.layout.width; }}
        className="overflow-hidden rounded-xl border border-line bg-white"
        style={{ height: HEIGHT }}
      >
        <View pointerEvents="none" className="absolute inset-0">
          {!value && line.length === 0 ? (
            <View className="flex-1 items-center justify-center">
              <Text className="font-barlow text-base text-[#626874]">Sign here</Text>
            </View>
          ) : (
            <Svg width="100%" height="100%">
              {[...paths, toPath(line)].filter(Boolean).map((d, i) => (
                <Path key={i} d={d} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
              ))}
            </Svg>
          )}
        </View>
      </View>
    </View>
  );
}
