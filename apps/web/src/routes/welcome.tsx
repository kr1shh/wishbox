import { createFileRoute, redirect } from '@tanstack/react-router';
import { AuthShell } from '@/features/auth/components/auth-shell';
import { WelcomePage } from '@/features/auth/welcome-page';
import { requireViewer, safeRedirect } from '@/features/session/session';
import { pageTitle } from '@/lib/head';

/** One-time step for Google sign-ups, who have no department yet. */
export const Route = createFileRoute('/welcome')({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  beforeLoad: async ({ context, location, search }) => {
    const viewer = await requireViewer(context.apolloClient, location.href);
    if (!viewer.needsDepartment) throw redirect({ href: safeRedirect(search.redirect) });
    return { viewer };
  },
  head: () => pageTitle('Welcome'),
  component: () => (
    <AuthShell>
      <WelcomePage />
    </AuthShell>
  ),
});
