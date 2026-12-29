import { addDays, compact, dayText } from '../src/dates.js';
import { hwbStepsUntil, TN_STEPS } from './history.js';
import { HWBS, TNS } from './shipments.js';
import { users } from './users.js';

// Builds a fresh set of data around `date`, so there is always a trip for today.
export function buildSeed(date) {
  const tomorrow = addDays(date, 1);
  const yesterday = addDays(date, -1);

  // Adds the history to a record. Its status is always the last step.
  function withHistory(record, tripDate, steps) {
    const history = steps.map(([status, day, time, by, remarks = '']) => ({
      status,
      at: new Date(`${addDays(tripDate, day)}T${time}:00`).toISOString(),
      by,
      source: by === 'Driver Two' || by === 'Alex Sample' ? 'mobile' : 'web',
      remarks,
    }));
    return { ...record, status: steps.at(-1)[0], history };
  }

  const bookedOn = (tripDate, steps) => compact(addDays(tripDate, steps[0][1]));

  const trns = [];
  function addTns(tripDate, rows) {
    return rows.map(([index, steps]) => {
      const { no, ...details } = TNS[index];
      const booked = bookedOn(tripDate, steps);
      const id = index + 1;
      const record = { id, trn_no: `TN${booked}${no}`, booking_no: `BK${booked}${no}`, ...details };
      trns.push(withHistory(record, tripDate, steps));
      return id;
    });
  }

  const hwbs = [];
  function addHwbs(tripDate, rows) {
    return rows.map(([index, status]) => {
      const { hwb_no, no, ...details } = HWBS[index];
      const steps = hwbStepsUntil(status);
      const id = index + 1;
      const record = { id, hwb_no, trn_no: `TN${bookedOn(tripDate, steps)}${no}`, ...details };
      hwbs.push(withHistory(record, tripDate, steps));
      return id;
    });
  }

  const { forPickup, secondAttempt, pickedUp, pickupFailed, inWarehouse } = TN_STEPS;
  const arrived = 'Received at Destination';
  const trip = { driver: 'Alex Sample', assigned_by: 'Dana Dispatch' };

  const trips = [
    {
      ...trip,
      id: 1,
      trip_no: `TRP-${compact(date)}-0031`,
      route_name: 'Jaro → Mandurriao',
      date,
      start_time: '08:05',
      helper: 'Helper One',
      plate: 'NBC 4127',
      status: 'for_acknowledgement',
      pickup_manifests: [
        {
          id: 1,
          pm_no: `PM${compact(date)}00000041`,
          area: 'Jaro',
          trn_ids: addTns(date, [[2, forPickup], [3, forPickup], [4, secondAttempt], [5, forPickup]]),
        },
        {
          id: 2,
          pm_no: `PM${compact(date)}00000042`,
          area: 'Lapuz',
          trn_ids: addTns(date, [[6, forPickup], [7, forPickup]]),
        },
      ],
      delivery_manifests: [
        {
          id: 1,
          dm_no: `DM${compact(date)}00000025`,
          area: 'Mandurriao',
          hwb_ids: addHwbs(date, [[0, arrived], [1, arrived], [5, arrived]]),
        },
      ],
    },
    {
      ...trip,
      id: 2,
      trip_no: `TRP-${compact(tomorrow)}-0002`,
      route_name: 'La Paz → Oton',
      date: tomorrow,
      start_time: '07:30',
      helper: 'Helper Two',
      plate: 'NAB 7731',
      status: 'for_acknowledgement',
      pickup_manifests: [
        {
          id: 3,
          pm_no: `PM${compact(tomorrow)}00000043`,
          area: 'La Paz',
          trn_ids: addTns(tomorrow, [[8, forPickup], [9, forPickup], [10, forPickup]]),
        },
      ],
      delivery_manifests: [
        {
          id: 2,
          dm_no: `DM${compact(tomorrow)}00000028`,
          area: 'Oton',
          hwb_ids: addHwbs(tomorrow, [[2, arrived], [4, arrived]]),
        },
      ],
    },
    {
      ...trip,
      id: 3,
      trip_no: `TRP-${compact(yesterday)}-0027`,
      route_name: 'Jaro',
      date: yesterday,
      start_time: '08:00',
      helper: 'Helper One',
      plate: 'NBC 4127',
      status: 'completed',
      pickup_manifests: [
        {
          id: 4,
          pm_no: `PM${compact(yesterday)}00000038`,
          area: 'Jaro',
          trn_ids: addTns(yesterday, [[0, pickedUp], [1, pickupFailed]]),
        },
      ],
      delivery_manifests: [
        {
          id: 3,
          dm_no: `DM${compact(yesterday)}00000021`,
          area: 'Molo',
          hwb_ids: addHwbs(yesterday, [[3, 'Delivery Successful']]),
        },
      ],
    },
  ];

  // Not on a trip yet: these show the steps in between.
  addTns(date, [[11, inWarehouse]]);
  addHwbs(date, [[6, 'Ready for shipment'], [7, 'CTL created'], [8, 'CTL In-Progress'], [9, 'In-Transit']]);

  return {
    users: structuredClone(users),
    tokens: {}, // token -> user id
    vehicle: {
      plate: 'NBC 4127',
      model: '4-wheeler van',
      last_odometer_km: 48210,
      on_hold: false,
    },
    vehicle_checks: [],
    incidents: [],
    week: {
      pickups: { done: 18, total: 25 },
      deliveries: { done: 41, total: 50 },
      trips: { done: 9, total: 12 },
    },
    announcements: [
      {
        id: 'a1',
        kind: 'HR announcement',
        title: `Payroll cut-off moved to ${dayText(addDays(date, 3))}`,
        text: `From HR: submit your timesheets, overtime and leave forms by ${dayText(addDays(date, 3))}, 5:00 PM. Late filings move to the next payroll.`,
        at: new Date(`${date}T07:00:00`).toISOString(),
      },
      {
        id: 'a2',
        kind: 'Holiday announcement',
        title: `Sample Holiday · ${dayText(addDays(date, 5))}`,
        text: `Regular holiday. Hubs run with a skeleton crew; regular pickups and deliveries resume ${dayText(addDays(date, 6))}.`,
        at: new Date(`${yesterday}T09:00:00`).toISOString(),
      },
    ],
    trips,
    trns,
    hwbs,
  };
}
