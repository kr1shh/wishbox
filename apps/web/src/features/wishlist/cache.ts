import type { ApolloCache, Reference } from '@apollo/client';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { toast } from 'sonner';
import type { WishlistItemFieldsFragment } from '@/graphql/generated/graphql';

const MY_WISHLIST_ID = 'MyWishlist:{}';

/** Everyone and person pages show item counts and lists, so drop them; they reload when next opened. */
function forgetOtherLists(cache: ApolloCache) {
  cache.evict({ id: 'ROOT_QUERY', fieldName: 'people' });
  cache.evict({ id: 'ROOT_QUERY', fieldName: 'person' });
  cache.gc();
}

export function appendItem(cache: ApolloCache, item: WishlistItemFieldsFragment) {
  cache.modify<{ items: Reference[] }>({
    id: MY_WISHLIST_ID,
    fields: {
      items: (refs, { toReference }) => {
        const ref = toReference({ __typename: 'WishlistItem', id: item.id });
        return ref ? [...refs, ref] : refs;
      },
    },
  });
  forgetOtherLists(cache);
}

export function removeItem(cache: ApolloCache, id: string) {
  cache.evict({ id: cache.identify({ __typename: 'WishlistItem', id }) });
  forgetOtherLists(cache);
}

export function itemChanged(cache: ApolloCache) {
  forgetOtherLists(cache);
}

export function setAboutMe(cache: ApolloCache, aboutMe: string) {
  cache.modify({ id: MY_WISHLIST_ID, fields: { aboutMe: () => aboutMe } });
  forgetOtherLists(cache);
}

/**
 * The lock date can pass while the page is open. When the API says so, flip the
 * cached settings so every part of the screen turns read-only at once.
 */
export function noteIfLocked(cache: ApolloCache, error: unknown): boolean {
  const locked =
    CombinedGraphQLErrors.is(error) &&
    error.errors.some((e) => e.extensions?.code === 'WISHLIST_LOCKED');
  if (locked) {
    cache.modify({ id: 'EventSettings:{}', fields: { locked: () => true } });
    toast.error('Wishlists are now locked, so your list can’t be changed.', { id: 'locked' });
  }
  return locked;
}
