// The event runs on India Standard Time (UTC+05:30, no daylight saving).
const IST_OFFSET = '+05:30';
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The moment wishlists become read-only for a lock date ("YYYY-MM-DD").
 * Lists stay editable for the whole lock date and lock at the following
 * midnight IST, so "lock date 15 Dec" means editing ends at the end of 15 Dec.
 */
export function lockInstant(lockDate: string): Date {
  const startOfDay = new Date(`${lockDate}T00:00:00${IST_OFFSET}`);
  return new Date(startOfDay.getTime() + DAY_MS);
}

/** True once the lock date has passed. No lock date means never locked. */
export function isWishlistLocked(lockDate: string | null | undefined, now = new Date()): boolean {
  return lockDate ? now.getTime() >= lockInstant(lockDate).getTime() : false;
}
