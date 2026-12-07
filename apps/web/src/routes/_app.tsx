import { Outlet, createFileRoute, redirect } from '@tanstack/react-router';
import { AppHeader } from '@/components/app-header';
import { requireViewer } from '@/features/session/session';

/** Every signed-in screen: guards the session and renders the header. */
export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ context, location }) => {
    const viewer = await requireViewer(context.apolloClient, location.href);
    // Google sign-ups arrive without a department; ask for it before anything else.
    if (viewer.needsDepartment)
      throw redirect({ to: '/welcome', search: { redirect: location.href } });
    return { viewer };
  },
  component: AppLayout,
});

function AppLayout() {
  const { viewer } = Route.useRouteContext();
  return (
    <div className="min-h-dvh">
      <AppHeader viewer={viewer} />
      <main className="mx-auto max-w-content px-[clamp(20px,4vw,40px)] pt-10 pb-18">
        <Outlet />
      </main>
    </div>
  );
}
