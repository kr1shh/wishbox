import { createFileRoute } from '@tanstack/react-router';
import { ProfilePage } from '@/features/profile/profile-page';
import { MY_WISHLIST_QUERY } from '@/features/wishlist/graphql';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_app/profile')({
  // ?error= is set by Better Auth when connecting Google fails.
  validateSearch: (search: Record<string, unknown>): { error?: string } => ({
    error: typeof search.error === 'string' ? search.error : undefined,
  }),
  loader: async ({ context }) => {
    await context.apolloClient.query({ query: MY_WISHLIST_QUERY });
  },
  head: () => pageTitle('Your profile'),
  component: ProfilePage,
});
