import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { errorMessage } from '../api/client';

// React Hook Form with a Zod check and room for the server's own error.
export function useServerForm({ schema, defaultValues, send }) {
  const [serverError, setServerError] = useState('');
  const { control, handleSubmit, setFocus, formState } = useForm({ resolver: zodResolver(schema), defaultValues });

  const submit = handleSubmit(async (values) => {
    setServerError('');
    try {
      await send(values);
    } catch (error) {
      setServerError(errorMessage(error));
    }
  });
  return { control, submit, setFocus, serverError, sending: formState.isSubmitting };
}
