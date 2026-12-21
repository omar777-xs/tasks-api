import { z } from 'zod';

// The app refuses to start if .env is missing a value or a value is wrong.
export const envSchema = z.object({
  DATABASE_URL: z.string().startsWith('postgres'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  PORT: z.coerce.number().int().positive().default(3000),
  // Behind a proxy or load balancer (Render, Railway, Nginx): how many hops to trust, so the rate
  // limit sees each visitor's own address and not the proxy's. 0 = the app is reached directly.
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),
});

export type Env = z.infer<typeof envSchema>;
