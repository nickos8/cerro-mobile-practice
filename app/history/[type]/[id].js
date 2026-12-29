import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import { useRecord } from '../../../src/api/history';
import { Screen } from '../../../src/components/Screen';
import { StatusBadge } from '../../../src/components/StatusBadge';
import { BRAND } from '../../../src/theme';
import { dayAndTime } from '../../../src/utils/dates';
import { count, join } from '../../../src/utils/words';

// Every step of one TN or HWB, newest first: the office's steps and the driver's.
export default function History() {
  const { type, id } = useLocalSearchParams();
  const { record, waiting, isPending } = useRecord(type, id);
  const steps = record?.history.toReversed() ?? [];

  return (
    <Screen title="History" subtitle={record && (record.hwb_no ?? record.trn_no)}>
      {record ? (
        <View className="gap-1 rounded-xl border border-line bg-card p-4">
          <Text className="font-barlow-bold text-base text-ink">{record.shipper === record.consignee ? record.shipper : `${record.shipper} → ${record.consignee}`}</Text>
          <Text className="font-barlow text-[13px] text-muted">{join([record.address, count(record.packages, 'pc')])}</Text>
        </View>
      ) : null}
      {waiting ? <View className="rounded-xl bg-warn-50 p-4"><Text className="font-barlow-bold text-sm text-warn-800">Your update is on this phone, waiting to send.</Text></View> : null}

      <View className="rounded-xl border border-line bg-card p-4">
        {steps.map((step, i) => (
          <View key={`${step.status}-${step.at}`} className="flex-row gap-3">
            <View className="w-5 items-center">
              <View className={`mt-1 rounded-full ${i === 0 ? 'h-[18px] w-[18px] border-4 border-brand-100 bg-brand' : 'h-3 w-3 bg-brand-700'}`} />
              {i < steps.length - 1 ? <View className="w-0.5 flex-1 bg-line" /> : null}
            </View>
            <View className="flex-1 pb-5">
              <View className="flex-row items-center gap-2">
                <Text className={`flex-1 font-barlow-bold text-[15px] ${i === 0 ? 'text-brand-800' : 'text-ink'}`}>{step.status}</Text>
                <StatusBadge label={step.source === 'mobile' ? 'Mobile' : 'Web'} tone={step.source === 'mobile' ? 'teal' : 'gray'} />
              </View>
              <Text className="font-barlow text-[13px] text-muted">{dayAndTime(step.at)} · {step.by}</Text>
              {step.remarks ? <Text className="font-barlow text-[13px] text-ink">{step.remarks}</Text> : null}
            </View>
          </View>
        ))}
        {!record ? (isPending ? <ActivityIndicator color={BRAND} /> : <Text className="font-barlow text-base text-muted">The history couldn&apos;t be loaded.</Text>) : null}
      </View>
    </Screen>
  );
}
