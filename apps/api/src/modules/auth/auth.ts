import { hash, verify } from 'argon2';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { env } from '../../config/env.js';
import { db } from '../../db/index.js';
import * as schema from '../../db/schema/index.js';

// Base Better Auth setup. The WishBox rules (planetmedia.in only, password-only
// admin, verification/reset emails via Resend) are added in the auth step.
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: [env.WEB_ORIGIN],
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  emailAndPassword: {
    enabled: true,
    // argon2 instead of the default scrypt, so ADMIN_PASSWORD_HASH (argon2)
    // can be stored directly as the admin's credential.
    password: {
      hash: (password) => hash(password),
      verify: ({ hash: stored, password }) => verify(stored, password),
    },
  },
  socialProviders:
    env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } }
      : {},
});

export type Auth = typeof auth;
