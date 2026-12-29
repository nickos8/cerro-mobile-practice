import { useEffect } from 'react';
import { AppState } from 'react-native';
import { create } from 'zustand';
import { api, errorMessage, watchConnection } from '../api/client';
import { queryClient } from '../api/queryClient';
import { createQueue } from './queue';
import { createSqliteStorage } from './sqliteStorage';

// What the screens may see: the updates, and whether the server can be reached.
export const useQueue = create(() => ({ items: [], online: true }));

export const queue = createQueue({
  storage: createSqliteStorage(),
  send,
  now: () => new Date().toISOString(),
  makeId: () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
  onChange: showQueue,
});

const refreshTrips = () => queryClient.refetchQueries({ queryKey: ['trips'] });

async function send({ path, body }) {
  try {
    await api.post(path, body);
  } catch (error) {
    const status = error.response?.status;
    if (status === 409) await refreshTrips();
    throw Object.assign(new Error(errorMessage(error)), { status });
  }
  // Get the new trips before the update leaves "waiting", so the row never looks open again.
  await refreshTrips();
}

async function showQueue() {
  useQueue.setState({ items: await queue.list() });
}

watchConnection((online) => {
  if (useQueue.getState().online !== online) useQueue.setState({ online });
});

// Runs while a driver is signed in: tries again every 5 seconds, and when the app comes to the front.
export function useAutoSync() {
  useEffect(() => {
    const sync = () => {
      const { items, online } = useQueue.getState();
      if (items.some((i) => i.state === 'waiting')) queue.flush();
      else if (!online) refreshTrips();
    };
    showQueue().then(sync);
    const timer = setInterval(sync, 5000);
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        sync();
        refreshTrips();
      }
    });
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, []);
}
