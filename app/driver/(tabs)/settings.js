import { useState } from 'react';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import CloudCheck from 'lucide-react-native/icons/cloud-check';
import CloudOff from 'lucide-react-native/icons/cloud-off';
import LogOut from 'lucide-react-native/icons/log-out';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, errorMessage } from '../../../src/api/client';
import { useTrips } from '../../../src/api/trips';
import { Button } from '../../../src/components/Button';
import { LinkRow, Rows, SwitchRow } from '../../../src/components/Row';
import { queue, useQueue } from '../../../src/offline';
import { usePrefs } from '../../../src/store/prefs';
import { useSession } from '../../../src/store/session';
import { toast } from '../../../src/store/toast';
import { ON_BRAND } from '../../../src/theme';
import { clock } from '../../../src/utils/dates';
import { initials } from '../../../src/utils/names';

export default function DriverSettings() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useSession();
  const { items, online } = useQueue();
  const { synced_at, refetch } = useTrips();
  const { dark, beep, vibrate, change } = usePrefs();
  const [resetting, setResetting] = useState(false);
  const waiting = items.filter((i) => i.state === 'waiting').length;
  const Cloud = online ? CloudCheck : CloudOff;

  function askSignOut() {
    const text = waiting
      ? `${waiting} update${waiting === 1 ? " hasn't" : "s haven't"} synced yet and will be lost.`
      : "You'll need your email and password to sign in again.";
    Alert.alert('Sign out?', text, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: async () => { await queue.clear(); await signOut(); } },
    ]);
  }

  function askReset() {
    Alert.alert('Reset demo data?', 'All trips go back to the start, and saved updates on this phone are removed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: reset },
    ]);
  }

  async function reset() {
    setResetting(true);
    try {
      await api.post('/api/mock/reset'); // the server first: if it can't be reached, nothing is cleared
      await queue.clear();
      change({ readNotes: [] });
      await refetch();
      toast('Demo data is fresh again');
    } catch (error) {
      Alert.alert('Nothing was reset', errorMessage(error));
    } finally {
      setResetting(false);
    }
  }

  return (
    <View className="flex-1 bg-page">
      <StatusBar style="dark" />
      <View className="gap-4 bg-brand px-4 pb-10" style={{ paddingTop: insets.top + 16 }}>
        <Text accessibilityRole="header" className="font-barlow-bold text-2xl text-onbrand">Settings</Text>
        <View className="flex-row items-center gap-3">
          <View className="h-14 w-14 items-center justify-center rounded-full bg-onbrand">
            <Text className="font-barlow-bold text-lg text-white">{initials(user.name)}</Text>
          </View>
          <View className="flex-1">
            <Text className="font-barlow-bold text-lg text-onbrand">{user.name}</Text>
            <Text className="font-barlow text-sm text-onbrand">Driver · Employee ID {user.employee_id}</Text>
          </View>
          <View className="items-center rounded-xl bg-white/40 px-3 py-2">
            <Cloud size={18} color={ON_BRAND} />
            <Text className="font-barlow-bold text-xs text-onbrand">{online ? 'Synced' : 'Offline'}</Text>
            {synced_at ? <Text className="font-barlow text-xs text-onbrand">{clock(synced_at)}</Text> : null}
          </View>
        </View>
      </View>

      <ScrollView className="-mt-5 rounded-t-[20px] bg-page" contentContainerStyle={{ padding: 16, gap: 20, paddingBottom: 48 }}>
        <Rows title="Appearance">
          <SwitchRow label="Dark mode" value={dark} onChange={(on) => change({ dark: on })} />
        </Rows>
        <Rows title="Scanner">
          <SwitchRow label="Beep on scan" value={beep} onChange={(on) => change({ beep: on })} />
          <SwitchRow label="Vibrate on scan" value={vibrate} onChange={(on) => change({ vibrate: on })} />
        </Rows>
        <Rows title="Updates">
          <LinkRow label="Sync logs" value={waiting ? `${waiting} waiting` : ''} onPress={() => router.push('/sync-logs')} />
          <LinkRow label={resetting ? 'Resetting…' : 'Reset demo data'} onPress={resetting ? undefined : askReset} />
        </Rows>
        <Rows title="Account">
          <LinkRow label="Change password" onPress={() => router.push('/change-password')} />
          <LinkRow label="Language" value="English" onPress={() => Alert.alert('Language', 'Only English for now.')} />
          <LinkRow label="Help and support" onPress={() => Alert.alert('Help and support', 'Ask Dana Dispatch at your hub.')} />
        </Rows>
        <Button title="Sign out" variant="dangerOutline" Icon={LogOut} onPress={askSignOut} />
        <Text className="text-center font-barlow text-xs text-muted">Cerro 5.0 · Sample Cargo Express</Text>
      </ScrollView>
    </View>
  );
}
