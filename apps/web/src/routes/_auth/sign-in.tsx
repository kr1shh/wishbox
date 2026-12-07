import { createFileRoute } from '@tanstack/react-router';
import { SignInPage } from '@/features/auth/sign-in-page';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_auth/sign-in')({
  // ?error= is set by Better Auth when Google sign-in is refused or a link is bad;
  // ?reset=true by the reset password page after a successful change.
  validateSearch: (search: Record<string, unknown>): { error?: string; reset?: boolean } => ({
    error: typeof search.error === 'string' ? search.error : undefined,
    reset: search.reset === true || search.reset === 'true' ? true : undefined,
  }),
  head: () => pageTitle('Sign in'),
  component: SignInPage,
});
