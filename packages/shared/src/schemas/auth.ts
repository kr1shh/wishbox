import { z } from 'zod';
import { ALLOWED_EMAIL_DOMAIN } from '../constants.js';

export const isCompanyEmail = (email: string) =>
  email.trim().toLowerCase().endsWith(`@${ALLOWED_EMAIL_DOMAIN}`);

export const companyEmailSchema = z
  .string()
  .trim()
  .min(1, 'Enter your work email')
  .pipe(z.email('Enter a valid email address'))
  .refine(isCompanyEmail, `Use your @${ALLOWED_EMAIL_DOMAIN} email address`);

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

/** Checked on the server for sign-up, reset and change, and in every password form. */
export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(PASSWORD_MAX_LENGTH, `Use ${PASSWORD_MAX_LENGTH} characters or fewer`)
  .regex(/\d/, 'Include at least one number');
