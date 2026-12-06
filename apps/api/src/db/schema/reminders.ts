import { pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { user } from './auth.js';

export const wishlistReminder = pgTable('wishlist_reminder', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  lastSentAt: timestamp('last_sent_at', { withTimezone: true }).notNull(),
});
