import { shortDate, clock } from '../utils/dates';
import { image, qr, safe } from './html';

// These amounts are the prototype's sample figures, the same on every HWB.
const CHARGES = [
  ['Base Freight Rate', '7,800.00'], ['Fuel Surcharge (FSC/BAF)', '624.00'], ['Valuation', '450.00'],
  ['Waybill Fee', '150.00'], ['Pickup Fee', '500.00'],
];

// The signed HWB, one page. `proof` has the signature and photo from the delivery.
export function hwbHtml(hwb, proof, driver) {
  const created = hwb.history.find((h) => h.remarks === 'HWB created')?.at ?? hwb.history[0].at;
  const signature = image(proof?.signature);
  const photo = image(proof?.photo);
  const party = (n, title, company, rest = '') =>
    `<td><h3><i>${n}</i>${title}</h3><small>COMPANY NAME</small><p>${safe(company)}</p>${rest}</td>`;

  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>
    body { font-family: sans-serif; font-size: 11px; color: #222; margin: 0; background: #50555a; }
    .page { background: #fff; margin: 12px; padding-bottom: 16px; }
    header { background: #0b9c86; color: #fff; padding: 14px; display: flex; justify-content: space-between; }
    header b { font-size: 16px; } header div { text-align: right; font-size: 9px; }
    .top { display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; }
    h1 { font-size: 17px; color: #0b7f6d; margin: 0 0 6px; } .top svg { width: 74px; height: 74px; }
    table { width: calc(100% - 28px); margin: 0 14px 10px; border-collapse: collapse; table-layout: fixed; }
    td, th { border: 1px solid #999; padding: 6px; vertical-align: top; text-align: left; } p { margin: 1px 0 6px; }
    h3 { font-size: 11px; margin: 0 0 6px; } h3 i { font-style: normal; background: #0b7f6d; color: #fff; padding: 1px 5px; margin-right: 5px; }
    small { color: #555; font-size: 9px; } .line { display: flex; justify-content: space-between; gap: 6px; margin-bottom: 3px; }
    .sign { display: flex; gap: 14px; padding: 0 14px; } .sign div { flex: 1; text-align: center; }
    .box { height: 70px; display: block; border-bottom: 1px solid #222; } .box img { max-height: 70px; max-width: 100%; }
    .photo { max-width: 60%; max-height: 220px; margin: 0 14px; display: block; }
    @media print { body { background: #fff; } .page { margin: 0; } }
  </style></head><body><div class="page">
    <header><b>SAMPLE CARGO</b><div>Sample Cargo Express Inc<br>1 Sample Avenue, Sample City 0000<br>Tel No: (02) 0000 0000<br>info@example.com</div></header>
    <div class="top"><div><h1>${safe(hwb.hwb_no)}</h1>TN: ${safe(hwb.trn_no)}<br>DATE: ${shortDate(created)}<br>ORIGIN: MNL &nbsp; DESTINATION: ILO</div>${qr(hwb.hwb_no)}</div>
    <table><tr>
      ${party(1, "Shipper's Information", hwb.shipper)}
      ${party(2, "Consignee's Information", hwb.consignee, `<small>CONTACT PERSON</small><p>${safe(hwb.contact)}</p><small>CONTACT NUMBER</small><p>${safe(hwb.phone)}</p><small>ADDRESS</small><p>${safe(hwb.address)}</p>`)}
    </tr></table>
    <table><tr><td><h3><i>3</i>Shipment Details</h3><p>General cargo</p><p>Total pieces: <b>${hwb.packages}</b></p><p>SEA · DOOR TO DOOR · PREPAID</p></td>
      <td><h3><i>4</i>Charges (sample)</h3>${CHARGES.map(([n, v]) => `<div class="line"><span>${n}</span><span>₱&nbsp;${v}</span></div>`).join('')}<div class="line"><b>Grand Total</b><b>₱&nbsp;9,524.00</b></div></td></tr></table>
    <div class="sign">
      <div><span class="box">${signature ? `<img src="${signature}">` : ''}</span><b>${safe(proof?.signed_by)}</b><br><small>Consignee's Signature Over Printed Name</small>${proof?.at ? `<br><small>${shortDate(proof.at)}, ${clock(proof.at)}</small>` : ''}</div>
      <div><span class="box"></span><b>${safe(driver)}</b><br><small>Processed by</small></div>
    </div>
    ${photo ? `<h3 style="margin:16px 14px 6px">Photo proof</h3><img class="photo" src="${photo}">` : ''}
  </div></body></html>`;
}
