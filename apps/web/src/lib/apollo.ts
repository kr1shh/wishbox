import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';

export const apolloClient = new ApolloClient({
  // credentials: 'include' sends the Better Auth session cookie to the API.
  link: new HttpLink({ uri: import.meta.env.VITE_GRAPHQL_URL, credentials: 'include' }),
  cache: new InMemoryCache(),
});
