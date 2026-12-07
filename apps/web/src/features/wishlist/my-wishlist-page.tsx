import { useSuspenseQuery } from '@apollo/client/react';
import { formatInr, RECOMMENDED_MIN_ITEMS } from '@wishbox/shared';
import { GiftIcon, LockIcon } from 'lucide-react';
import { useMemo } from 'react';
import { PageHeader } from '@/components/page-header';
import { formatDay } from '@/lib/dates';
import { AboutMeCard } from './components/about-me-card';
import { AddItemCard } from './components/add-item-card';
import { MyItem } from './components/my-item';
import { MY_WISHLIST_QUERY } from './graphql';

function Chip({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-surface2 px-3.5 py-2.25 text-sm font-medium [&_svg]:size-4.5 [&_svg]:text-gold">
      {icon}
      {children}
    </span>
  );
}

function nudge(count: number): string {
  if (count >= RECOMMENDED_MIN_ITEMS) return 'That’s plenty to choose from.';
  if (count === 0) return `Add at least ${RECOMMENDED_MIN_ITEMS} so your friend has a choice.`;
  return `Add ${RECOMMENDED_MIN_ITEMS - count} more so your friend has a choice.`;
}

export function MyWishlistPage() {
  const { data } = useSuspenseQuery(MY_WISHLIST_QUERY);
  const { aboutMe, items, settings } = data.myWishlist;
  const { locked, lockDate, priceMinInr, priceMaxInr } = settings;
  const range = useMemo(() => ({ min: priceMinInr, max: priceMaxInr }), [priceMinInr, priceMaxInr]);
  const rangeText = `${formatInr(priceMinInr)} – ${formatInr(priceMaxInr)}`;
  const outOfRangeHint = `Outside the ${rangeText} range now. Change the price or swap it for something else.`;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        heading="Your wishlist"
        description={
          locked
            ? 'Lists are locked now, so this is what your Christmas friend sees.'
            : 'Add a few things you’d love. Your Christmas friend will pick one, so a little choice keeps it a surprise.'
        }
      >
        <Chip icon={<GiftIcon aria-hidden="true" />}>Gifts {rangeText}</Chip>
        {locked ? (
          <Chip icon={<LockIcon aria-hidden="true" />}>Lists are locked</Chip>
        ) : (
          lockDate && (
            <Chip icon={<LockIcon aria-hidden="true" />}>Edit until {formatDay(lockDate)}</Chip>
          )
        )}
      </PageHeader>

      <div className="flex flex-wrap items-start gap-7">
        <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-6">
          <AboutMeCard aboutMe={aboutMe} locked={locked} />
          {!locked && <AddItemCard range={range} itemCount={items.length} />}
        </div>

        <section
          aria-labelledby="items-h"
          className="flex min-w-0 flex-[999_1_520px] flex-col gap-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <h2 id="items-h" className="text-[26px] font-medium">
              {items.length === 0
                ? 'No wishes yet'
                : `${items.length} ${items.length === 1 ? 'wish' : 'wishes'}`}
            </h2>
            {!locked && (
              <span aria-live="polite" className="text-sm text-muted-foreground">
                {nudge(items.length)}
              </span>
            )}
          </div>

          {items.length === 0 ? (
            <p className="rounded-card border border-dashed border-border px-6 py-10 text-center text-[15px] leading-relaxed text-muted-foreground">
              {locked
                ? 'You didn’t add any wishes before the lock date.'
                : 'Your wishes will show up here. Start with something you’d genuinely use.'}
            </p>
          ) : (
            <ol className="flex flex-col gap-4">
              {items.map((item, index) => (
                <li key={item.id}>
                  <MyItem
                    item={item}
                    index={index}
                    range={range}
                    locked={locked}
                    outOfRangeHint={outOfRangeHint}
                  />
                </li>
              ))}
            </ol>
          )}

          {(locked || lockDate) && (
            <p className="mt-2 flex items-start gap-2.5 text-sm leading-normal text-muted-foreground">
              <LockIcon aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-gold" />
              {locked || !lockDate
                ? 'Your list is read-only now, so nobody’s gift changes mid-shopping.'
                : `You can edit until the end of ${formatDay(lockDate)}. After that your list is read-only so nobody’s gift changes mid-shopping.`}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
