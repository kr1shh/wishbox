import { Logger } from '@nestjs/common';
import {
  ALLOWED_EMAIL_DOMAIN,
  departmentSchema,
  passwordSchema,
  userNameSchema,
} from '@wishbox/shared';
import { waitUntil } from '@vercel/functions';
import { hash, verify } from 'argon2';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { APIError, createAuthMiddleware, getSessionFromCtx } from 'better-auth/api';
import { eq } from 'drizzle-orm';
import type { z } from 'zod';
import { env, isProduction, webOrigins } from '../../config/env.js';
import { db } from '../../db/index.js';
import * as schema from '../../db/schema/index.js';
import { sendMail } from '../mail/mail.js';
import { resetPasswordMessage, verifyEmailMessage } from '../mail/templates.js';
import { isAdminEmail } from './admin.js';

const logger = new Logger('Auth');

export const CLIENT_IP_HEADER = 'x-wishbox-client-ip';

const isCompanyEmail = (email: string) => email.toLowerCase().endsWith(`@${ALLOWED_EMAIL_DOMAIN}`);

// The code survives Better Auth's OAuth error redirect (?error=CODE), so the web app can show the right message.
const forbidden = (code: string, message: string) => new APIError('FORBIDDEN', { code, message });

const ADMIN_PASSWORD_ONLY = 'This account can only sign in with its password.';
const COMPANY_EMAIL_ONLY = `Use your @${ALLOWED_EMAIL_DOMAIN} email address.`;

function validate(schema: z.ZodType, value: unknown, code = 'INVALID_INPUT') {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new APIError('BAD_REQUEST', { code, message: result.error.issues[0]?.message });
  }
}

const validatePassword = (value: unknown) => validate(passwordSchema, value, 'WEAK_PASSWORD');

async function rejectIfAdminSession(
  ctx: Parameters<typeof getSessionFromCtx>[0],
  code: string,
  message: string,
) {
  const session = await getSessionFromCtx(ctx);
  if (session && isAdminEmail(session.user.email)) throw forbidden(code, message);
}

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: webOrigins,
  database: drizzleAdapter(db, { provider: 'pg', schema }),

  user: {
    additionalFields: {
      department: { type: 'string', required: false, input: true },
      aboutMe: { type: 'string', required: false, input: false, defaultValue: '' },
    },
  },

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    password: {
      hash: (password) => hash(password),
      verify: ({ hash: stored, password }) => verify(stored, password),
    },
    sendResetPassword: async ({ user, url }) => {
      if (isAdminEmail(user.email)) {
        logger.warn('Password reset requested for the admin account; ignored.');
        return;
      }
      waitUntil(sendMail(resetPasswordMessage(user.email, user.name, url)));
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      waitUntil(sendMail(verifyEmailMessage(user.email, user.name, url)));
    },
  },

  socialProviders:
    env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
            hd: ALLOWED_EMAIL_DOMAIN,
            prompt: 'select_account',
          },
        }
      : {},

  account: {
    accountLinking: { enabled: true, trustedProviders: ['google'] },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      switch (ctx.path) {
        case '/sign-up/email': {
          const email = String(ctx.body?.email ?? '');
          if (!isCompanyEmail(email)) throw forbidden('COMPANY_EMAIL_ONLY', COMPANY_EMAIL_ONLY);
          if (isAdminEmail(email))
            throw forbidden('ADMIN_EMAIL_SIGN_UP', 'This email address cannot be used to sign up.');
          validate(userNameSchema, ctx.body?.name);
          validate(departmentSchema, ctx.body?.department);
          validatePassword(ctx.body?.password);
          return;
        }
        case '/reset-password':
          validatePassword(ctx.body?.newPassword);
          return;
        case '/update-user': {
          if (ctx.body?.image !== undefined)
            throw forbidden('PHOTO_NOT_EDITABLE', 'Profile photos cannot be changed.');
          if (ctx.body?.name !== undefined) validate(userNameSchema, ctx.body.name);
          if (ctx.body?.department !== undefined) validate(departmentSchema, ctx.body.department);
          return;
        }
        case '/change-password':
          await rejectIfAdminSession(
            ctx,
            'ADMIN_PASSWORD_ON_SERVER',
            'The admin password is managed on the server.',
          );
          validatePassword(ctx.body?.newPassword);
          return;
        case '/link-social':
          return rejectIfAdminSession(ctx, 'ADMIN_PASSWORD_ONLY', ADMIN_PASSWORD_ONLY);
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (!isCompanyEmail(user.email))
            throw forbidden('COMPANY_EMAIL_ONLY', COMPANY_EMAIL_ONLY);
          if (isAdminEmail(user.email)) throw forbidden('ADMIN_PASSWORD_ONLY', ADMIN_PASSWORD_ONLY);
        },
      },
    },
    account: {
      create: {
        before: async (account) => {
          if (account.providerId === 'credential') return;
          const [owner] = await db
            .select({ email: schema.user.email })
            .from(schema.user)
            .where(eq(schema.user.id, account.userId));
          if (owner && isAdminEmail(owner.email))
            throw forbidden('ADMIN_PASSWORD_ONLY', ADMIN_PASSWORD_ONLY);
        },
      },
    },
  },

  rateLimit: { enabled: true },

  advanced: {
    cookiePrefix: 'wishbox',
    ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
    useSecureCookies: isProduction,
    defaultCookieAttributes: { httpOnly: true, sameSite: 'lax' },
  },

  onAPIError: { errorURL: `${env.WEB_ORIGIN}/sign-in` },
});

export type Auth = typeof auth;
export type AuthUser = Auth['$Infer']['Session']['user'];
