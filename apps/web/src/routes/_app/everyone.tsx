import { createFileRoute } from '@tanstack/react-router';
import { PEOPLE_QUERY } from '@/features/everyone/graphql';
import { EveryonePage } from '@/features/everyone/everyone-page';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_app/everyone')({
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({
    q: typeof search.q === 'string' && search.q.trim() ? search.q : undefined,
  }),
  // Fresh on every visit, so wish counts include what colleagues added since. Typing in
  // the search only changes ?q= ('stay'), and filtering happens in the page.
  loader: async ({ context, cause }) => {
    if (cause === 'stay') return;
    await context.apolloClient.query({ query: PEOPLE_QUERY, fetchPolicy: 'network-only' });
  },
  head: () => pageTitle('Everyone'),
  component: EveryonePage,
});
