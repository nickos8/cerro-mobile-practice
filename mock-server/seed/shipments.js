// Shippers, contacts, addresses and pieces from the prototype's two manifest screens.
// `no` is the end of the number; seed.js puts the date in front.

const CITY = 'Iloilo City, Iloilo';
const phone = '0900 000 0000';

// The prototype's pickup screen shows the same company as shipper and consignee.
const tn = (no, shipper, contact, address, packages) => ({
  no, shipper, consignee: shipper, contact, phone, address: `${address}, ${CITY}`, packages,
});

export const TNS = [
  tn('00002210', 'Demo Agri Traders', 'Contact One', 'Sample St, Jaro', 20),
  tn('00002214', 'Demo Hardware Supply', 'Contact Three', 'Example St, Jaro', 8),
  tn('00002219', 'Demo Fresh Produce', 'Contact Five', 'Tabucan, Jaro', 14),
  tn('00002223', 'Demo Clinic', 'Contact Four', 'Demo St, Jaro', 5),
  tn('00002230', 'Demo Bakeshop', 'Contact Six', 'Balantang, Jaro', 3),
  tn('00002236', 'Demo Furniture', 'Contact Seven', 'Ungka, Jaro', 11),
  tn('00002240', 'Demo Mart', 'Contact Eight', 'Third St, Lapuz', 7),
  tn('00002245', 'Demo Noodle House', 'Contact Nine', 'Fourth St, Tabucan', 15),
  tn('00002250', 'Demo Auto Parts Two', 'Contact Ten', 'Fifth St, Balantang', 4),
  tn('00002255', 'Demo Textiles', 'Contact Eleven', 'Sample Ave, Ungka', 22),
  tn('00002260', 'Demo Rice Mill', 'Contact Twelve', 'Sixth St, Tacas', 9),
  tn('00002265', 'Demo Feeds Center', 'Contact Thirteen', 'Seventh St, Cuartero', 6),
];

const hwb = (hwb_no, no, shipper, consignee, contact, address, packages) => ({
  hwb_no, no, shipper, consignee, contact, phone, address: `${address}, ${CITY}`, packages,
});

export const HWBS = [
  hwb('HWB302600008554', '00000310', 'Demo Consignee A', 'Demo Consignee A', 'Contact One', '1 Sample Ave, Mandurriao', 35),
  hwb('HWB302600008561', '00000318', 'Sample Trading Corp.', 'Demo Consignee B', 'Contact Three', 'Sample Rd, Mandurriao', 12),
  hwb('HWB302600008562', '00000330', 'Sample Trading Corp.', 'Demo Agri Traders', 'Contact One', 'Sample St, Jaro', 6),
  hwb('HWB302600008565', '00000341', 'Example Sales Inc.', 'Demo Hardware Supply', 'Contact Three', 'Example St, Molo', 2),
  hwb('HWB302600008568', '00000352', 'Demo Express Hub Inc.', 'Demo Fresh Produce', 'Contact Five', 'Demo St, La Paz', 18),
  hwb('HWB302600008571', '00000363', 'Sample Trading Corp.', 'Demo Clinic', 'Contact Four', 'Sample Rd, Mandurriao', 9),
  hwb('HWB302600008574', '00000374', 'Example Sales Inc.', 'Demo Bakeshop', 'Contact Six', 'First St, Arevalo', 4),
  hwb('HWB302600008577', '00000385', 'Demo Express Hub Inc.', 'Demo Furniture', 'Contact Seven', 'Second St, City Proper', 25),
  hwb('HWB302600008580', '00000396', 'Sample Trading Corp.', 'Demo Mart', 'Contact Eight', 'Third St, Lapuz', 3),
  hwb('HWB302600008583', '00000407', 'Example Sales Inc.', 'Demo Noodle House', 'Contact Nine', 'Fourth St, Tabucan', 11),
];
