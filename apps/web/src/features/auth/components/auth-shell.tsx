import type { ReactNode } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { AuthHero } from './auth-hero';

/** Hero panel plus form panel, stacked on phones. Used by the auth screens and the welcome step. */
export function AuthShell({
  variant,
  children,
}: {
  variant?: 'sign-in' | 'register';
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-wrap">
      <AuthHero variant={variant} />
      <div className="flex min-w-0 flex-[1_1_400px] flex-col px-[clamp(20px,5vw,64px)] pt-6 pb-12">
        <div className="flex justify-end">
          <ThemeToggle />
        </div>
        <main className="flex flex-1 items-center justify-center pt-4">
          <div className="w-full max-w-105">{children}</div>
        </main>
      </div>
    </div>
  );
}
