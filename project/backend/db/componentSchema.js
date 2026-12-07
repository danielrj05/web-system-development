import { z } from 'zod';

export const componentSchema = z.object({
  name: z.string().trim().min(1).max(100),
  category: z.string().trim().min(1).max(50),
  price: z.number().int().min(1).max(100000),
  quantity: z.number().int().min(1).max(100),
});

// 2147483647 es el valor máximo de una columna integer en PostgreSQL
export const idSchema = z.number().int().min(1).max(2147483647);
