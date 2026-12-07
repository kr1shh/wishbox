import { Outlet, createFileRoute, redirect, useMatch } from '@tanstack/react-router';
import { AuthShell } from '@/features/auth/components/auth-shell';
import { fetchViewer, safeRedirect } from '@/features/session/session';

/** Sign-in and registration screens: hero panel plus form panel. Signed-in users go straight to the app. */
export const Route = createFileRoute('/_auth')({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  beforeLoad: async ({ context, search, location }) => {
    // A reset link must work even in a browser where someone is still signed in.
    if (location.pathname === '/reset-password') return;
    if (await fetchViewer(context.apolloClient))
      throw redirect({ href: safeRedirect(search.redirect) });
  },
  component: AuthLayout,
});

function AuthLayout() {
  const onRegister = !!useMatch({ from: '/_auth/register', shouldThrow: false });
  return (
    <AuthShell variant={onRegister ? 'register' : 'sign-in'}>
      <Outlet />
    </AuthShell>
  );
}
