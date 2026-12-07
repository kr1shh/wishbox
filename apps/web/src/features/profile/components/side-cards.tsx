import { useApolloClient, useSuspenseQuery } from '@apollo/client/react';
import { Link, useRouter } from '@tanstack/react-router';
import { LogOutIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { signOut, type Viewer } from '@/features/session/session';
import { MY_WISHLIST_QUERY } from '@/features/wishlist/graphql';
import { formatDay } from '@/lib/dates';

export function WishlistSummaryCard() {
  const { data } = useSuspenseQuery(MY_WISHLIST_QUERY);
  const { items, aboutMe, settings } = data.myWishlist;
  const count = items.length;

  return (
    <section
      aria-labelledby="sum-h"
      className="flex flex-col gap-3.5 rounded-card bg-hero p-6 text-on-hero"
    >
      <h2
        id="sum-h"
        className="font-sans text-[13px] font-semibold tracking-[0.08em] text-hero-muted uppercase"
      >
        Your wishlist
      </h2>
      <p className="flex flex-wrap items-baseline gap-x-2.5">
        <span className="font-heading text-[40px] leading-none font-medium">{count}</span>
        <span className="text-[15px] text-hero-muted">
          {count === 1 ? 'wish' : 'wishes'} · {aboutMe ? 'About me added' : 'No About me yet'}
        </span>
      </p>
      <p className="text-sm leading-[1.55] text-hero-muted">
        {settings.locked
          ? 'Lists are locked now.'
          : settings.lockDate
            ? `You can edit until ${formatDay(settings.lockDate)}.`
            : 'You can edit any time.'}
      </p>
      <Link
        to="/"
        className="inline-flex h-11 items-center self-start rounded-full bg-on-hero px-4.5 text-sm font-semibold text-hero focus-visible:ring-3 focus-visible:ring-on-hero/50 focus-visible:outline-none"
      >
        Open my wishlist
      </Link>
    </section>
  );
}

export function AccountCard({ viewer }: { viewer: Viewer }) {
  const client = useApolloClient();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function onSignOut() {
    setSigningOut(true);
    await signOut(client);
    await router.navigate({ to: '/sign-in', replace: true });
  }

  return (
    <section
      aria-labelledby="acct-h"
      className="flex flex-col gap-3 rounded-card border border-border bg-surface p-6"
    >
      <h2 id="acct-h" className="font-sans text-base font-semibold">
        Account
      </h2>
      <p className="text-sm leading-[1.55] wrap-break-word text-muted-foreground">
        Signed in as {viewer.email}
        {viewer.isAdmin && ' (admin)'}.
      </p>
      <Button
        variant="outline"
        size="sm"
        onClick={onSignOut}
        disabled={signingOut}
        aria-busy={signingOut}
        className="rounded-button"
      >
        <LogOutIcon aria-hidden="true" />
        {signingOut ? 'Signing out…' : 'Sign out'}
      </Button>
    </section>
  );
}
