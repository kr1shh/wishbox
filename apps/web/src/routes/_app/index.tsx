import { createFileRoute } from '@tanstack/react-router';
import { MY_WISHLIST_QUERY } from '@/features/wishlist/graphql';
import { MyWishlistPage } from '@/features/wishlist/my-wishlist-page';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_app/')({
  // Fetched before the page renders, so the page reads it from the cache without a spinner.
  loader: async ({ context }) => {
    await context.apolloClient.query({ query: MY_WISHLIST_QUERY });
  },
  head: () => pageTitle('My wishlist'),
  component: MyWishlistPage,
});
