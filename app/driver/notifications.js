import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useNotifications } from '../../src/api/notifications';
import { Rows } from '../../src/components/Row';
import { Screen } from '../../src/components/Screen';
import { dayAndTime } from '../../src/utils/dates';

export default function Notifications() {
  const router = useRouter();
  const { list, unread, markRead } = useNotifications();

  return (
    <Screen
      title="Notifications"
      subtitle={unread ? `${unread} unread` : 'All read'}
      right={
        <Pressable accessibilityRole="button" disabled={!unread} onPress={() => markRead(list.map((n) => n.id))} className={`h-11 justify-center px-3 ${unread ? '' : 'opacity-40'}`}>
          <Text className="font-barlow-bold text-sm text-onbrand">Mark all read</Text>
        </Pressable>
      }
    >
      <Rows>
        {list.map((n) => (
          <Pressable
            key={n.id}
            accessibilityRole="button"
            accessibilityLabel={`${n.unread ? 'Unread. ' : ''}${n.title}`}
            onPress={() => {
              markRead([n.id]);
              if (n.href) router.push(n.href);
            }}
            className="flex-row gap-3 p-4 active:bg-page"
          >
            <View className={`mt-1.5 h-2.5 w-2.5 rounded-full ${n.unread ? 'bg-brand' : 'bg-transparent'}`} />
            <View className="flex-1 gap-0.5">
              <Text className="font-barlow-bold text-[11px] uppercase text-brand-700">{n.kind}</Text>
              <Text className="font-barlow-bold text-[15px] text-ink">{n.title}</Text>
              <Text className="font-barlow text-[13px] text-muted">{n.text}</Text>
              {n.at ? <Text className="font-barlow text-xs text-muted">{dayAndTime(n.at)}</Text> : null}
            </View>
          </Pressable>
        ))}
      </Rows>
    </Screen>
  );
}
