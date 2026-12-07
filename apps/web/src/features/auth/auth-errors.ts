import { ALLOWED_EMAIL_DOMAIN } from '@wishbox/shared';

interface AuthError {
  code?: string;
  status?: number;
}

// Codes come from Better Auth, our auth hooks (apps/api/src/modules/auth/auth.ts),
// and Google redirects (?error=). Anything unknown gets the generic message.
const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD:
    'That email and password don’t match. Try again, or reset your password.',
  COMPANY_EMAIL_ONLY: `Use your @${ALLOWED_EMAIL_DOMAIN} account.`,
  ADMIN_PASSWORD_ONLY: 'This account signs in with its email and password, not Google.',
  ADMIN_EMAIL_SIGN_UP: 'This email address can’t be used to create an account.',
  USER_ALREADY_EXISTS: 'An account with this email already exists. Sign in instead.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    'An account with this email already exists. Sign in instead.',
  TOKEN_EXPIRED: 'That link has expired. Sign in and we’ll send you a new one.',
  INVALID_TOKEN: 'That link isn’t valid any more. Sign in and we’ll send you a new one.',
  USER_NOT_FOUND: 'That link isn’t valid any more. Sign in and we’ll send you a new one.',
  INVALID_USER: 'That link belongs to a different account. Sign out and open it again.',
  INVALID_PASSWORD: 'Your current password isn’t right.',
  FAILED_TO_UNLINK_LAST_ACCOUNT:
    'Google is your only way to sign in. Set a password first, then disconnect Google.',
  ACCOUNT_NOT_FOUND: 'That sign-in method is already disconnected.',
  access_denied: 'Google sign-in was cancelled.',
  account_not_linked: 'We couldn’t link your Google account. Sign in with your email and password.',
  unable_to_link_account:
    'We couldn’t link your Google account. Sign in with your email and password.',
};

/** Codes about the email address, shown under the email field rather than above the form. */
export const EMAIL_ERROR_CODES = new Set([
  'COMPANY_EMAIL_ONLY',
  'ADMIN_EMAIL_SIGN_UP',
  'USER_ALREADY_EXISTS',
  'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL',
]);

export function authErrorMessage(error: AuthError & { message?: string }): string {
  if (error.status === 429) return 'Too many attempts. Wait a minute and try again.';
  // Our own validation messages (WEAK_PASSWORD, INVALID_INPUT) are written for people.
  if ((error.code === 'WEAK_PASSWORD' || error.code === 'INVALID_INPUT') && error.message)
    return error.message;
  return (error.code && MESSAGES[error.code]) || 'Something went wrong. Try again in a moment.';
}
