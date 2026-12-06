import { createFileRoute } from '@tanstack/react-router';
import { SignInPage } from '@/features/auth/sign-in-page';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_auth/sign-in')({
  // ?error= is set by Better Auth when Google sign-in is refused or cancelled.
  validateSearch: (search: Record<string, unknown>): { error?: string } => ({
    error: typeof search.error === 'string' ? search.error : undefined,
  }),
  head: () => pageTitle('Sign in'),
  component: SignInPage,
});
