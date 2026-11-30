import { z } from 'zod';

export const bookSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  author: z.string().trim().min(1, 'Author is required'),
  year: z.number().int().min(0).max(2100),
});

export const idSchema = z.number().int().min(1).max(2147483647);
