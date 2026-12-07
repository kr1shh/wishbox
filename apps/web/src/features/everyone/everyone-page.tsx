import { useSuspenseQuery } from '@apollo/client/react';
import { getRouteApi } from '@tanstack/react-router';
import { SearchIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Input } from '@/components/ui/input';
import { toneAt } from '@/lib/avatar';
import { PersonCard } from './components/person-card';
import { PEOPLE_QUERY } from './graphql';

const route = getRouteApi('/_app/everyone');

/** People only: matches name or department, never anything on their lists. */
function matches(person: { name: string; department: string | null }, term: string) {
  return (
    person.name.toLowerCase().includes(term) ||
    (person.department ?? '').toLowerCase().includes(term)
  );
}

export function EveryonePage() {
  const { data } = useSuspenseQuery(PEOPLE_QUERY);
  const navigate = route.useNavigate();
  const [query, setQuery] = useState(route.useSearch().q ?? '');
  const term = query.trim().toLowerCase();

  // Tones follow the full list, so a card keeps its colour while you type.
  const people = useMemo(
    () => data.people.map((person, i) => ({ person, tone: toneAt(i) })),
    [data],
  );
  const shown = term ? people.filter(({ person }) => matches(person, term)) : people;
  const ready = data.people.filter((p) => p.itemCount > 0).length;

  function onSearch(value: string) {
    setQuery(value);
    void navigate({ search: { q: value.trim() || undefined }, replace: true });
  }

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        heading="Everyone’s wishlists"
        description={`${data.people.length} ${data.people.length === 1 ? 'colleague' : 'colleagues'} · ${ready} ${ready === 1 ? 'wishlist' : 'wishlists'} ready. Find your Christmas friend and take a quiet look.`}
      >
        <div role="search" className="flex w-full flex-col gap-1.5 sm:w-90">
          <label htmlFor="search" className="text-sm font-medium">
            Search people
          </label>
          <div className="relative">
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="search"
              type="search"
              value={query}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Name or department"
              autoComplete="off"
              aria-describedby="search-status"
              className="rounded-full! pl-10.5"
            />
          </div>
        </div>
      </PageHeader>

      <p id="search-status" aria-live="polite" className="sr-only">
        {term ? `${shown.length} of ${people.length} people match.` : ''}
      </p>

      {shown.length > 0 ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
          {shown.map(({ person, tone }) => (
            <li key={person.id} className="grid">
              <PersonCard person={person} tone={tone} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-card border border-dashed border-border px-6 py-12 text-center text-[15px] text-muted-foreground">
          No one matches “{query.trim()}”. Try a first name or a team.
        </p>
      )}
    </div>
  );
}
