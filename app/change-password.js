import { Redirect, useRouter } from 'expo-router';
import { z } from 'zod';
import { changePassword } from '../src/api/auth';
import { Button } from '../src/components/Button';
import { ErrorText } from '../src/components/Input';
import { Screen } from '../src/components/Screen';
import { TextField } from '../src/components/TextField';
import { newPassword } from '../src/constants/formRules';
import { useSession } from '../src/store/session';
import { toast } from '../src/store/toast';
import { useServerForm } from '../src/utils/useServerForm';

const schema = z
  .object({ current: z.string().min(1, 'Enter your current password'), next: newPassword, again: z.string() })
  .refine((v) => v.next === v.again, { path: ['again'], message: "The passwords don't match" });

export default function ChangePassword() {
  const router = useRouter();
  const token = useSession((s) => s.token);
  const form = useServerForm({
    schema,
    defaultValues: { current: '', next: '', again: '' },
    send: async ({ current, next }) => {
      await changePassword(current, next);
      toast('Password changed');
      router.back();
    },
  });
  const box = { control: form.control, secureTextEntry: true, autoCapitalize: 'none' };
  if (!token) return <Redirect href="/" />;

  return (
    <Screen title="Change password" footer={<Button title="Change password" className="flex-1" onPress={form.submit} loading={form.sending} />}>
      <TextField {...box} name="current" label="Current password" autoComplete="current-password" />
      <TextField {...box} name="next" label="New password" placeholder="At least 8 characters" autoComplete="new-password" />
      <TextField {...box} name="again" label="New password again" autoComplete="new-password" onSubmitEditing={form.submit} />
      {form.serverError ? <ErrorText>{form.serverError}</ErrorText> : null}
    </Screen>
  );
}
