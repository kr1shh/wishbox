import { graphql } from '@/graphql/generated';

export const PERSON_WISHLIST_QUERY = graphql(`
  query PersonWishlist($id: ID!) {
    person(id: $id) {
      aboutMe
      person {
        ...PersonSummary
        itemCount
        isMe
      }
      items {
        ...WishlistItemFields
      }
    }
    eventSettings {
      ...EventSettingsFields
    }
  }
`);
