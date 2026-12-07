import { createFileRoute } from '@tanstack/react-router';
import { ForgotPasswordPage } from '@/features/auth/forgot-password-page';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_auth/forgot-password')({
  head: () => pageTitle('Forgot password'),
  component: ForgotPasswordPage,
});
