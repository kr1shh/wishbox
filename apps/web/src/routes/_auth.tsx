import { Outlet, createFileRoute, redirect } from '@tanstack/react-router';
import { fetchViewer, safeRedirect } from '@/features/session/session';

/** Sign-in and registration screens: signed-in users go straight to the app. */
export const Route = createFileRoute('/_auth')({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  beforeLoad: async ({ context, search }) => {
    if (await fetchViewer(context.apolloClient))
      throw redirect({ href: safeRedirect(search.redirect) });
  },
  component: Outlet,
});
