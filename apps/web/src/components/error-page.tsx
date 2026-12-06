import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { env } from '@/lib/env';

/** Shown when a route's loader or component throws. */
export function ErrorPage({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const retry = () => {
    reset();
    void router.invalidate();
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-content flex-col items-start justify-center gap-4 px-[clamp(20px,4vw,40px)] py-16">
      <h1 className="text-[clamp(34px,4vw,46px)] leading-[1.1] font-medium">
        Something went wrong
      </h1>
      <p className="max-w-[560px] text-base leading-relaxed text-muted-foreground">
        This page couldn’t load. Try again, and if it keeps happening, check back in a few minutes.
      </p>
      {env.isDev && error instanceof Error && (
        <pre className="max-w-full overflow-x-auto rounded-input bg-surface2 p-3 text-xs">
          {error.message}
        </pre>
      )}
      <div className="flex flex-wrap gap-2.5">
        <Button onClick={retry}>Try again</Button>
        <Button variant="outline" nativeButton={false} render={<Link to="/" />}>
          Back to WishBox
        </Button>
      </div>
    </main>
  );
}
