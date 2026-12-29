import { Redirect, useRouter } from 'expo-router';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';
import { Button } from '../src/components/Button';
import { ErrorText } from '../src/components/Input';
import { Sheet } from '../src/components/Sheet';
import { TextField } from '../src/components/TextField';
import { email } from '../src/constants/formRules';
import { ROLES } from '../src/constants/roles';
import { useSession } from '../src/store/session';
import { useColors } from '../src/theme';
import { useServerForm } from '../src/utils/useServerForm';

const schema = z.object({ email, password: z.string().min(1, 'Enter your password') });

export default function SignIn() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { token, user, role, signIn, pickRole, signOut } = useSession();
  const { control, submit, setFocus, serverError, sending } = useServerForm({
    schema,
    defaultValues: { email: '', password: '' },
    send: (values) => signIn(values.email, values.password),
  });

  if (token && role) return <Redirect href="/" />;

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-page">
      <View pointerEvents="none" className="absolute inset-0 overflow-hidden">
        <View className="absolute -right-[60px] -top-10 h-[120px] w-[260px] rounded-full border-[18px] border-brand-100" />
        <View className="absolute -left-[70px] bottom-[120px] h-[84px] w-[180px] rounded-full border-[14px] border-brand-50" />
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 24,
          paddingTop: insets.top + 64,
          paddingBottom: insets.bottom + 24,
        }}
      >
        <Text className="font-barlow-bold text-4xl text-brand">Cerro</Text>

        <View className="mt-10 gap-1.5">
          <Text accessibilityRole="header" className="font-barlow-bold text-[28px] leading-10 text-ink">
            Sign in
          </Text>
          <Text className="font-barlow text-[15px] leading-[22px] text-muted">
            One app for drivers, dispatch, warehouse, customers and management.
          </Text>
        </View>

        <View className="mt-8 gap-[18px]">
          <TextField
            control={control}
            name="email"
            label="Email"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => setFocus('password')}
          />
          <View className="gap-2">
            <TextField
              control={control}
              name="password"
              label="Password"
              placeholder="••••••••"
              secureTextEntry
              autoCapitalize="none"
              autoComplete="current-password"
              returnKeyType="done"
              onSubmitEditing={submit}
            />
            <Pressable
              accessibilityRole="link"
              hitSlop={8}
              onPress={() => router.push('/forgot-password')}
              className="min-h-8 justify-center self-end"
            >
              <Text className="font-barlow-bold text-sm text-brand-700">Forgot password?</Text>
            </Pressable>
          </View>

          {serverError ? <ErrorText>{serverError}</ErrorText> : null}

          <View className="gap-3">
            <Button title="Sign in" onPress={submit} loading={sending} />
            <Button title="Sign up" variant="outline" onPress={() => router.push('/sign-up')} />
          </View>
        </View>

        <View className="mt-12 flex-1 items-center justify-end gap-2.5">
          <Text className="font-barlow-bold text-sm text-brand-800">SAMPLE CARGO</Text>
          <Text className="font-barlow text-xs text-muted">Version 5.0</Text>
        </View>
      </ScrollView>

      {/* Closing the sheet without a role cancels the sign-in. */}
      <Sheet open={!!token && !role} onClose={signOut} title="Sign in as" subtitle={user?.roles.length > 1 ? 'Your account has more than one role.' : 'Choose your role.'}>
        <View className="overflow-hidden rounded-xl border border-line">
          {ROLES.map(({ id, name, about, Icon, home }, i) => {
            const mine = user?.roles.includes(id);
            const open = mine && !!home;
            const note = mine ? 'Coming soon' : 'Not your role';
            return (
              <Pressable
                key={id}
                accessibilityRole="button"
                accessibilityLabel={open ? name : `${name}, ${note}`}
                accessibilityState={{ disabled: !open }}
                disabled={!open}
                onPress={() => pickRole(id)}
                className={`min-h-[60px] flex-row items-center gap-3 px-3.5 active:bg-page ${i > 0 ? 'border-t border-line' : ''}`}
              >
                <View className={`h-10 w-10 items-center justify-center rounded-[10px] ${open ? 'bg-brand-100' : 'bg-page'}`}>
                  <Icon size={20} color={open ? colors.brand800 : colors.muted} />
                </View>
                <View className="flex-1">
                  <Text className={`font-barlow-bold text-[15px] ${open ? 'text-ink' : 'text-muted'}`}>{name}</Text>
                  <Text className="font-barlow text-xs text-muted">{about}</Text>
                </View>
                {open ? (
                  <ChevronRight size={18} color={colors.muted} />
                ) : (
                  <Text className="font-barlow text-xs text-muted">{note}</Text>
                )}
              </Pressable>
            );
          })}
        </View>
      </Sheet>
    </KeyboardAvoidingView>
  );
}
