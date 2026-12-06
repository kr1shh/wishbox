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
