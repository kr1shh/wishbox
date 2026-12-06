import { createFileRoute } from '@tanstack/react-router';
import { ProfilePage } from '@/features/profile/profile-page';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_app/profile')({
  head: () => pageTitle('Profile'),
  component: ProfilePage,
});
