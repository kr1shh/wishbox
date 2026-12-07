import { createFileRoute } from '@tanstack/react-router';
import { RegisterPage } from '@/features/auth/register-page';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_auth/register')({
  head: () => pageTitle('Create account'),
  component: RegisterPage,
});
