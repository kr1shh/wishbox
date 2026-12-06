import { createFileRoute } from '@tanstack/react-router';
import { pageTitle } from '@/lib/head';

// Built with the password reset step.
export const Route = createFileRoute('/_auth/forgot-password')({
  head: () => pageTitle('Forgot password'),
  component: () => <h1 className="text-4xl font-medium">Reset your password</h1>,
});
