import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Text } from 'react-native';
import { z } from 'zod';
import { forgotPassword } from '../src/api/auth';
import { Button } from '../src/components/Button';
import { ErrorText } from '../src/components/Input';
import { Screen } from '../src/components/Screen';
import { TextField } from '../src/components/TextField';
import { email } from '../src/constants/formRules';
import { useServerForm } from '../src/utils/useServerForm';

export default function ForgotPassword() {
  const router = useRouter();
  const [answer, setAnswer] = useState('');
  const form = useServerForm({
    schema: z.object({ email }),
    defaultValues: { email: '' },
    send: async (values) => setAnswer((await forgotPassword(values.email)).message),
  });
  const back = () => router.back();

  return (
    <Screen
      title="Forgot password"
      onBack={back}
      footer={answer ? <Button title="Back to sign in" className="flex-1" onPress={back} /> : <Button title="Send reset link" className="flex-1" onPress={form.submit} loading={form.sending} />}
    >
      {answer ? (
        <Text className="font-barlow text-base text-ink">{answer} (The practice server doesn&apos;t really send email.)</Text>
      ) : (
        <>
          <Text className="font-barlow text-base text-muted">Enter your email. We send you a link to choose a new password.</Text>
          <TextField control={form.control} name="email" label="Email" placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" onSubmitEditing={form.submit} />
          {form.serverError ? <ErrorText>{form.serverError}</ErrorText> : null}
        </>
      )}
    </Screen>
  );
}
