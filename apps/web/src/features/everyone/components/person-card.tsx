import { Link } from '@tanstack/react-router';
import { GiftIcon } from 'lucide-react';
import { UserAvatar } from '@/components/user-avatar';
import type { PeopleQuery } from '@/graphql/generated/graphql';
import type { AvatarTone } from '@/lib/avatar';

type Person = PeopleQuery['people'][number];

const cardClass =
  'flex items-center gap-3.5 rounded-2xl border border-border bg-surface p-4.5 text-foreground transition-colors hover:border-gold/60 hover:bg-surface2/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none';

export function PersonCard({ person, tone }: { person: Person; tone: AvatarTone }) {
  const body = (
    <>
      <UserAvatar
        name={person.name}
        image={person.image}
        tone={tone}
        className="size-12 text-[15px]"
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.75">
        <span className="flex items-center gap-2">
          <span className="truncate text-base font-semibold">{person.name}</span>
          {person.isMe && (
            <span className="shrink-0 rounded-full bg-surface2 px-2 py-0.5 text-xs font-medium text-muted-foreground">
              You
            </span>
          )}
        </span>
        {person.department && (
          <span className="truncate text-sm text-muted-foreground">{person.department}</span>
        )}
        {person.itemCount > 0 ? (
          <span className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-medium text-gold">
            <GiftIcon aria-hidden="true" className="size-3.5" />
            {person.itemCount === 1 ? '1 wish' : `${person.itemCount} wishes`}
          </span>
        ) : (
          <span className="mt-1 text-[13px] text-muted-foreground italic">No wishlist yet</span>
        )}
      </span>
    </>
  );

  // Your own card goes to My wishlist, where you can edit it.
  return person.isMe ? (
    <Link to="/" className={cardClass}>
      {body}
    </Link>
  ) : (
    <Link to="/people/$personId" params={{ personId: person.id }} className={cardClass}>
      {body}
    </Link>
  );
}
