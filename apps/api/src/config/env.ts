import { existsSync } from 'node:fs';
import { z } from 'zod';

// Load apps/api/.env before anything reads process.env. Every module that needs
// configuration imports `env` from here, so this runs first.
if (existsSync('.env')) process.loadEnvFile('.env');

const optional = z
  .string()
  .optional()
  .transform((v) => (v ? v : undefined));

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  WEB_ORIGIN: z.url(),

  DATABASE_URL: z.url(),

  BETTER_AUTH_SECRET: z.string().min(32, 'BETTER_AUTH_SECRET must be at least 32 characters'),
  BETTER_AUTH_URL: z.url(),

  // Optional in development so the app can start before these are set up.
  GOOGLE_CLIENT_ID: optional,
  GOOGLE_CLIENT_SECRET: optional,
  RESEND_API_KEY: optional,
  MAIL_FROM: z.string().min(1),

  ADMIN_EMAIL: z.email(),
  ADMIN_PASSWORD_HASH: optional,
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment variables:\n' + z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
export const isProduction = env.NODE_ENV === 'production';
