import { Text, TextInput, View } from 'react-native';
import { useColors } from '../theme';

// A labelled text box with an optional error or hint underneath.
export function Input({ label, error, hint, multiline = false, inputRef, className = '', ...inputProps }) {
  const colors = useColors();
  return (
    <View className={`gap-2 ${className}`}>
      {label ? <Text className="font-barlow text-sm text-ink">{label}</Text> : null}
      <TextInput
        ref={inputRef}
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        className={`rounded-lg border bg-card px-3 font-barlow text-base text-ink ${multiline ? 'min-h-[96px] py-2.5' : 'h-11 py-0'} ${
          error ? 'border-danger' : 'border-line focus:border-brand-700'
        }`}
        {...inputProps}
      />
      {error ? <ErrorText>{error}</ErrorText> : hint ? <Text className="font-barlow text-[13px] text-muted">{hint}</Text> : null}
    </View>
  );
}

export function ErrorText({ children }) {
  return (
    <Text accessibilityRole="alert" className="font-barlow text-sm text-danger-800">
      {children}
    </Text>
  );
}
