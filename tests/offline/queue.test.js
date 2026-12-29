import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createQueue } from '../../src/offline/queue.js';

// A pretend phone storage. Every step waits a moment, like a real one.
function fakeStorage(rows = []) {
  const wait = () => new Promise((done) => setTimeout(done, 1));
  return {
    rows,
    insert: async (item) => { await wait(); rows.push({ ...item }); },
    update: async (id, changes) => { await wait(); Object.assign(rows.find((r) => r.id === id), changes); },
    all: async () => { await wait(); return rows.map((r) => ({ ...r })); },
    clear: async () => { await wait(); rows.length = 0; },
  };
}
const answer = (status, message) => Object.assign(new Error(message), { status });
const offline = () => new Error('Network Error');

function setup({ send = async () => {}, storage = fakeStorage() } = {}) {
  let id = 0;
  let minute = 0;
  const sent = [];
  const queue = createQueue({
    storage,
    send: async (item) => { sent.push(item.body.n); await send(item); },
    now: () => `2027-01-01T08:0${minute++}:00.000Z`,
    makeId: () => `id${(id += 1)}`,
  });
  const add = (n, key = `trn:${n}`) => queue.add({ kind: 'pickup_accept', key, path: '/x', body: { n } });
  const states = async () => (await queue.list()).map((i) => i.state);
  return { queue, add, sent, states, storage };
}

test('add saves the update as waiting, with the time of the tap', async () => {
  const { queue, add } = setup();
  await add(1);
  const [item] = await queue.list();
  assert.equal(item.state, 'waiting');
  assert.equal(item.tapped_at, '2027-01-01T08:00:00.000Z');
  assert.equal(item.body.tapped_at, item.tapped_at);
});

test('a flush sends it and keeps the time of the tap', async () => {
  const { queue, add } = setup();
  await add(1);
  await queue.flush();
  const [item] = await queue.list();
  assert.equal(item.state, 'sent');
  assert.equal(item.tapped_at, '2027-01-01T08:00:00.000Z');
  assert.ok(item.sent_at > item.tapped_at);
});

for (const [name, error] of [['server unreachable', offline()], ['401', answer(401)], ['500', answer(500)]]) {
  test(`${name}: everything keeps waiting and the order is kept`, async () => {
    const { queue, add, sent, states } = setup({ send: async () => { throw error; } });
    await add(1);
    await add(2);
    await queue.flush();
    assert.deepEqual(await states(), ['waiting', 'waiting']);
    assert.deepEqual(sent, [1]);
  });
}

test('409 becomes already inputted and is never sent again', async () => {
  const { queue, add, sent } = setup({ send: async () => { throw answer(409, 'whatever'); } });
  await add(1);
  await queue.flush();
  await queue.flush();
  const [item] = await queue.list();
  assert.equal(item.state, 'already_inputted');
  assert.equal(item.note, 'Already inputted');
  assert.deepEqual(sent, [1]);
});

test('422 fails with the reason, and the next one is still sent', async () => {
  const { queue, add, states } = setup({
    send: async ({ body }) => { if (body.n === 1) throw answer(422, 'Give a reason'); },
  });
  await add(1);
  await add(2);
  await queue.flush();
  assert.deepEqual(await states(), ['failed', 'sent']);
  assert.equal((await queue.list())[0].note, 'Give a reason');
});

test('two taps on Submit save one update', async () => {
  const { queue, add } = setup();
  const [a, b] = await Promise.all([add(1, 'trn:1'), add(1, 'trn:1')]);
  assert.equal(a.id, b.id);
  assert.equal((await queue.list()).length, 1);
});

test('after a failure the same record can be tried again', async () => {
  const { queue, add, states } = setup({ send: async () => { throw answer(422, 'no'); } });
  await add(1, 'trn:1');
  await queue.flush();
  await add(1, 'trn:1');
  assert.deepEqual(await states(), ['failed', 'waiting']);
});

test('two flushes at once send each update once', async () => {
  const { queue, add, sent } = setup();
  await add(1);
  await add(2);
  await Promise.all([queue.flush(), queue.flush()]);
  assert.deepEqual(sent, [1, 2]);
});

test('an update added during a flush is sent too', async () => {
  let added = false;
  const s = setup({
    send: async () => {
      if (added) return;
      added = true;
      await s.add(2);
      s.queue.flush();
    },
  });
  await s.add(1);
  await s.queue.flush();
  assert.deepEqual(await s.states(), ['sent', 'sent']);
});

test('a flush asked for at any moment of another flush is never lost', async () => {
  for (let delay = 0; delay < 12; delay += 1) {
    const s = setup();
    await s.add(1);
    const first = s.queue.flush();
    await new Promise((done) => setTimeout(done, delay));
    await s.add(2);
    await s.queue.flush();
    await first;
    assert.deepEqual(await s.states(), ['sent', 'sent'], `delay ${delay}`);
  }
});

test('after the app restarts, waiting updates are still there', async () => {
  const first = setup({ send: async () => { throw offline(); } });
  await first.add(1);
  await first.queue.flush();
  const second = setup({ storage: first.storage });
  await second.queue.flush();
  assert.deepEqual(await second.states(), ['sent']);
});

test('clear empties the queue', async () => {
  const { queue, add } = setup();
  await add(1);
  await queue.clear();
  assert.deepEqual(await queue.list(), []);
});
