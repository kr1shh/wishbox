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
  access_denied: 'Google sign-in was cancelled.',
  account_not_linked: 'We couldn’t link your Google account. Sign in with your email and password.',
  unable_to_link_account:
    'We couldn’t link your Google account. Sign in with your email and password.',
};

export function authErrorMessage(error: AuthError): string {
  if (error.status === 429) return 'Too many attempts. Wait a minute and try again.';
  return (error.code && MESSAGES[error.code]) || 'Something went wrong. Try again in a moment.';
}
