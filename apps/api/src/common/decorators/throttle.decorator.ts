import { SetMetadata } from '@nestjs/common';

export const RATE_LIMIT_KEY = 'wishbox:rate-limit';

/** Requests allowed per minute, per user (or per IP when signed out), for one root field. */
export const DEFAULT_RATE_LIMIT = 120;

/** Wishlist edits: generous for real use, stops scripted spam. */
export const WriteThrottle = () => SetMetadata(RATE_LIMIT_KEY, 30);

/** Reminder sends, which query every pending user and call Resend. */
export const ReminderThrottle = () => SetMetadata(RATE_LIMIT_KEY, 10);
