import { submitUpdate } from './submitUpdate';

// GUESS: all field names
export const submitVehicleCheck = ({ plate, type, odometer, odometerPhoto, items }) =>
  submitUpdate({
    kind: 'vehicle_check',
    key: `vehicle:${type}:${new Date().toDateString()}`,
    path: '/api/mobile/vehicle-checks',
    body: { plate, type, odometer_km: odometer, odometer_photo: odometerPhoto, items },
  });
