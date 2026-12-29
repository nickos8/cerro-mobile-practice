import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Text } from 'react-native';
import { z } from 'zod';
import { signUp } from '../src/api/auth';
import { Button } from '../src/components/Button';
import { ErrorText } from '../src/components/Input';
import { Rows, SwitchRow } from '../src/components/Row';
import { Screen } from '../src/components/Screen';
import { TextField } from '../src/components/TextField';
import { email, filled, newPassword } from '../src/constants/formRules';
import { useServerForm } from '../src/utils/useServerForm';

const schema = z.object({
  company: filled('Enter your company name'),
  name: filled('Enter your name'),
  email,
  mobile: filled('Enter your mobile number'),
  password: newPassword,
});

export default function SignUp() {
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);
  const [done, setDone] = useState(false);
  const form = useServerForm({
    schema,
    defaultValues: { company: '', name: '', email: '', mobile: '', password: '' },
    send: async (values) => { await signUp(values); setDone(true); },
  });
  const back = () => router.back();
  const { control } = form;

  if (done) {
    return (
      <Screen title="Account created" onBack={back} footer={<Button title="Go to sign in" className="flex-1" onPress={back} />}>
        <Text className="font-barlow text-base text-ink">You can sign in with your email now. In the real system you would first get an email to confirm it.</Text>
      </Screen>
    );
  }
  return (
    <Screen
      title="Sign up"
      subtitle="Book pickups, track shipments and get your proof of delivery."
      onBack={back}
      footer={<Button title="Create account" className="flex-1" onPress={form.submit} loading={form.sending} disabled={!agreed} />}
    >
      <TextField control={control} name="company" label="Company name" placeholder="e.g. Example Sales Inc." />
      <TextField control={control} name="name" label="Full name" autoCapitalize="words" autoComplete="name" />
      <TextField control={control} name="email" label="Work email" placeholder="you@company.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <TextField control={control} name="mobile" label="Mobile number" placeholder="+63 9XX XXX XXXX" keyboardType="phone-pad" autoComplete="tel" />
      <TextField control={control} name="password" label="Password" placeholder="At least 8 characters" secureTextEntry autoCapitalize="none" autoComplete="new-password" />
      <Rows><SwitchRow label="I agree to the Terms of Service and Privacy Policy" value={agreed} onChange={setAgreed} /></Rows>
      {form.serverError ? <ErrorText>{form.serverError}</ErrorText> : null}
    </Screen>
  );
}
