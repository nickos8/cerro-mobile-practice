import { useController } from 'react-hook-form';
import { Input } from './Input';

// An Input connected to React Hook Form.
export function TextField({ control, name, ...props }) {
  const { field, fieldState } = useController({ control, name });
  return (
    <Input
      inputRef={field.ref}
      value={field.value}
      onChangeText={field.onChange}
      onBlur={field.onBlur}
      error={fieldState.error?.message}
      {...props}
    />
  );
}
