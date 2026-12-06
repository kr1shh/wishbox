/** Only accounts on this email domain may sign in or sign up. */
export const ALLOWED_EMAIL_DOMAIN = 'planetmedia.in';

/** Maximum length of the "About me" text on a wishlist. */
export const ABOUT_ME_MAX_LENGTH = 280;

/** Number of items the UI nudges each person to add. */
export const RECOMMENDED_MIN_ITEMS = 3;

/** Hard cap on items per wishlist. */
export const MAX_ITEMS = 10;

export const ITEM_NAME_MAX_LENGTH = 120;
export const ITEM_NOTE_MAX_LENGTH = 200;
export const ITEM_URL_MAX_LENGTH = 2048;
export const USER_NAME_MAX_LENGTH = 80;

/** Price range used until the admin sets one (whole rupees). */
export const DEFAULT_PRICE_MIN_INR = 500;
export const DEFAULT_PRICE_MAX_INR = 1500;

/** Minimum gap before the same person can be reminded again. */
export const REMINDER_COOLDOWN_HOURS = 24;

/** Upper bound the admin can set for the price range (whole rupees). */
export const PRICE_LIMIT_INR = 1_000_000;
