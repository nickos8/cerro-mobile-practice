import Storage from 'expo-sqlite/kv-store';
import { colorScheme } from 'nativewind';
import { create } from 'zustand';

const KEY = 'prefs';
const defaults = { dark: false, beep: true, vibrate: true, readNotes: [] };

// Settings that stay on this phone.
export const usePrefs = create((set, get) => ({
  ...defaults,
  ...JSON.parse(Storage.getItemSync(KEY) ?? '{}'),

  change: (changes) => {
    set(changes);
    const { dark, beep, vibrate, readNotes } = get();
    Storage.setItemSync(KEY, JSON.stringify({ dark, beep, vibrate, readNotes }));
    if ('dark' in changes) colorScheme.set(dark ? 'dark' : 'light');
  },
}));

export const applyTheme = () => colorScheme.set(usePrefs.getState().dark ? 'dark' : 'light');
