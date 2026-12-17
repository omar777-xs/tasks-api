// Prisma 7 reads its settings from here (not from schema.prisma).
// .env is not loaded automatically any more, so load it first.
import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // process.env (not env()) so `npm ci` still works before .env exists
    url: process.env.DATABASE_URL,
  },
});
