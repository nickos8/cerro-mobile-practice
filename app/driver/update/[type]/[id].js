import { useCallback, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Text, View } from 'react-native';
import { recordDelivery } from '../../../../src/api/delivery';
import { acceptPickup, failPickup } from '../../../../src/api/pickup';
import { useTrips } from '../../../../src/api/trips';
import { Button } from '../../../../src/components/Button';
import { Choice } from '../../../../src/components/Choice';
import { Input } from '../../../../src/components/Input';
import { PhotoField } from '../../../../src/components/PhotoField';
import { Screen } from '../../../../src/components/Screen';
import { SignatureField } from '../../../../src/components/SignatureField';
import { TYPES } from '../../../../src/constants/manifestTypes';
import { manifestsOf } from '../../../../src/offline/tripView';
import { toast } from '../../../../src/store/toast';
import { getLocation } from '../../../../src/utils/location';
import { useDiscardGuard } from '../../../../src/utils/useDiscardGuard';

const STEPS = ['Details', 'Photo', 'Signature'];
const EMPTY = { choice: '', name: '', remarks: '', photo: null, signature: null };

// The same three steps for a pickup and a delivery, for a success and a failure.
export default function UpdateForm() {
  const { type, id, result, manifestId } = useLocalSearchParams();
  const router = useRouter();
  const { trips } = useTrips();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [drawing, setDrawing] = useState(false);

  const words = TYPES[type];
  const ok = result === 'ok';
  const record = trips.flatMap((t) => manifestsOf(t, type)).flatMap((m) => m.records).find((r) => r.id === Number(id));
  const change = (changes) => setForm((old) => ({ ...old, ...changes }));
  const signedName = form.name || (ok ? '' : record?.contact ?? '');

  // What each step needs before you can go on. A failure needs only a reason and remarks.
  const stepDone = [
    !!form.choice && (ok ? !!form.name.trim() : !!form.remarks.trim()),
    !ok || !!form.photo,
    !ok || (!!form.signature && !!form.name.trim()),
  ];
  const lastStep = step === STEPS.length - 1;

  const stepBack = useCallback(() => {
    if (sending) return true;
    if (step === 0) return false;
    setStep(step - 1);
    return true;
  }, [step, sending]);
  const leave = useDiscardGuard(form !== EMPTY, stepBack);

  async function send() {
    const shared = { photo: form.photo, signature: form.signature?.image ?? null, remarks: form.remarks.trim() };
    const name = signedName.trim();
    if (type === 'pickup') {
      return ok
        ? acceptPickup({ trnId: record.id, releasedByType: form.choice, releasedBy: name, ...shared })
        : failPickup({ trnId: record.id, reason: form.choice, signedBy: name, ...shared });
    }
    const outcome = ok
      ? { result: 'delivered', received_by_type: form.choice, received_by: name }
      : { result: 'failed', reason: form.choice };
    const location = await getLocation();
    return recordDelivery({ dmId: Number(manifestId), result: { hwb_id: record.id, ...outcome, ...shared, signed_by: name, location } });
  }

  async function submit() {
    setSending(true);
    try {
      const { state, note } = await send();
      if (state === 'failed') return Alert.alert('The server refused this', note);
      if (state === 'already_inputted') {
        toast('Already inputted');
        return router.back();
      }
      const message = `${ok ? words.success : `${words.failure} saved`}${state === 'waiting' ? ". It's sent when you're back online." : ''}`;
      toast(message);
      if (!ok) return router.back();
      const pathname = type === 'pickup' ? '/driver/labels/[id]' : '/hwb/[id]';
      // Not `replace`: the HWB is outside the driver screens, so that would close all of them.
      router.back();
      router.push({ pathname, params: { id: record.id, done: '1' } });
    } catch {
      Alert.alert("It wasn't saved", 'This phone could not save the update. Try again.');
    } finally {
      setSending(false);
    }
  }

  if (!record) return <Screen title={words.title}><Text className="font-barlow text-base text-muted">This record is not on your trips any more.</Text></Screen>;

  return (
    <Screen
      title={ok ? words.success.replace('successful', 'details') : words.failure}
      subtitle={`${record.trn_no} · ${record[words.who]}`}
      onBack={() => stepBack() || leave()}
      scrollEnabled={!drawing}
      footer={
        <>
          <Button title={step === 0 ? 'Cancel' : 'Back'} variant="outline" disabled={sending} onPress={() => stepBack() || leave()} />
          <Button
            title={lastStep ? 'Submit' : 'Next'}
            variant={ok ? 'primary' : 'danger'}
            className="flex-1"
            disabled={!stepDone[step]}
            loading={sending}
            onPress={lastStep ? submit : () => setStep(step + 1)}
          />
        </>
      }
    >
      <View className="flex-row gap-2" accessibilityLabel={`Step ${step + 1} of 3, ${STEPS[step]}`}>
        {STEPS.map((name, i) => (
          <View key={name} className="flex-1 gap-1.5">
            <View className={`h-1.5 rounded-full ${i > step ? 'bg-line' : ok ? 'bg-brand' : 'bg-danger'}`} />
            <Text className={`text-xs ${i === step ? 'font-barlow-bold text-ink' : 'font-barlow text-muted'}`}>{i + 1}. {name}</Text>
          </View>
        ))}
      </View>

      {step === 0 ? (
        <View className="gap-4">
          <Choice
            label={`${ok ? words.byLabel : words.reasonLabel} *`}
            options={ok ? words.byOptions : words.reasons}
            value={form.choice}
            onChange={(choice) => change({ choice })}
          />
          {ok ? <Input label={`${words.nameLabel} *`} value={form.name} onChangeText={(name) => change({ name })} autoCapitalize="words" placeholder={record.contact} /> : null}
          <Input label={ok ? 'Remarks (optional)' : 'Remarks *'} value={form.remarks} onChangeText={(remarks) => change({ remarks })} multiline />
        </View>
      ) : null}

      {step === 1 ? (
        <View className="gap-2">
          <Text className="font-barlow text-sm text-ink">Photo proof{ok ? ' *' : ' (optional)'}</Text>
          <PhotoField label="Take photo" note={ok ? words.photoOk : words.photoFail} value={form.photo} onChange={(photo) => change({ photo })} />
        </View>
      ) : null}

      {step === 2 ? (
        <View className="gap-4">
          <SignatureField value={form.signature} onChange={(signature) => change({ signature })} onDrawing={setDrawing} />
          <Text className="font-barlow text-[13px] text-muted">{ok ? words.signOk : 'Signature of the person on site, if anyone.'}</Text>
          <Input label="Printed name" value={signedName} onChangeText={(name) => change({ name })} autoCapitalize="words" />
        </View>
      ) : null}
    </Screen>
  );
}
