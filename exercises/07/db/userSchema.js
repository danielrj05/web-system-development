import { z } from 'zod';

export const userSchema = z.object({
  username: z.string().trim().min(3, 'username must have at least 3 characters'),
  password: z.string().min(8, 'password must have at least 8 characters'),
});

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'username is required'),
  password: z.string().min(1, 'password is required'),
});
