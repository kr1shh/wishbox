import { minutes, Throttle } from '@nestjs/throttler';

/** Wishlist edits: generous for real use, stops scripted spam. */
export const WriteThrottle = () => Throttle({ default: { limit: 30, ttl: minutes(1) } });

/** Reminder sends, which query every pending user and call Resend. */
export const ReminderThrottle = () => Throttle({ default: { limit: 10, ttl: minutes(1) } });
