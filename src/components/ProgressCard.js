import { Pressable, Text, View } from 'react-native';
import { count } from '../utils/words';
import { StatusBadge } from './StatusBadge';

export function ProgressBar({ done, total, failed = false }) {
  const percent = total ? Math.min(100, (done / total) * 100) : 0;
  return (
    <View className="h-2 flex-1 overflow-hidden rounded-full bg-line">
      <View className={`h-full rounded-full ${failed ? 'bg-danger' : 'bg-brand'}`} style={{ width: `${percent}%` }} />
    </View>
  );
}

// One card for a trip, a PM or a DM. badge: { label, tone }, unit: 'stop'
export function ProgressCard({ title, subtitle, badge, done, failed, total, unit, active, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={`gap-2 rounded-xl border bg-card p-4 active:opacity-80 ${active ? 'border-brand' : 'border-line'}`}
    >
      <View className="flex-row items-center gap-2">
        <Text className="flex-1 font-barlow-bold text-[17px] text-ink">{title}</Text>
        <StatusBadge {...badge} />
      </View>
      {subtitle ? <Text className="font-barlow text-[13px] text-muted">{subtitle}</Text> : null}
      <View className="flex-row items-center gap-3">
        <ProgressBar done={done} total={total} failed={failed > 0} />
        <Text className="font-barlow-bold text-[13px] text-ink">
          {done}/{count(total, unit)}
        </Text>
      </View>
    </Pressable>
  );
}
