/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  query AdminPanel {\n    eventSettings {\n      ...EventSettingsFields\n    }\n    peopleWithoutWishlist {\n      id\n      name\n      department\n      image\n      lastRemindedAt\n      canRemindAt\n    }\n    people {\n      id\n    }\n  }\n": typeof types.AdminPanelDocument,
    "\n  mutation UpdateEventSettings($input: EventSettingsInput!) {\n    updateEventSettings(input: $input) {\n      ...EventSettingsFields\n    }\n  }\n": typeof types.UpdateEventSettingsDocument,
    "\n  mutation SendReminder($userId: ID!) {\n    sendReminder(userId: $userId) {\n      id\n      lastRemindedAt\n      canRemindAt\n    }\n  }\n": typeof types.SendReminderDocument,
    "\n  mutation SendReminderToAll {\n    sendReminderToAll {\n      sent\n      skipped\n    }\n  }\n": typeof types.SendReminderToAllDocument,
    "\n  query People {\n    people {\n      ...PersonSummary\n      itemCount\n      isMe\n    }\n  }\n": typeof types.PeopleDocument,
    "\n  query PersonWishlist($id: ID!) {\n    person(id: $id) {\n      aboutMe\n      person {\n        ...PersonSummary\n        itemCount\n        isMe\n      }\n      items {\n        ...WishlistItemFields\n      }\n    }\n    eventSettings {\n      ...EventSettingsFields\n    }\n  }\n": typeof types.PersonWishlistDocument,
    "\n  query Me {\n    me {\n      id\n      name\n      email\n      image\n      department\n      isAdmin\n      needsDepartment\n      hasPassword\n      hasGoogle\n    }\n  }\n": typeof types.MeDocument,
    "\n  query MyWishlist {\n    myWishlist {\n      aboutMe\n      items {\n        ...WishlistItemFields\n      }\n      settings {\n        ...EventSettingsFields\n      }\n    }\n  }\n": typeof types.MyWishlistDocument,
    "\n  mutation AddWishlistItem($input: WishlistItemInput!) {\n    addWishlistItem(input: $input) {\n      ...WishlistItemFields\n    }\n  }\n": typeof types.AddWishlistItemDocument,
    "\n  mutation UpdateWishlistItem($id: ID!, $input: WishlistItemInput!) {\n    updateWishlistItem(id: $id, input: $input) {\n      ...WishlistItemFields\n    }\n  }\n": typeof types.UpdateWishlistItemDocument,
    "\n  mutation RemoveWishlistItem($id: ID!) {\n    removeWishlistItem(id: $id)\n  }\n": typeof types.RemoveWishlistItemDocument,
    "\n  mutation UpdateAboutMe($aboutMe: String!) {\n    updateAboutMe(aboutMe: $aboutMe)\n  }\n": typeof types.UpdateAboutMeDocument,
    "\n  fragment PersonSummary on Person {\n    id\n    name\n    department\n    image\n  }\n": typeof types.PersonSummaryFragmentDoc,
    "\n  fragment WishlistItemFields on WishlistItem {\n    id\n    name\n    priceInr\n    url\n    note\n    outOfRange\n    createdAt\n  }\n": typeof types.WishlistItemFieldsFragmentDoc,
    "\n  fragment EventSettingsFields on EventSettings {\n    priceMinInr\n    priceMaxInr\n    lockDate\n    locksAt\n    locked\n  }\n": typeof types.EventSettingsFieldsFragmentDoc,
};
const documents: Documents = {
    "\n  query AdminPanel {\n    eventSettings {\n      ...EventSettingsFields\n    }\n    peopleWithoutWishlist {\n      id\n      name\n      department\n      image\n      lastRemindedAt\n      canRemindAt\n    }\n    people {\n      id\n    }\n  }\n": types.AdminPanelDocument,
    "\n  mutation UpdateEventSettings($input: EventSettingsInput!) {\n    updateEventSettings(input: $input) {\n      ...EventSettingsFields\n    }\n  }\n": types.UpdateEventSettingsDocument,
    "\n  mutation SendReminder($userId: ID!) {\n    sendReminder(userId: $userId) {\n      id\n      lastRemindedAt\n      canRemindAt\n    }\n  }\n": types.SendReminderDocument,
    "\n  mutation SendReminderToAll {\n    sendReminderToAll {\n      sent\n      skipped\n    }\n  }\n": types.SendReminderToAllDocument,
    "\n  query People {\n    people {\n      ...PersonSummary\n      itemCount\n      isMe\n    }\n  }\n": types.PeopleDocument,
    "\n  query PersonWishlist($id: ID!) {\n    person(id: $id) {\n      aboutMe\n      person {\n        ...PersonSummary\n        itemCount\n        isMe\n      }\n      items {\n        ...WishlistItemFields\n      }\n    }\n    eventSettings {\n      ...EventSettingsFields\n    }\n  }\n": types.PersonWishlistDocument,
    "\n  query Me {\n    me {\n      id\n      name\n      email\n      image\n      department\n      isAdmin\n      needsDepartment\n      hasPassword\n      hasGoogle\n    }\n  }\n": types.MeDocument,
    "\n  query MyWishlist {\n    myWishlist {\n      aboutMe\n      items {\n        ...WishlistItemFields\n      }\n      settings {\n        ...EventSettingsFields\n      }\n    }\n  }\n": types.MyWishlistDocument,
    "\n  mutation AddWishlistItem($input: WishlistItemInput!) {\n    addWishlistItem(input: $input) {\n      ...WishlistItemFields\n    }\n  }\n": types.AddWishlistItemDocument,
    "\n  mutation UpdateWishlistItem($id: ID!, $input: WishlistItemInput!) {\n    updateWishlistItem(id: $id, input: $input) {\n      ...WishlistItemFields\n    }\n  }\n": types.UpdateWishlistItemDocument,
    "\n  mutation RemoveWishlistItem($id: ID!) {\n    removeWishlistItem(id: $id)\n  }\n": types.RemoveWishlistItemDocument,
    "\n  mutation UpdateAboutMe($aboutMe: String!) {\n    updateAboutMe(aboutMe: $aboutMe)\n  }\n": types.UpdateAboutMeDocument,
    "\n  fragment PersonSummary on Person {\n    id\n    name\n    department\n    image\n  }\n": types.PersonSummaryFragmentDoc,
    "\n  fragment WishlistItemFields on WishlistItem {\n    id\n    name\n    priceInr\n    url\n    note\n    outOfRange\n    createdAt\n  }\n": types.WishlistItemFieldsFragmentDoc,
    "\n  fragment EventSettingsFields on EventSettings {\n    priceMinInr\n    priceMaxInr\n    lockDate\n    locksAt\n    locked\n  }\n": types.EventSettingsFieldsFragmentDoc,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query AdminPanel {\n    eventSettings {\n      ...EventSettingsFields\n    }\n    peopleWithoutWishlist {\n      id\n      name\n      department\n      image\n      lastRemindedAt\n      canRemindAt\n    }\n    people {\n      id\n    }\n  }\n"): (typeof documents)["\n  query AdminPanel {\n    eventSettings {\n      ...EventSettingsFields\n    }\n    peopleWithoutWishlist {\n      id\n      name\n      department\n      image\n      lastRemindedAt\n      canRemindAt\n    }\n    people {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateEventSettings($input: EventSettingsInput!) {\n    updateEventSettings(input: $input) {\n      ...EventSettingsFields\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateEventSettings($input: EventSettingsInput!) {\n    updateEventSettings(input: $input) {\n      ...EventSettingsFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SendReminder($userId: ID!) {\n    sendReminder(userId: $userId) {\n      id\n      lastRemindedAt\n      canRemindAt\n    }\n  }\n"): (typeof documents)["\n  mutation SendReminder($userId: ID!) {\n    sendReminder(userId: $userId) {\n      id\n      lastRemindedAt\n      canRemindAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SendReminderToAll {\n    sendReminderToAll {\n      sent\n      skipped\n    }\n  }\n"): (typeof documents)["\n  mutation SendReminderToAll {\n    sendReminderToAll {\n      sent\n      skipped\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query People {\n    people {\n      ...PersonSummary\n      itemCount\n      isMe\n    }\n  }\n"): (typeof documents)["\n  query People {\n    people {\n      ...PersonSummary\n      itemCount\n      isMe\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PersonWishlist($id: ID!) {\n    person(id: $id) {\n      aboutMe\n      person {\n        ...PersonSummary\n        itemCount\n        isMe\n      }\n      items {\n        ...WishlistItemFields\n      }\n    }\n    eventSettings {\n      ...EventSettingsFields\n    }\n  }\n"): (typeof documents)["\n  query PersonWishlist($id: ID!) {\n    person(id: $id) {\n      aboutMe\n      person {\n        ...PersonSummary\n        itemCount\n        isMe\n      }\n      items {\n        ...WishlistItemFields\n      }\n    }\n    eventSettings {\n      ...EventSettingsFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Me {\n    me {\n      id\n      name\n      email\n      image\n      department\n      isAdmin\n      needsDepartment\n      hasPassword\n      hasGoogle\n    }\n  }\n"): (typeof documents)["\n  query Me {\n    me {\n      id\n      name\n      email\n      image\n      department\n      isAdmin\n      needsDepartment\n      hasPassword\n      hasGoogle\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyWishlist {\n    myWishlist {\n      aboutMe\n      items {\n        ...WishlistItemFields\n      }\n      settings {\n        ...EventSettingsFields\n      }\n    }\n  }\n"): (typeof documents)["\n  query MyWishlist {\n    myWishlist {\n      aboutMe\n      items {\n        ...WishlistItemFields\n      }\n      settings {\n        ...EventSettingsFields\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AddWishlistItem($input: WishlistItemInput!) {\n    addWishlistItem(input: $input) {\n      ...WishlistItemFields\n    }\n  }\n"): (typeof documents)["\n  mutation AddWishlistItem($input: WishlistItemInput!) {\n    addWishlistItem(input: $input) {\n      ...WishlistItemFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateWishlistItem($id: ID!, $input: WishlistItemInput!) {\n    updateWishlistItem(id: $id, input: $input) {\n      ...WishlistItemFields\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateWishlistItem($id: ID!, $input: WishlistItemInput!) {\n    updateWishlistItem(id: $id, input: $input) {\n      ...WishlistItemFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RemoveWishlistItem($id: ID!) {\n    removeWishlistItem(id: $id)\n  }\n"): (typeof documents)["\n  mutation RemoveWishlistItem($id: ID!) {\n    removeWishlistItem(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateAboutMe($aboutMe: String!) {\n    updateAboutMe(aboutMe: $aboutMe)\n  }\n"): (typeof documents)["\n  mutation UpdateAboutMe($aboutMe: String!) {\n    updateAboutMe(aboutMe: $aboutMe)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment PersonSummary on Person {\n    id\n    name\n    department\n    image\n  }\n"): (typeof documents)["\n  fragment PersonSummary on Person {\n    id\n    name\n    department\n    image\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment WishlistItemFields on WishlistItem {\n    id\n    name\n    priceInr\n    url\n    note\n    outOfRange\n    createdAt\n  }\n"): (typeof documents)["\n  fragment WishlistItemFields on WishlistItem {\n    id\n    name\n    priceInr\n    url\n    note\n    outOfRange\n    createdAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment EventSettingsFields on EventSettings {\n    priceMinInr\n    priceMaxInr\n    lockDate\n    locksAt\n    locked\n  }\n"): (typeof documents)["\n  fragment EventSettingsFields on EventSettings {\n    priceMinInr\n    priceMaxInr\n    lockDate\n    locksAt\n    locked\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;