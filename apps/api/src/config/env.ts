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
  // Proxy hops in front of the API whose X-Forwarded-For is trusted (1 on Vercel).
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  WEB_ORIGIN: z.url(),
  EXTRA_WEB_ORIGINS: z
    .string()
    .optional()
    .transform((v) =>
      v
        ? v
            .split(',')
            .map((o) => o.trim())
            .filter(Boolean)
        : [],
    )
    .pipe(z.array(z.url())),

  DATABASE_URL: z.url(),

  BETTER_AUTH_SECRET: z.string().min(32, 'BETTER_AUTH_SECRET must be at least 32 characters'),
  BETTER_AUTH_URL: z.url(),

  GOOGLE_CLIENT_ID: optional,
  GOOGLE_CLIENT_SECRET: optional,
  // SMTP wins over Resend when SMTP_USER and SMTP_PASS are set. Gmail: the account's
  // address and an app password (spaces are dropped, so paste it as Google shows it).
  SMTP_HOST: z.string().min(1).default('smtp.gmail.com'),
  SMTP_PORT: z.coerce.number().int().positive().default(465),
  SMTP_USER: optional,
  SMTP_PASS: optional.transform((v) => v?.replace(/\s+/g, '')),
  RESEND_API_KEY: optional,
  MAIL_FROM: z.string().min(1),

  ADMIN_EMAIL: z.email().transform((v) => v.toLowerCase()),
  ADMIN_PASSWORD_HASH: optional,
  ADMIN_NAME: optional,
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment variables:\n' + z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
export const isProduction = env.NODE_ENV === 'production';

/** Every web origin allowed to call the API (CORS) and Better Auth. */
export const webOrigins = [env.WEB_ORIGIN, ...env.EXTRA_WEB_ORIGINS];
