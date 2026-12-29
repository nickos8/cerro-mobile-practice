import { useRef, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import X from 'lucide-react-native/icons/x';
import { ActivityIndicator, Linking, Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from './Button';

// Shows its children only when the app may use the camera, and otherwise a way to allow it.
export function CameraGate({ children }) {
  const [permission, ask] = useCameraPermissions();
  if (!permission) return null;
  if (permission.granted) return children;
  return (
    <View className="flex-1 items-center justify-center gap-4 px-8">
      <Text className="text-center font-barlow text-base text-white">Cerro needs the camera for this.</Text>
      {permission.canAskAgain ? (
        <Button title="Allow camera" onPress={ask} />
      ) : (
        <Button title="Open phone settings" onPress={() => Linking.openSettings()} />
      )}
    </View>
  );
}

// Full screen camera that gives back one photo as text.
export function CameraModal({ open, onClose, onPhoto }) {
  const insets = useSafeAreaInsets();
  const camera = useRef(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const close = () => {
    setReady(false);
    setError('');
    onClose();
  };

  async function take() {
    setBusy(true);
    setError('');
    try {
      // Low quality keeps the photo small enough to send as text.
      const { base64 } = await camera.current.takePictureAsync({ base64: true, quality: 0.3 });
      onPhoto(`data:image/jpeg;base64,${base64}`);
      close();
    } catch {
      setError("The photo didn't work. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal visible={open} animationType="slide" onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
      <View className="flex-1 bg-black">
        <CameraGate>
          <CameraView ref={camera} style={{ flex: 1 }} onCameraReady={() => setReady(true)} />
          <View className="absolute inset-x-0 bottom-0 items-center gap-3" style={{ paddingBottom: insets.bottom + 24 }}>
            {error ? <Text accessibilityRole="alert" className="font-barlow-bold text-base text-white">{error}</Text> : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Take photo"
              disabled={!ready || busy}
              onPress={take}
              className="h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-white/30 active:bg-white/60"
            >
              {busy || !ready ? <ActivityIndicator color="#ffffff" /> : null}
            </Pressable>
          </View>
        </CameraGate>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close camera"
          onPress={close}
          className="absolute left-4 h-11 w-11 items-center justify-center rounded-full bg-black/50"
          style={{ top: insets.top + 8 }}
        >
          <X size={22} color="#ffffff" />
        </Pressable>
      </View>
    </Modal>
  );
}
