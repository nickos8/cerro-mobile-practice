import { useMemo } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useRecord } from '../../src/api/history';
import { DocumentScreen } from '../../src/components/DocumentScreen';
import { DoneBanner } from '../../src/components/DoneBanner';
import { hwbHtml } from '../../src/documents/hwb';
import { useQueue } from '../../src/offline';
import { useSession } from '../../src/store/session';

// The signed HWB. Also the "Delivery successful" screen.
export default function SignedHwb() {
  const { id, done } = useLocalSearchParams();
  const { record, waiting } = useRecord('delivery', id);
  const items = useQueue((s) => s.items);
  const driver = useSession((s) => s.user?.name);

  // Without signal the proof is still only on this phone, in the queue.
  const html = useMemo(() => {
    if (!record) return null;
    const saved = items.findLast((i) => i.key === `hwb:${id}` && i.state !== 'failed');
    const proof = record.proof ?? (saved && { ...saved.body.results[0], at: saved.tapped_at });
    return hwbHtml(record, proof, driver);
  }, [record, items, id, driver]);

  return (
    <DocumentScreen
      title="Signed HWB"
      subtitle={record?.hwb_no}
      fileName={record?.hwb_no}
      html={html}
      top={done ? <DoneBanner title="Delivery successful" text={waiting ? 'Saved on this phone, waiting to send.' : "The consignee's signature is on the HWB."} /> : null}
    />
  );
}
