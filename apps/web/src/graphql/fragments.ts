import { graphql } from './generated';

// Shared by several screens, so every screen gets the same fields and result types.

export const PERSON_SUMMARY = graphql(`
  fragment PersonSummary on Person {
    id
    name
    department
    image
  }
`);

export const WISHLIST_ITEM_FIELDS = graphql(`
  fragment WishlistItemFields on WishlistItem {
    id
    name
    priceInr
    url
    note
    outOfRange
    createdAt
  }
`);

export const EVENT_SETTINGS_FIELDS = graphql(`
  fragment EventSettingsFields on EventSettings {
    priceMinInr
    priceMaxInr
    lockDate
    locksAt
    locked
  }
`);
