import { qr, safe } from './html';

// One 80 x 40 mm label for each piece, all with the same QR code.
export function labelsHtml(trn) {
  const code = qr(trn.trn_no);
  const labels = Array.from({ length: trn.packages }, (_, i) => `
    <div class="label">
      <div class="qr">${code}</div>
      <div><b>${safe(trn.trn_no)}</b><p>ILO-MNL</p><p>TOTAL PCS: ${trn.packages}</p><p>COUNT: ${i + 1}/${trn.packages}</p></div>
    </div>`);
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>
    @page { size: 80mm 40mm; margin: 0; }
    body { font-family: sans-serif; margin: 0; background: #50555a; }
    .label { box-sizing: border-box; width: 80mm; height: 40mm; margin: 4mm auto; padding: 4mm; background: #fff; display: flex; gap: 4mm; align-items: center; page-break-after: always; }
    .qr svg { width: 28mm; height: 28mm; } b { font-size: 9pt; } p { margin: 1.5mm 0 0; font-size: 10pt; }
    @media print { body { background: #fff; } .label { margin: 0; } }
  </style></head><body>${labels.join('')}</body></html>`;
}
