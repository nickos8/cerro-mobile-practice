import * as Location from 'expo-location';

const tooSlow = (ms) => new Promise((done) => setTimeout(() => done(null), ms));

async function ask() {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) return null;
  // Waits at most 5 seconds: a missing location must never block a delivery.
  const found = await Promise.race([Location.getCurrentPositionAsync({ mayShowUserSettingsDialog: false }), tooSlow(5000)]);
  return found && { lat: found.coords.latitude, lng: found.coords.longitude };
}

// Where the phone is, or null when that is refused, off or too slow.
export const getLocation = () => ask().catch(() => null);
