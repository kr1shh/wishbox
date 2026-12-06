import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from '@apollo/client';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { ErrorLink } from '@apollo/client/link/error';
import { toast } from 'sonner';
import { isUnauthenticated } from '@/features/session/session';
import { env } from './env';

function errorCodes(error: unknown): unknown[] {
  return CombinedGraphQLErrors.is(error) ? error.errors.map((e) => e.extensions?.code) : [];
}

// Screens handle their own errors (field errors, NOT_FOUND, LIMIT_REACHED, WISHLIST_LOCKED).
// This link covers what no screen can: an expired session, rate limits, and server or
// network failures. Toast ids stop a burst of failures from stacking up.
const errorLink = new ErrorLink(({ error, operation }) => {
  if (isUnauthenticated(error)) {
    // Route guards handle the Me query, which also runs on the sign-in page.
    if (operation.operationName === 'Me') return;
    const here = window.location.pathname + window.location.search;
    window.location.assign(`/sign-in?redirect=${encodeURIComponent(here)}`);
    return;
  }

  const codes = errorCodes(error);
  if (codes.includes('RATE_LIMITED')) {
    toast.error('Too many requests. Wait a minute and try again.', { id: 'rate-limited' });
  } else if (codes.includes('INTERNAL_SERVER_ERROR')) {
    toast.error('Something went wrong on our side. Try again in a moment.', { id: 'server' });
  } else if (!CombinedGraphQLErrors.is(error)) {
    toast.error("Can't reach WishBox. Check your connection and try again.", { id: 'network' });
  }
});

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([
    errorLink,
    // credentials: 'include' sends the Better Auth session cookie to the API.
    new HttpLink({ uri: env.graphqlUrl, credentials: 'include' }),
  ]),
  cache: new InMemoryCache({
    typePolicies: {
      // Singletons without an id: one cache entry each, so an update from any
      // query or mutation shows up everywhere that reads them.
      MyWishlist: { keyFields: [] },
      EventSettings: { keyFields: [] },
      PersonWishlist: { keyFields: ['person', ['id']] },
    },
  }),
});
