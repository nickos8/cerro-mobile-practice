// The steps a TN or HWB has been through. Each step is [status, day, time, who, remarks].
// Day 0 is the trip's day, -1 is the day before.
const DISPATCH = 'Dana Dispatch';
const COURIER = 'Driver Two';
const HUB = 'Manila hub';

// Up to the point where a courier is on the way to pick it up.
const BOOKED = [
  ['Initiated', -1, '15:48', 'Online booking'],
  ['For pickup first attempt', -1, '16:30', DISPATCH],
];

export const TN_STEPS = {
  forPickup: BOOKED,
  secondAttempt: [
    ['Initiated', -2, '10:12', 'Online booking'],
    ['For pickup first attempt', -2, '11:00', DISPATCH],
    ['Failed', -1, '14:20', COURIER, 'Cargo not ready'],
    ['For pickup second attempt', -1, '16:30', DISPATCH],
  ],
  pickedUp: [...BOOKED, ['Accepted by courier', 0, '09:10', 'Alex Sample']],
  pickupFailed: [...BOOKED, ['Failed', 0, '09:40', 'Alex Sample', 'Shipper not available']],
  inWarehouse: [
    ['Initiated', -2, '10:12', 'Online booking'],
    ['For pickup first attempt', -2, '11:00', DISPATCH],
    ['Accepted by courier', -1, '09:25', COURIER],
    ['Accepted to warehouse', -1, '15:22', 'Iloilo hub'],
  ],
};

// Every HWB takes the same road; they differ in how far they have come.
const HWB_ROAD = [
  ['Initiated', -5, '16:48', 'Online booking'],
  ['For pickup first attempt', -5, '17:15', DISPATCH],
  ['Accepted by courier', -4, '11:05', COURIER],
  ['Accepted to warehouse', -4, '15:22', HUB, 'HWB created'],
  ['Ready for shipment', -4, '16:40', HUB],
  ['CTL created', -4, '18:05', HUB],
  ['CTL In-Progress', -4, '19:30', HUB],
  ['In-Transit', -4, '21:15', HUB],
  ['Received at Destination', -1, '18:40', 'Iloilo hub'],
  ['Delivery attempt', 0, '10:50', 'Alex Sample'],
  ['Delivery Successful', 0, '11:02', 'Alex Sample'],
];

export const hwbStepsUntil = (status) =>
  HWB_ROAD.slice(0, HWB_ROAD.findIndex(([name]) => name === status) + 1);
