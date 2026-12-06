import { z } from 'zod';
import { PRICE_LIMIT_INR } from '../constants.js';

const rupees = (label: string) =>
  z
    .number({ error: `Enter a ${label}` })
    .int('Use whole rupees')
    .positive(`${label} must be more than ₹0`)
    .max(PRICE_LIMIT_INR, `${label} is too high`);

/** Admin panel: price range and lock date ("YYYY-MM-DD", or null for no lock). */
export const eventSettingsSchema = z
  .object({
    priceMinInr: rupees('Minimum'),
    priceMaxInr: rupees('Maximum'),
    lockDate: z.iso.date('Enter a valid date').nullable(),
  })
  .refine((s) => s.priceMinInr <= s.priceMaxInr, {
    message: 'Maximum must be at least the minimum',
    path: ['priceMaxInr'],
  });

export type EventSettingsInput = z.input<typeof eventSettingsSchema>;
