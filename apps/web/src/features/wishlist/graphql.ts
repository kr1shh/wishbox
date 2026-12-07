import { graphql } from '@/graphql/generated';

export const MY_WISHLIST_QUERY = graphql(`
  query MyWishlist {
    myWishlist {
      aboutMe
      items {
        ...WishlistItemFields
      }
      settings {
        ...EventSettingsFields
      }
    }
  }
`);

export const ADD_WISHLIST_ITEM = graphql(`
  mutation AddWishlistItem($input: WishlistItemInput!) {
    addWishlistItem(input: $input) {
      ...WishlistItemFields
    }
  }
`);

export const UPDATE_WISHLIST_ITEM = graphql(`
  mutation UpdateWishlistItem($id: ID!, $input: WishlistItemInput!) {
    updateWishlistItem(id: $id, input: $input) {
      ...WishlistItemFields
    }
  }
`);

export const REMOVE_WISHLIST_ITEM = graphql(`
  mutation RemoveWishlistItem($id: ID!) {
    removeWishlistItem(id: $id)
  }
`);

export const UPDATE_ABOUT_ME = graphql(`
  mutation UpdateAboutMe($aboutMe: String!) {
    updateAboutMe(aboutMe: $aboutMe)
  }
`);
