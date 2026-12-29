import { Router } from 'express';
import { hasText, stop, tappedAt } from '../check.js';
import { dateText, today } from '../dates.js';

const ITEMS = ['Battery', 'Lights', 'Oil', 'Water', 'Brakes', 'Air', 'Gas', 'Engine', 'Tires', 'Self'];

const findCheck = (data, type, date) => data.vehicle_checks.find((c) => c.type === type && c.date === date);

// The vehicle as it is today. It needs a new check every morning, but stays on hold until it is fixed.
export function vehicleToday(data) {
  const checked = findCheck(data, 'pre_trip', today());
  const status = data.vehicle.on_hold ? 'on_hold' : checked ? 'released' : 'check_needed';
  const { plate, model, last_odometer_km } = data.vehicle;
  return { plate, model, last_odometer_km, status, returned: !!findCheck(data, 'post_trip', today()) };
}

export function vehicleCheckRoutes(store) {
  const router = Router();

  // GUESS: invented path and fields. The fake server plays the dispatcher and verifies at once.
  router.post('/mobile/vehicle-checks', (req, res) => {
    const { data } = store;
    const { plate, type, odometer_km, odometer_photo, items } = req.body ?? {};
    const tapped_at = tappedAt(req.body);
    const date = dateText(new Date(tapped_at));

    if (!['pre_trip', 'post_trip'].includes(type)) stop(422, 'Unknown type of check');
    if (findCheck(data, type, date)) stop(409, 'Already inputted');
    if (type === 'post_trip' && !findCheck(data, 'pre_trip', date)) stop(403, 'Do the pre-trip check first');

    if (plate !== data.vehicle.plate) stop(422, 'This is not your vehicle');
    if (!Number.isInteger(odometer_km)) stop(422, 'Enter the odometer reading');
    if (odometer_km < data.vehicle.last_odometer_km) {
      stop(422, `The odometer can't be lower than ${data.vehicle.last_odometer_km} km`);
    }
    if (!hasText(odometer_photo)) stop(422, 'Take a photo of the odometer');
    const answered = (name) => items.some((i) => i?.name === name && ['ok', 'defect'].includes(i.result));
    if (!Array.isArray(items) || items.length !== ITEMS.length || !ITEMS.every(answered)) {
      stop(422, 'Answer all 10 items');
    }

    data.vehicle_checks.push({ type, date, odometer_km, odometer_photo, items, tapped_at, by: req.user.name });
    data.vehicle.last_odometer_km = odometer_km;
    if (items.some((i) => i.result === 'defect' && i.critical === true)) data.vehicle.on_hold = true;
    store.save();
    res.json({ vehicle: vehicleToday(data) });
  });

  return router;
}
