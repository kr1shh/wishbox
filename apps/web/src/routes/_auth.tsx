import { Outlet, createFileRoute, redirect, useMatch } from '@tanstack/react-router';
import { ThemeToggle } from '@/components/theme-toggle';
import { AuthHero } from '@/features/auth/components/auth-hero';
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
    <div className="flex min-h-dvh flex-wrap">
      <AuthHero variant={onRegister ? 'register' : 'sign-in'} />
      <div className="flex min-w-0 flex-[1_1_400px] flex-col px-[clamp(20px,5vw,64px)] pt-6 pb-12">
        <div className="flex justify-end">
          <ThemeToggle />
        </div>
        <main className="flex flex-1 items-center justify-center pt-4">
          <div className="w-full max-w-105">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
