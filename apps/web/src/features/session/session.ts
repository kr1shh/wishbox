import type { ApolloClient } from '@apollo/client';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { redirect } from '@tanstack/react-router';
import { graphql } from '@/graphql/generated';
import type { MeQuery } from '@/graphql/generated/graphql';
import { authClient } from '@/lib/auth-client';

export const ME_QUERY = graphql(`
  query Me {
    me {
      id
      name
      email
      image
      department
      isAdmin
      needsDepartment
      hasPassword
      hasGoogle
    }
  }
`);

export type Viewer = MeQuery['me'];

export function isUnauthenticated(error: unknown): boolean {
  return (
    CombinedGraphQLErrors.is(error) &&
    error.errors.some((e) => e.extensions?.code === 'UNAUTHENTICATED')
  );
}

/** The signed-in user, or null. Cached by Apollo, so route guards don't refetch on every navigation. */
export async function fetchViewer(client: ApolloClient): Promise<Viewer | null> {
  try {
    const { data } = await client.query({ query: ME_QUERY });
    return data?.me ?? null;
  } catch (error) {
    if (isUnauthenticated(error)) return null;
    throw error;
  }
}

/** Only same-site paths, so ?redirect= can't send people to another site. */
export function safeRedirect(path: string | undefined): string {
  return path && path.startsWith('/') && !path.startsWith('//') ? path : '/';
}

export async function requireViewer(client: ApolloClient, currentHref: string): Promise<Viewer> {
  const viewer = await fetchViewer(client);
  if (!viewer) throw redirect({ to: '/sign-in', search: { redirect: currentHref } });
  return viewer;
}

export async function signOut(client: ApolloClient) {
  await authClient.signOut();
  await client.clearStore();
}
