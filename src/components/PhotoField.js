import { useState } from 'react';
import Camera from 'lucide-react-native/icons/camera';
import { Image, Pressable, Text, View } from 'react-native';
import { useColors } from '../theme';
import { CameraModal } from './CameraModal';

// Takes one photo. `value` is the photo as text, or null.
export function PhotoField({ value, onChange, label, note }) {
  const colors = useColors();
  const [open, setOpen] = useState(false);

  return (
    <View className="gap-2">
      {value ? (
        <View className="overflow-hidden rounded-xl border border-line bg-card">
          <Image source={{ uri: value }} accessibilityLabel="Photo taken" className="h-44 w-full" resizeMode="cover" />
          <Pressable accessibilityRole="button" onPress={() => setOpen(true)} className="h-11 items-center justify-center active:bg-page">
            <Text className="font-barlow-bold text-sm text-brand-700">Retake</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={() => setOpen(true)}
          className="h-32 items-center justify-center gap-2 rounded-xl border border-dashed border-muted bg-card active:bg-page"
        >
          <Camera size={28} color={colors.muted} />
          <Text className="self-stretch px-2 text-center font-barlow-bold text-sm text-ink">{label}</Text>
          {note ? <Text className="self-stretch px-2 text-center font-barlow text-xs text-muted">{note}</Text> : null}
        </Pressable>
      )}
      <CameraModal open={open} onClose={() => setOpen(false)} onPhoto={onChange} />
    </View>
  );
}
