import { useRef, useState } from 'react';
import { CameraView } from 'expo-camera';
import { KeyboardAvoidingView, Pressable, Text, TextInput, View } from 'react-native';
import { scanFeedback } from '../utils/feedback';
import { CameraGate } from './CameraModal';

const SETTINGS = { barcodeTypes: ['qr', 'code128', 'code39'] };

// Camera on top, a box to type the number under it. onCode gets the text and returns
// an error message when it is not a good code.
export function Scanner({ onCode }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const last = useRef(null); // the camera sees the same code many times a second

  function use(code) {
    setError(onCode(code.trim().toUpperCase()) ?? '');
  }

  function scanned({ data }) {
    if (data === last.current) return;
    last.current = data;
    setTimeout(() => { last.current = null; }, 3000);
    scanFeedback();
    use(data);
  }

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1">
      <View className="flex-1 gap-4 p-4 pb-6">
        <View className="flex-1 overflow-hidden rounded-2xl bg-black">
          <CameraGate>
            <CameraView style={{ flex: 1 }} barcodeScannerSettings={SETTINGS} onBarcodeScanned={scanned} />
            <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
              <View className="h-44 w-72 rounded-2xl border-4 border-brand" />
            </View>
          </CameraGate>
        </View>
        <Text className="text-center font-barlow text-sm text-muted">Hold steady inside the frame. It scans automatically.</Text>
        <CodeInput value={text} onChange={setText} onSubmit={() => text.trim() && use(text)} error={error} />
      </View>
    </KeyboardAvoidingView>
  );
}

function CodeInput({ value, onChange, onSubmit, error }) {
  return (
    <View className="gap-2">
      <View className="flex-row gap-2">
        <TextInput
          accessibilityLabel="TN or HWB number"
          placeholder="Or type the TN or HWB"
          placeholderTextColor="#7d8592"
          autoCapitalize="characters"
          autoCorrect={false}
          returnKeyType="search"
          value={value}
          onChangeText={onChange}
          onSubmitEditing={onSubmit}
          className="h-12 flex-1 rounded-lg border border-line bg-card px-3 py-0 font-barlow text-base text-ink focus:border-brand-700"
        />
        <Pressable accessibilityRole="button" onPress={onSubmit} className="h-12 justify-center rounded-lg bg-brand px-5 active:opacity-80">
          <Text className="font-barlow-bold text-base text-onbrand">Find</Text>
        </Pressable>
      </View>
      {error ? <Text accessibilityRole="alert" className="font-barlow text-sm text-danger-800">{error}</Text> : null}
    </View>
  );
}
