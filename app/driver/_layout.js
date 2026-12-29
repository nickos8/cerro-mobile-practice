import { Redirect, Stack } from 'expo-router';
import { useAutoSync } from '../../src/offline';
import { useSession } from '../../src/store/session';

// Only a signed-in Driver gets past this point.
export default function DriverLayout() {
  const role = useSession((s) => s.role);

  if (role !== 'driver') return <Redirect href="/" />;
  return <DriverScreens />;
}

function DriverScreens() {
  useAutoSync();
  return <Stack screenOptions={{ headerShown: false }} />;
}
