import { createFileRoute } from '@tanstack/react-router';

// Placeholder until the auth and wishlist screens are built.
export const Route = createFileRoute('/')({
  component: Home,
});

function Home() {
  return (
    <main className="mx-auto max-w-content px-6 py-16">
      <h1 className="font-heading text-4xl font-semibold text-foreground">WishBox</h1>
      <p className="mt-2 text-muted-foreground">Tooling is set up.</p>
    </main>
  );
}
