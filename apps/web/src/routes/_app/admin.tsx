import { createFileRoute, redirect } from '@tanstack/react-router';
import { AdminPage } from '@/features/admin/admin-page';
import { ADMIN_QUERY } from '@/features/admin/graphql';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_app/admin')({
  // Only hides the page; every admin query and mutation is checked on the server.
  beforeLoad: ({ context }) => {
    if (!context.viewer.isAdmin) throw redirect({ to: '/' });
  },
  // Fresh on every visit: who has a list changes while the admin is away.
  loader: async ({ context }) => {
    await context.apolloClient.query({ query: ADMIN_QUERY, fetchPolicy: 'network-only' });
  },
  head: () => pageTitle('Admin'),
  component: AdminPage,
});
