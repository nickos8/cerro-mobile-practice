import { useCallback } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Alert, BackHandler } from 'react-native';

// Asks before leaving a form with something in it. Also catches Android's back button.
// `stepBack` can handle the back button itself, by returning true.
export function useDiscardGuard(dirty, stepBack = () => false) {
  const router = useRouter();

  const leave = useCallback(() => {
    if (!dirty) return router.back();
    Alert.alert('Discard changes?', 'If you leave now, what you entered will be lost.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => router.back() },
    ]);
  }, [dirty, router]);

  useFocusEffect(
    useCallback(() => {
      const listener = BackHandler.addEventListener('hardwareBackPress', () => {
        if (!stepBack()) leave();
        return true;
      });
      return () => listener.remove();
    }, [leave, stepBack])
  );

  return leave;
}
