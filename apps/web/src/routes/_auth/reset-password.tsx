import { createFileRoute } from '@tanstack/react-router';
import { ResetPasswordPage } from '@/features/auth/reset-password-page';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_auth/reset-password')({
  // Better Auth's reset link redirects here with ?token=…, or ?error=INVALID_TOKEN.
  validateSearch: (search: Record<string, unknown>): { token?: string; error?: string } => ({
    token: typeof search.token === 'string' ? search.token : undefined,
    error: typeof search.error === 'string' ? search.error : undefined,
  }),
  head: () => pageTitle('Choose a new password'),
  component: ResetPasswordPage,
});
