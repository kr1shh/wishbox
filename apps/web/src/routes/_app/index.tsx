import { createFileRoute } from '@tanstack/react-router';
import { MyWishlistPage } from '@/features/wishlist/my-wishlist-page';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_app/')({
  head: () => pageTitle('My wishlist'),
  component: MyWishlistPage,
});
