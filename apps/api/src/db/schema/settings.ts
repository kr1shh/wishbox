import { DEFAULT_PRICE_MAX_INR, DEFAULT_PRICE_MIN_INR } from '@wishbox/shared';
import { sql } from 'drizzle-orm';
import { check, date, integer, pgTable, timestamp } from 'drizzle-orm/pg-core';

/**
 * Settings for the single event. Exactly one row (id = 1), created by the
 * first migration's seed step; the admin panel updates it.
 */
export const eventSettings = pgTable(
  'event_settings',
  {
    id: integer('id').primaryKey().default(1),
    priceMinInr: integer('price_min_inr').notNull().default(DEFAULT_PRICE_MIN_INR),
    priceMaxInr: integer('price_max_inr').notNull().default(DEFAULT_PRICE_MAX_INR),
    lockDate: date('lock_date', { mode: 'string' }),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (t) => [
    check('event_settings_single_row', sql`${t.id} = 1`),
    check(
      'event_settings_price_range',
      sql`${t.priceMinInr} > 0 and ${t.priceMinInr} <= ${t.priceMaxInr}`,
    ),
  ],
);

export type EventSettings = typeof eventSettings.$inferSelect;
