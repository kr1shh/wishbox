import { createFileRoute } from '@tanstack/react-router';
import { EveryonePage } from '@/features/everyone/everyone-page';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_app/everyone')({
  head: () => pageTitle('Everyone'),
  component: EveryonePage,
});
