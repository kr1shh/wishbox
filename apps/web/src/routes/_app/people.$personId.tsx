import { createFileRoute } from '@tanstack/react-router';
import { PageHeader } from '@/components/page-header';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_app/people/$personId')({
  head: () => pageTitle('Wishlist'),
  component: () => <PageHeader heading="Wishlist" />,
});
