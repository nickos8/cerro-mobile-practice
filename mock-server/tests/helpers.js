import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { createApp } from '../src/app.js';

export const alex = { email: 'alex.sample@example.com', password: 'demo1234' };

// Every test gets its own empty folder, so tests never touch the demo data.
export const newDataFile = () => join(mkdtempSync(join(tmpdir(), 'cerro-')), 'data.json');
export const newApp = () => createApp({ dataFile: newDataFile() });

// Signs in and gives back get() and post() that send the token.
export async function signIn(app, account = alex) {
  const { body } = await request(app).post('/api/login').send(account);
  const auth = ['Authorization', `Bearer ${body.token}`];
  return {
    user: body.user,
    get: (path) => request(app).get(path).set(...auth),
    post: (path, data) => request(app).post(path).set(...auth).send(data),
  };
}

export const PHOTO = 'data:image/jpeg;base64,AAAA';
export const TAPPED = new Date().toISOString();
export const ITEM_NAMES = ['Battery', 'Lights', 'Oil', 'Water', 'Brakes', 'Air', 'Gas', 'Engine', 'Tires', 'Self'];

export const check = (changes = {}) => ({
  plate: 'NBC 4127',
  type: 'pre_trip',
  odometer_km: 48262,
  odometer_photo: PHOTO,
  items: ITEM_NAMES.map((name) => ({ name, result: 'ok', critical: false, note: '', photo: null })),
  tapped_at: TAPPED,
  ...changes,
});

// Same checklist with one defect in it.
export const withDefect = (critical) => {
  const body = check();
  body.items[4] = { ...body.items[4], result: 'defect', critical, note: 'Soft pedal' };
  return body;
};

// Alex, with a released vehicle and trip 1 acknowledged.
export async function onTheRoad(app = newApp()) {
  const session = await signIn(app);
  await session.post('/api/mobile/vehicle-checks', check());
  await session.post('/api/mobile/trips/1/acknowledge', { tapped_at: TAPPED });
  const trip = async (id = 1) =>
    (await session.get('/api/mobile/trips')).body.trips.find((t) => t.id === id);
  return { ...session, trip };
}
