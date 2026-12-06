import { z } from 'zod';
import {
  ABOUT_ME_MAX_LENGTH,
  ITEM_NAME_MAX_LENGTH,
  ITEM_NOTE_MAX_LENGTH,
  ITEM_URL_MAX_LENGTH,
} from '../constants.js';
import { formatInr, type PriceRange } from '../money.js';

/** Optional free text: trims, and turns an empty string into null. */
const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer`)
    .optional()
    .transform((v) => (v ? v : null));

const shopUrl = z
  .string()
  .trim()
  .max(ITEM_URL_MAX_LENGTH, 'Link is too long')
  .optional()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || z.url({ protocol: /^https?$/ }).safeParse(v).success, {
    message: 'Enter a full link starting with http:// or https://',
  });

/**
 * A wishlist item. Pass the event's price range to also check the price;
 * the server always passes it, the UI passes it for inline errors.
 */
export function wishlistItemSchema(range?: PriceRange) {
  let price = z
    .number({ error: 'Enter a price' })
    .int('Use whole rupees')
    .positive('Price must be more than ₹0');

  if (range) {
    price = price
      .min(range.min, `Price must be between ${formatInr(range.min)} and ${formatInr(range.max)}`)
      .max(range.max, `Price must be between ${formatInr(range.min)} and ${formatInr(range.max)}`);
  }

  return z.object({
    name: z
      .string()
      .trim()
      .min(1, 'Enter the item name')
      .max(ITEM_NAME_MAX_LENGTH, `Name must be ${ITEM_NAME_MAX_LENGTH} characters or fewer`),
    priceInr: price,
    url: shopUrl,
    note: optionalText(ITEM_NOTE_MAX_LENGTH, 'Note'),
  });
}

export type WishlistItemInput = z.input<ReturnType<typeof wishlistItemSchema>>;
export type WishlistItemData = z.output<ReturnType<typeof wishlistItemSchema>>;

export const aboutMeSchema = z
  .string()
  .trim()
  .max(ABOUT_ME_MAX_LENGTH, `Keep it to ${ABOUT_ME_MAX_LENGTH} characters`);
