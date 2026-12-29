import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clock, tripTime } from '../../src/utils/dates.js';
import { count, dialable, join } from '../../src/utils/words.js';

test('counts use the right word, and nothing when the number is missing', () => {
  assert.deepEqual([0, 1, 5, 12840, null, undefined].map((n) => count(n, 'pc')), ['0 pcs', '1 pc', '5 pcs', '12,840 pcs', '', '']);
});

test('joining leaves out what is missing', () => {
  assert.equal(join(['Contact One', null], '\n'), 'Contact One');
  assert.equal(join([null, '']), '');
});

test('only the first phone number is dialled', () => {
  assert.equal(dialable('0900 000 0000'), '09000000000');
  assert.equal(dialable('+63 900 000 0000'), '+639000000000');
  assert.equal(dialable('(033) 000-0000 loc. 2045 / 0900 000 0000'), '0330000000');
  assert.equal(dialable('0900 000 0000 / 0900 000 0001'), '09000000000');
  assert.equal(dialable(null), '');
  assert.equal(dialable('ask the guard'), '');
});

test('a trip without a start time shows only its day', () => {
  assert.equal(tripTime({ date: '2020-01-01', start_time: '13:30' }), `Wed, 1 Jan, ${clock('13:30')}`);
  assert.equal(tripTime({ date: '2020-01-01', start_time: null }), 'Wed, 1 Jan');
});
