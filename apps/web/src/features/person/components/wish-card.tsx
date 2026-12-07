import { formatInr } from '@wishbox/shared';
import { ExternalLinkIcon } from 'lucide-react';
import type { WishlistItemFieldsFragment } from '@/graphql/generated/graphql';

/** "https://www.amazon.in/dp/…" -> "amazon.in" */
function shopName(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'the shop';
  }
}

/** A colleague's wish, read-only, with a button out to the shop. */
export function WishCard({ item, index }: { item: WishlistItemFieldsFragment; index: number }) {
  const shop = item.url ? shopName(item.url) : null;

  return (
    <article className="flex flex-wrap items-center gap-x-5 gap-y-4 rounded-card border border-border bg-surface px-6 py-5.5 max-sm:px-4.5">
      <div className="flex min-w-0 flex-[1_1_300px] items-center gap-5 max-sm:items-start max-sm:gap-3.5">
        <span
          aria-hidden="true"
          className="min-w-8 font-heading text-[26px] leading-none text-gold tabular-nums"
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h3 className="font-sans text-[17px] leading-[1.35] font-semibold wrap-break-word">
            {item.name}
          </h3>
          <p className="text-sm leading-normal wrap-break-word text-muted-foreground">
            <span className="font-semibold text-foreground">{formatInr(item.priceInr)}</span>
            {item.note && <> · {item.note}</>}
          </p>
          {item.outOfRange && (
            <p className="text-[13px] text-muted-foreground italic">
              Added before the gift range changed, so the price is outside it.
            </p>
          )}
        </div>
      </div>
      {item.url ? (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 max-w-full items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold whitespace-nowrap text-foreground transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none max-sm:ml-11.5"
        >
          <span className="truncate">View on {shop}</span>
          <ExternalLinkIcon aria-hidden="true" className="size-3.75 shrink-0" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ) : (
        <span className="text-sm text-muted-foreground italic max-sm:pl-11.5">
          Any shop is fine
        </span>
      )}
    </article>
  );
}
