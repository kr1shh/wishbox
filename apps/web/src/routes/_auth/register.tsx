import { createFileRoute } from '@tanstack/react-router';
import { pageTitle } from '@/lib/head';

// Built in the next step.
export const Route = createFileRoute('/_auth/register')({
  head: () => pageTitle('Create account'),
  component: () => <h1 className="text-4xl font-medium">Create your account</h1>,
});
