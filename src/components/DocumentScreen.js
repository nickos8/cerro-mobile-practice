import { useState } from 'react';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import Printer from 'lucide-react-native/icons/printer';
import Share from 'lucide-react-native/icons/share-2';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';
import { toast } from '../store/toast';
import { Button } from './Button';
import { Screen } from './Screen';

// Shows a page made of HTML, with Share (as a PDF) and Print.
export function DocumentScreen({ title, subtitle, fileName, html, top, onBack, printLabel = 'Print' }) {
  const [busy, setBusy] = useState('');

  const run = (name, action) => async () => {
    setBusy(name);
    try {
      await action();
    } catch {
      toast(name === 'print' ? 'Printing was cancelled' : "Sharing didn't work");
    } finally {
      setBusy('');
    }
  };
  const print = run('print', () => Print.printAsync({ html }));
  const share = run('share', async () => {
    // In Expo Go, Sharing may not read the folder Print saves in, so the PDF goes in our own folder.
    const { base64 } = await Print.printToFileAsync({ html, base64: true });
    const pdf = new File(Paths.cache, `${fileName}.pdf`);
    pdf.write(base64, { encoding: 'base64' });
    await Sharing.shareAsync(pdf.uri, { mimeType: 'application/pdf', dialogTitle: title });
  });

  return (
    <Screen
      title={title}
      subtitle={subtitle}
      onBack={onBack}
      scroll={false}
      top={top}
      footer={
        <>
          <Button title="Share" variant="outline" Icon={Share} onPress={share} loading={busy === 'share'} disabled={!html} />
          <Button title={printLabel} Icon={Printer} onPress={print} loading={busy === 'print'} disabled={!html} className="flex-1" />
        </>
      }
    >
      <View className="flex-1">
        {html ? <WebView originWhitelist={['*']} source={{ html }} javaScriptEnabled={false} style={{ backgroundColor: '#50555a' }} /> : null}
      </View>
    </Screen>
  );
}
