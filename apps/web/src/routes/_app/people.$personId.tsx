import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { createFileRoute, Link, notFound, redirect } from '@tanstack/react-router';
import { PERSON_WISHLIST_QUERY } from '@/features/person/graphql';
import { PersonPage } from '@/features/person/person-page';
import { pageTitle } from '@/lib/head';

export const Route = createFileRoute('/_app/people/$personId')({
  // Fresh on every visit, so the list is what they have right now.
  loader: async ({ context, params, cause }) => {
    try {
      const { data } = await context.apolloClient.query({
        query: PERSON_WISHLIST_QUERY,
        variables: { id: params.personId },
        fetchPolicy: cause === 'stay' ? 'cache-first' : 'network-only',
      });
      const person = data?.person.person;
      if (!person) throw notFound();
      // Your own list lives on My wishlist, where you can edit it.
      if (person.isMe) throw redirect({ to: '/', replace: true });
      return { name: person.name };
    } catch (error) {
      if (
        CombinedGraphQLErrors.is(error) &&
        error.errors.some((e) => e.extensions?.code === 'NOT_FOUND')
      ) {
        throw notFound();
      }
      throw error;
    }
  },
  head: ({ loaderData }) => pageTitle(loaderData ? `${loaderData.name}’s wishlist` : 'Wishlist'),
  component: PersonPage,
  notFoundComponent: PersonNotFound,
});

function PersonNotFound() {
  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="text-[clamp(32px,4vw,44px)] leading-[1.1] font-medium">
        We couldn’t find that person
      </h1>
      <p className="text-base text-muted-foreground">
        The link may be wrong, or they’re no longer on WishBox.
      </p>
      <Link to="/everyone" className="text-link underline underline-offset-4">
        See everyone’s wishlists
      </Link>
    </div>
  );
}
