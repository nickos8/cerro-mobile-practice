// The rules for driver updates that must not get lost.
//
// 1. Every update is saved on the phone first, then sent.
// 2. They are sent one by one, oldest first.
// 3. What the server answers decides what happens next:
//      fine                 -> sent
//      409                  -> already_inputted, the server had it already
//      another 4xx          -> failed, trying again would give the same answer
//      no answer, 401, 5xx  -> keep waiting, and stop so the order stays the same
//
// No imports here, so it can be tested without a phone.

export function createQueue({ storage, send, now, makeId, onChange = () => {} }) {
  let lastAdd = Promise.resolve();
  let flushing = null; // the flush that is busy now, if any
  let again = false; // someone asked for a flush while one was busy

  // Adds run one after the other, so a double tap finds the first tap already saved.
  function add(update) {
    const result = lastAdd.then(() => save(update));
    lastAdd = result.catch(() => {});
    return result;
  }

  async function save({ kind, key, path, body }) {
    const same = (await storage.all()).find((i) => i.key === key && i.state === 'waiting');
    if (same) return same;

    const tapped_at = now();
    const item = {
      id: makeId(), kind, key, path, body: { ...body, tapped_at }, tapped_at,
      state: 'waiting', note: '', sent_at: null,
    };
    await storage.insert(item);
    onChange();
    return item;
  }

  function flush() {
    if (flushing) again = true;
    else flushing = run();
    return flushing;
  }

  async function run() {
    try {
      do {
        again = false;
        await sendAll();
      } while (again);
    } finally {
      flushing = null;
    }
  }

  async function sendAll() {
    for (;;) {
      const item = (await storage.all()).find((i) => i.state === 'waiting');
      if (!item) return;
      const result = await trySend(item);
      if (!result) return; // still waiting
      await storage.update(item.id, result);
      onChange();
    }
  }

  async function trySend(item) {
    try {
      await send(item);
      return { state: 'sent', sent_at: now() };
    } catch (error) {
      const { status } = error;
      if (status === 409) return { state: 'already_inputted', note: 'Already inputted', sent_at: now() };
      if (status >= 400 && status < 500 && status !== 401) return { state: 'failed', note: error.message };
      return null;
    }
  }

  async function clear() {
    await storage.clear();
    onChange();
  }

  return { add, flush, clear, list: () => storage.all() };
}
