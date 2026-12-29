import { submitUpdate } from './submitUpdate';

// GUESS: all field names. One HWB per call, although the server accepts more.
export const recordDelivery = ({ dmId, result }) =>
  submitUpdate({
    kind: 'delivery',
    key: `hwb:${result.hwb_id}`,
    path: '/api/delivery-run',
    body: { delivery_manifest_id: dmId, results: [result] },
  });
