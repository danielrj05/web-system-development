import { z } from 'zod';

// Reglas del registro (son las mismas que se validan en el frontend)
export const userSchema = z.object({
  username: z.string().trim().min(3, 'Username must have at least 3 characters').max(30),
  name: z.string().trim().min(1, 'Name is required').max(100),
  password: z
    .string()
    .min(8, 'Password must have at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number'),
});

// En el login solo comprobamos que vengan los dos campos
export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});
