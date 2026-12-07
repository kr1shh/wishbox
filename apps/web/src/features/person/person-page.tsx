import { useSuspenseQuery } from '@apollo/client/react';
import { getRouteApi, Link } from '@tanstack/react-router';
import { formatInr } from '@wishbox/shared';
import { ArrowLeftIcon, EyeOffIcon } from 'lucide-react';
import { UserAvatar } from '@/components/user-avatar';
import { WishCard } from './components/wish-card';
import { PERSON_WISHLIST_QUERY } from './graphql';

const route = getRouteApi('/_app/people/$personId');

export function PersonPage() {
  const { personId } = route.useParams();
  const { data } = useSuspenseQuery(PERSON_WISHLIST_QUERY, { variables: { id: personId } });
  const { person, aboutMe, items } = data.person;
  const { priceMinInr, priceMaxInr } = data.eventSettings;
  const firstName = person.name.split(' ')[0];
  const someOutOfRange = items.some((item) => item.outOfRange);
  const details = [
    person.department,
    items.length === 0
      ? 'No wishes yet'
      : `${items.length} ${items.length === 1 ? 'wish' : 'wishes'}`,
  ].filter(Boolean);

  return (
    <div className="-mt-3 flex flex-col gap-7">
      <Link
        to="/everyone"
        className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon aria-hidden="true" className="size-4.5" />
        All wishlists
      </Link>

      <div className="flex flex-wrap items-center gap-5">
        <UserAvatar
          name={person.name}
          image={person.image}
          tone={1}
          className="size-19 font-heading text-[28px] font-medium"
        />
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="text-[clamp(32px,4vw,44px)] leading-[1.1] font-medium tracking-[-0.02em] wrap-break-word">
            {person.name}
          </h1>
          <p className="text-[15px] text-muted-foreground">{details.join(' · ')}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-7">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-4">
          {aboutMe && (
            <section
              aria-labelledby="about-h"
              className="relative rounded-card bg-surface2 py-6 pr-6 pl-16 max-sm:pl-12"
            >
              <span
                aria-hidden="true"
                className="absolute top-2.5 left-5.5 font-heading text-[56px] leading-none text-gold max-sm:left-3.5"
              >
                “
              </span>
              <h2
                id="about-h"
                className="mb-2 font-sans text-[13px] font-semibold tracking-[0.08em] text-muted-foreground uppercase"
              >
                About {firstName}
              </h2>
              <p className="font-heading text-[19px] leading-[1.55] wrap-break-word whitespace-pre-line">
                {aboutMe}
              </p>
            </section>
          )}

          <h2 className="mt-3 text-[26px] font-medium">{firstName}’s wishes</h2>

          {items.length === 0 ? (
            <p className="rounded-card border border-dashed border-border px-6 py-10 text-center text-[15px] leading-relaxed text-muted-foreground">
              {firstName} hasn’t added any wishes yet. Check back later
              {aboutMe ? ', or use the notes above for ideas.' : '.'}
            </p>
          ) : (
            <ol className="flex flex-col gap-4">
              {items.map((item, index) => (
                <li key={item.id}>
                  <WishCard item={item} index={index} />
                </li>
              ))}
            </ol>
          )}
        </div>

        <aside className="flex min-w-0 flex-[1_1_280px] flex-col gap-4">
          <section
            aria-labelledby="range-h"
            className="flex flex-col gap-2.5 rounded-card bg-hero p-6 text-on-hero"
          >
            <h2
              id="range-h"
              className="font-sans text-[13px] font-semibold tracking-[0.08em] text-hero-muted uppercase"
            >
              Gift range
            </h2>
            <p className="font-heading text-[32px] font-medium tracking-[-0.01em]">
              {formatInr(priceMinInr)} – {formatInr(priceMaxInr)}
            </p>
            {items.length > 0 && (
              <p className="text-sm leading-[1.55] text-hero-muted">
                {someOutOfRange
                  ? 'A wish or two was added before the range changed. Stick to the range above.'
                  : 'Every wish here is already inside the range.'}
              </p>
            )}
          </section>
          <section
            aria-labelledby="private-h"
            className="flex flex-col gap-2.5 rounded-card border border-border bg-surface p-6"
          >
            <h2
              id="private-h"
              className="flex items-center gap-2.5 font-sans text-base font-semibold"
            >
              <EyeOffIcon aria-hidden="true" className="size-5 text-gold" />
              Your visit stays secret
            </h2>
            <p className="text-sm leading-[1.55] text-muted-foreground">
              Nobody can see who looked at their list. Browse as much as you like.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
