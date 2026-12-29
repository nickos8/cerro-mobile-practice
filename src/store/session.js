import * as SecureStore from 'expo-secure-store';
import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { login } from '../api/auth';
import { connectSession } from '../api/client';
import { queryClient } from '../api/queryClient';
import { forgetTrips } from '../api/trips';
import { queue } from '../offline';

const KEY = 'session';
const OWNER = 'queue-owner';
const signedOut = { token: null, user: null, role: null };

// Signed in = there is a token AND a role. A token alone means the role is still to be picked.
export const useSession = create((set, get) => ({
  ...signedOut,
  ready: false, // true once we have looked for a saved session

  restore: async () => {
    try {
      const saved = await SecureStore.getItemAsync(KEY);
      if (saved) set(JSON.parse(saved));
    } catch {
      // The saved session can't be read, so the user signs in again.
    }
    set({ ready: true });
  },

  signIn: async (email, password) => {
    const { token, user } = await login(email, password);
    // Updates that wait on this phone belong to whoever made them. Never send them as someone else.
    if (Storage.getItemSync(OWNER) !== String(user.id)) {
      await queue.clear();
      Storage.setItemSync(OWNER, String(user.id));
    }
    set({ token, user, role: null });
  },

  pickRole: async (role) => {
    const { token, user } = get();
    await SecureStore.setItemAsync(KEY, JSON.stringify({ token, user, role }));
    set({ role });
  },

  // Waiting updates are kept: after an expired login the same driver signs in and they are sent.
  // The Sign out button clears them itself, after a warning.
  signOut: async () => {
    set(signedOut);
    forgetTrips();
    queryClient.clear();
    await SecureStore.deleteItemAsync(KEY);
  },
}));

connectSession({
  getToken: () => useSession.getState().token,
  onSignedOut: () => useSession.getState().signOut(),
});
