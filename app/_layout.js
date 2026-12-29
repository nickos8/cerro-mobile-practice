import '../global.css';
import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Barlow_400Regular, Barlow_700Bold } from '@expo-google-fonts/barlow';
import { queryClient } from '../src/api/queryClient';
import { Toast } from '../src/components/Toast';
import { applyTheme, usePrefs } from '../src/store/prefs';
import { useSession } from '../src/store/session';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Barlow_400Regular, Barlow_700Bold });
  const ready = useSession((s) => s.ready);
  const restore = useSession((s) => s.restore);
  const dark = usePrefs((s) => s.dark);

  useEffect(() => {
    applyTheme();
    restore();
  }, [restore]);

  if (!fontsLoaded || !ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }} />
      <Toast />
    </QueryClientProvider>
  );
}
