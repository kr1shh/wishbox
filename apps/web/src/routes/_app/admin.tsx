import { createFileRoute, redirect } from '@tanstack/react-router';
import { AdminPage } from '@/features/admin/admin-page';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_app/admin')({
  beforeLoad: ({ context }) => {
    if (!context.viewer.isAdmin) throw redirect({ to: '/' });
  },
  head: () => pageTitle('Admin'),
  component: AdminPage,
});
