import { z } from 'zod';

export const email = z.string().trim().pipe(z.email('Enter a valid email'));
export const newPassword = z.string().min(8, 'Use at least 8 characters');
export const filled = (message) => z.string().trim().min(1, message);
