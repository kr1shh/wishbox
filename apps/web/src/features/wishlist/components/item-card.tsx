import { formatInr } from '@wishbox/shared';
import { CircleAlertIcon, ExternalLinkIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { WishlistItemFieldsFragment } from '@/graphql/generated/graphql';

/** "https://www.amazon.in/dp/…" -> "amazon.in" */
function shopName(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

interface ItemCardProps {
  item: WishlistItemFieldsFragment;
  index: number;
  /** Shown when the price is outside the current range (the owner's list only). */
  outOfRangeHint?: string;
  /** Edit and remove buttons. */
  actions?: ReactNode;
}

/** A numbered wish on your own list. Colleagues' wishes use `WishCard` (features/person). */
export function ItemCard({ item, index, outOfRangeHint, actions }: ItemCardProps) {
  return (
    <article className="flex items-start gap-5 rounded-card border border-border bg-surface py-5.5 pr-5.5 pl-6 max-sm:gap-3.5 max-sm:p-4.5">
      <span
        aria-hidden="true"
        className="min-w-8 font-heading text-[26px] leading-none text-gold tabular-nums"
      >
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <h3 className="font-sans text-[17px] leading-[1.35] font-semibold wrap-break-word">
          {item.name}
        </h3>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
          <span className="font-semibold">{formatInr(item.priceInr)}</span>
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-w-0 items-center gap-1.5 text-link underline underline-offset-3"
            >
              <span className="truncate">{shopName(item.url)}</span>
              <ExternalLinkIcon aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </div>
        {item.note && (
          <p className="text-sm leading-normal wrap-break-word text-muted-foreground">
            {item.note}
          </p>
        )}
        {item.outOfRange && outOfRangeHint && (
          <p className="flex items-start gap-1.5 text-[13px] leading-normal text-link">
            <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {outOfRangeHint}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 gap-1 max-sm:-mt-2 max-sm:-mr-2">{actions}</div>}
    </article>
  );
}
