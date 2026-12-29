import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ON_BRAND } from '../theme';

// The frame of most screens: teal header, rounded page, and an optional bar of buttons at the bottom.
export function Screen({ title, subtitle, right, onBack, top, footer, children, refreshControl, scroll = true, scrollEnabled = true }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const goBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/driver')));

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-brand">
      <StatusBar style="dark" />
      <View className="flex-row items-center gap-1 px-2 pb-4" style={{ paddingTop: insets.top + 12 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={goBack}
          className="h-11 w-11 items-center justify-center rounded-full active:bg-black/10"
        >
          <ChevronLeft size={24} color={ON_BRAND} />
        </Pressable>
        <View className="flex-1">
          <Text accessibilityRole="header" className="font-barlow-bold text-xl text-onbrand">{title}</Text>
          {subtitle ? <Text className="font-barlow text-[13px] text-onbrand">{subtitle}</Text> : null}
        </View>
        {right}
      </View>

      <View className="flex-1 overflow-hidden rounded-t-[20px] bg-page">
        {top}
        {scroll ? (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            scrollEnabled={scrollEnabled}
            refreshControl={refreshControl}
            contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: footer ? 16 : insets.bottom + 16 }}
          >
            {children}
          </ScrollView>
        ) : (
          children
        )}
      </View>

      {footer ? (
        <View className="flex-row gap-3 border-t border-line bg-card px-4 pt-3" style={{ paddingBottom: insets.bottom + 12 }}>
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}
