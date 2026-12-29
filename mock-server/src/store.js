import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { buildSeed } from '../seed/seed.js';
import { today } from './dates.js';

// Keeps all data in memory and in one file, so it survives a restart.
export function createStore({ dataFile }) {
  const store = {
    data: load(dataFile) ?? buildSeed(today()),

    // Writes a second file first, so stopping halfway can't damage the real one.
    save() {
      writeFileSync(`${dataFile}.tmp`, JSON.stringify(store.data, null, 2));
      renameSync(`${dataFile}.tmp`, dataFile);
    },

    // Back to fresh data, but everyone stays signed in.
    reset() {
      store.data = { ...buildSeed(today()), tokens: store.data.tokens };
      store.save();
    },
  };
  return store;
}

function load(dataFile) {
  try {
    return JSON.parse(readFileSync(dataFile, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null; // first run
    if (!(error instanceof SyntaxError)) throw error;
    console.warn('data.json is damaged. Starting with fresh data.');
    return null;
  }
}
