import { z } from 'zod';

// The app refuses to start if .env is missing a value or a value is wrong.
export const envSchema = z.object({
  DATABASE_URL: z.string().startsWith('postgres'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  PORT: z.coerce.number().int().positive().default(3000),
});

export type Env = z.infer<typeof envSchema>;
