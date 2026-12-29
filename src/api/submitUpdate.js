import { queue } from '../offline';

// The one door for every driver update. It is saved on the phone first and sent right after.
// Gives back { state, note }: sent, waiting, already_inputted or failed.
export async function submitUpdate(update) {
  const { id } = await queue.add(update);
  await queue.flush();
  const { state, note } = (await queue.list()).find((item) => item.id === id);
  return { state, note };
}
