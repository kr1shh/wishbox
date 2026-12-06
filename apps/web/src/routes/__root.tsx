import type { ApolloClient } from '@apollo/client';
import { HeadContent, Link, Outlet, createRootRouteWithContext } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import { Toaster } from '@/components/ui/sonner';
import { pageTitle } from '@/lib/head';

export interface RouterContext {
  apolloClient: ApolloClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => pageTitle(),
  component: RootLayout,
  notFoundComponent: NotFound,
});

function RootLayout() {
  return (
    <>
      <HeadContent />
      <Outlet />
      <Toaster position="top-center" />
      {/* Renders nothing in production builds. */}
      <TanStackRouterDevtools position="bottom-right" />
    </>
  );
}

function NotFound() {
  return (
    <main className="mx-auto flex max-w-content flex-col items-start gap-3 px-[clamp(20px,4vw,40px)] py-16">
      <h1 className="text-4xl font-medium">Page not found</h1>
      <Link to="/" className="text-link underline underline-offset-4">
        Back to WishBox
      </Link>
    </main>
  );
}
