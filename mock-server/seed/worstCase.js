import { addDays, compact } from '../src/dates.js';

// Hard but believable data, to see which screens break. Same shape as the answer of GET /api/mobile/trips.
// Ids start at 9001, so an update sent by mistake finds nothing and changes nothing.
// Open http://localhost:3000/mock to switch.
export const TEST_SETS = { worst, empty: () => [], one, many };

const CITY = 'Iloilo City, Iloilo';
const base = {
  shipper: 'Sample Trading Corp.', consignee: 'Sample Trading Corp.', contact: 'Contact One',
  phone: '0900 000 0000', address: `Sample St, Jaro, ${CITY}`, packages: 5, status: 'For pickup first attempt',
};

const LONG_COMPANY = 'Sample International Refrigeration, Air-Conditioning and Industrial Equipment Distribution Corporation (Visayas Regional Office)';
const LONG_ADDRESS = 'Unit 14-B, 3rd Floor, Building C, Sample Commercial and Industrial Complex, Km. 12 Sample National Highway, corner Example Street, Barangay Sample Norte, Pavia, Iloilo 5001 (beside the old rice mill, green gate, look for the guard)';

const TNS = [
  { shipper: LONG_COMPANY, consignee: LONG_COMPANY, contact: 'Maria Consolacion Dela Example-Santisima III', phone: '(033) 000-0000 loc. 2045 / 0900 000 0000', address: LONG_ADDRESS, packages: 12840 },
  { shipper: 'Jo', consignee: 'Jo', contact: 'J', address: CITY, packages: 1 },
  { shipper: 'bartholomew.sample@northwind-industries-holdings.example.com', contact: null, phone: null, address: null, packages: 0 },
  { shipper: 'Ñiña & Peña’s “Sari-Sari” <Store>', contact: 'Đặng Thị Ngọc Hân', phone: '+63 900 000 0000', packages: 1284, status: 'For pickup second attempt' },
  { shipper: '🦊 Fox Bakeshop', contact: 'نور الهدى عبد الرحمن', packages: null },
  { shipper: 'Sample Trading Corp.', status: 'Accepted to warehouse' },
  { shipper: LONG_COMPANY, contact: 'Maria Consolacion Dela Example-Santisima III', phone: '(033) 000-0000 loc. 2045 / 0900 000 0000', packages: 12840, status: 'Accepted by courier' },
  { shipper: 'Jo', contact: 'J', packages: 1, status: 'Failed' },
];

function build(date) {
  let id = 9000;
  const tn = (row) => { id += 1; return { ...base, id, trn_no: `TN${compact(date)}${String(id).padStart(8, '0')}`, booking_no: `BK${compact(date)}${id}`, history: [], ...row }; };
  const hwb = (row) => { const r = tn({ status: 'Received at Destination', ...row }); return { ...r, hwb_no: `HWB3026${String(r.id).padStart(8, '0')}` }; };
  const pm = (area, trns) => { id += 1; return { id, pm_no: `PM${compact(date)}${String(id).padStart(8, '0')}`, area, trns }; };
  const dm = (area, hwbs) => { id += 1; return { id, dm_no: `DM${compact(date)}${String(id).padStart(8, '0')}`, area, hwbs }; };
  const trip = (row) => {
    id += 1;
    return {
      id, trip_no: `TRP-${compact(date)}-${id}`, route_name: 'Jaro → Mandurriao', date, start_time: '08:05', driver: 'Alex Sample',
      assigned_by: 'Dana Dispatch', helper: 'Helper One', plate: 'NBC 4127', status: 'in_progress', pickup_manifests: [], delivery_manifests: [], ...row,
    };
  };
  return { tn, hwb, pm, dm, trip };
}

function worst(date) {
  const { tn, hwb, pm, dm, trip } = build(date);
  return [
    trip({
      route_name: 'Jaro → La Paz → Mandurriao → Molo → Arevalo → Oton → Tigbauan → Guimbal → Miagao → San Joaquin',
      helper: 'Maria Consolacion Dela Example-Santisima III, Bartholomew Sample-Fitzgerald, Jo',
      plate: 'NBC 4127 (replacement for NAB 7731)',
      assigned_by: 'Aleksandra Wiśniewska-Kowalczyk',
      pickup_manifests: [
        pm('Jaro, La Paz, Lapuz, City Proper, Mandurriao, Molo and Arevalo (including Tabucan, Balantang and Ungka)', TNS.map(tn)),
        pm('J', [tn({ status: 'Accepted by courier' })]),
        pm(null, []),
      ],
      delivery_manifests: [dm('Oton', [hwb({ consignee: LONG_COMPANY, packages: 12840, contact: 'Jo' }), hwb({ status: 'Failed Delivery' })])],
    }),
    trip({ route_name: 'Jo', helper: null, plate: null, assigned_by: null, status: 'for_acknowledgement', date: addDays(date, 1), pickup_manifests: [pm('Oton', [tn({})])] }),
    trip({ route_name: 'Molo', status: 'ready', date: addDays(date, 12), start_time: null, pickup_manifests: [] }),
    trip({ route_name: 'Mandurriao → San Joaquin', status: 'completed', date: addDays(date, -1), pickup_manifests: [pm('Oton', TNS.map((r) => tn({ ...r, status: 'Failed' })))] }),
  ];
}

function one(date) {
  const { tn, hwb, pm, dm, trip } = build(date);
  return [trip({ status: 'ready', pickup_manifests: [pm('Jaro', [tn({ packages: 1 })])], delivery_manifests: [dm('Molo', [hwb({ packages: 1 })])] })];
}

function many(date) {
  const { tn, pm, trip } = build(date);
  return [trip({ pickup_manifests: [pm('Jaro', Array.from({ length: 1000 }, (_, i) => tn(TNS[i % 5])))] }), ...Array.from({ length: 60 }, () => trip({ status: 'ready' }))];
}
