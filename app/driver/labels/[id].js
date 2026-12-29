import { useLocalSearchParams } from 'expo-router';
import { useRecord } from '../../../src/api/history';
import { DocumentScreen } from '../../../src/components/DocumentScreen';
import { DoneBanner } from '../../../src/components/DoneBanner';
import { labelsHtml } from '../../../src/documents/labels';

// One QR label for each piece. Also the "Pickup successful" screen.
export default function Labels() {
  const { id, done } = useLocalSearchParams();
  const { record, waiting } = useRecord('pickup', id);
  const text = 'Stick one label on each piece before loading.';

  return (
    <DocumentScreen
      title="TN QR labels"
      subtitle={record && `${record.trn_no} · ${record.packages} labels`}
      fileName={`${record?.trn_no} labels`}
      html={record && labelsHtml(record)}
      printLabel="Print labels"
      top={done ? <DoneBanner title="Pickup successful" text={waiting ? `Saved on this phone, waiting to send. ${text}` : text} /> : null}
    />
  );
}
