import { Link, useMatch } from '@tanstack/react-router';
import type { Viewer } from '@/features/session/session';
import { ThemeToggle } from './theme-toggle';
import { UserAvatar } from './user-avatar';

const tabClass =
  'border-b-2 border-transparent px-3.5 py-3 text-[15px] font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:border-gold aria-[current=page]:font-semibold aria-[current=page]:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none';

export function AppHeader({ viewer }: { viewer: Viewer }) {
  // A colleague's page belongs under Everyone.
  const onPerson = !!useMatch({ from: '/_app/people/$personId', shouldThrow: false });
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-content flex-col gap-2.5 px-[clamp(20px,4vw,40px)] pt-4">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 text-foreground">
            <svg
              aria-hidden="true"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              className="stroke-gold"
              strokeWidth="1.6"
              strokeLinejoin="round"
            >
              <path d="M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
            </svg>
            <span className="font-heading text-[21px] font-semibold tracking-[-0.01em]">
              WishBox
            </span>
          </Link>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              to="/profile"
              aria-label="Your profile"
              className="rounded-full focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <UserAvatar name={viewer.name} image={viewer.image} />
            </Link>
          </div>
        </div>
        <nav aria-label="Main" className="-mx-3.5 flex gap-1 overflow-x-auto">
          <Link to="/" activeOptions={{ exact: true }} className={tabClass}>
            My wishlist
          </Link>
          <Link to="/everyone" className={tabClass} aria-current={onPerson ? 'page' : undefined}>
            Everyone
          </Link>
          {viewer.isAdmin && (
            <Link to="/admin" className={tabClass}>
              Admin
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
