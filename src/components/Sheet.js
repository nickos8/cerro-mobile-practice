import X from 'lucide-react-native/icons/x';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '../theme';

// A panel that slides up from the bottom. Tapping outside, the X, or the back button closes it.
// Never taller than the screen: the title stays, and the rest scrolls.
export function Sheet({ open, onClose, title, subtitle, children }) {
  const insets = useSafeAreaInsets();
  const colors = useColors();

  return (
    <Modal
      visible={open}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      {/* On Android, swipes inside a Modal need their own root. */}
      <GestureHandlerRootView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior="padding" className="flex-1 justify-end bg-black/45">
          <Pressable className="flex-1" onPress={onClose} accessibilityLabel="Close" />
          <View className="shrink gap-3.5 rounded-t-2xl bg-card pt-2.5" style={{ marginTop: insets.top + 12 }}>
            <View className="h-1 w-10 self-center rounded-full bg-line" />
            <View className="flex-row items-center gap-3 px-4">
              <View className="flex-1">
                <Text className="font-barlow-bold text-xl text-ink">{title}</Text>
                {subtitle ? <Text className="font-barlow text-[13px] text-muted">{subtitle}</Text> : null}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                hitSlop={4}
                onPress={onClose}
                className="h-10 w-10 items-center justify-center rounded-full bg-page active:bg-line"
              >
                <X size={20} color={colors.ink} />
              </Pressable>
            </View>
            <ScrollView
              className="shrink grow-0"
              keyboardShouldPersistTaps="handled"
              contentContainerClassName="gap-3.5 px-4"
              contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
            >
              {children}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}
