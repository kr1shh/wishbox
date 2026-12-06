import { Injectable } from '@nestjs/common';
import { REMINDER_COOLDOWN_HOURS } from '@wishbox/shared';
import { and, asc, eq, lt, notExists, sql, type SQL } from 'drizzle-orm';
import { GraphQLError } from 'graphql';
import { limitReachedError, notFoundError } from '../../common/errors.js';
import { env } from '../../config/env.js';
import { db } from '../../db/index.js';
import { user, wishlistItem, wishlistReminder } from '../../db/schema/index.js';
import { sendMail, sendMailBatch } from '../mail/mail.js';
import { wishlistReminderMessage } from '../mail/templates.js';
import { SettingsService } from '../settings/settings.service.js';
import type { PendingPersonModel, ReminderBatchResultModel } from './admin.model.js';

const COOLDOWN_MS = REMINDER_COOLDOWN_HOURS * 60 * 60 * 1000;

interface PendingRow {
  id: string;
  name: string;
  email: string;
  department: string | null;
  image: string | null;
  lastSentAt: Date | null;
}

const emailFailedError = () =>
  new GraphQLError('The reminder email could not be sent. Try again later.', {
    extensions: { code: 'EMAIL_FAILED' },
  });

@Injectable()
export class AdminService {
  constructor(private readonly settings: SettingsService) {}

  private findPending(where?: SQL): Promise<PendingRow[]> {
    return db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        department: user.department,
        image: user.image,
        lastSentAt: wishlistReminder.lastSentAt,
      })
      .from(user)
      .leftJoin(wishlistReminder, eq(wishlistReminder.userId, user.id))
      .where(
        and(
          eq(user.emailVerified, true),
          notExists(db.select().from(wishlistItem).where(eq(wishlistItem.userId, user.id))),
          where,
        ),
      )
      .orderBy(asc(sql`lower(${user.name})`), asc(user.id));
  }

  private toModel(row: PendingRow, now = Date.now()): PendingPersonModel {
    const nextAt = row.lastSentAt ? row.lastSentAt.getTime() + COOLDOWN_MS : 0;
    return {
      id: row.id,
      name: row.name,
      department: row.department,
      image: row.image,
      lastRemindedAt: row.lastSentAt,
      canRemindAt: nextAt > now ? new Date(nextAt) : null,
    };
  }

  /** Marks users as reminded now, skipping anyone reminded within the cooldown. */
  private async claim(userIds: string[], now: Date): Promise<Set<string>> {
    if (userIds.length === 0) return new Set();
    const cutoff = new Date(now.getTime() - COOLDOWN_MS);
    const claimed = await db
      .insert(wishlistReminder)
      .values(userIds.map((userId) => ({ userId, lastSentAt: now })))
      .onConflictDoUpdate({
        target: wishlistReminder.userId,
        set: { lastSentAt: now },
        setWhere: lt(wishlistReminder.lastSentAt, cutoff),
      })
      .returning({ userId: wishlistReminder.userId });
    return new Set(claimed.map((c) => c.userId));
  }

  private async release(rows: PendingRow[]) {
    for (const row of rows) {
      if (row.lastSentAt) {
        await db
          .update(wishlistReminder)
          .set({ lastSentAt: row.lastSentAt })
          .where(eq(wishlistReminder.userId, row.id));
      } else {
        await db.delete(wishlistReminder).where(eq(wishlistReminder.userId, row.id));
      }
    }
  }

  private message(row: PendingRow) {
    return wishlistReminderMessage(row.email, row.name, env.WEB_ORIGIN);
  }

  async listPending(): Promise<PendingPersonModel[]> {
    const now = Date.now();
    return (await this.findPending()).map((row) => this.toModel(row, now));
  }

  async remind(userId: string): Promise<PendingPersonModel> {
    await this.settings.getUnlocked();
    const [row] = await this.findPending(eq(user.id, userId));
    if (!row) throw notFoundError('Person without a wishlist');

    const now = new Date();
    if (!(await this.claim([row.id], now)).has(row.id)) {
      throw limitReachedError(`Already reminded in the last ${REMINDER_COOLDOWN_HOURS} hours.`);
    }
    if (!(await sendMail(this.message(row)))) {
      await this.release([row]);
      throw emailFailedError();
    }

    return this.toModel({ ...row, lastSentAt: now }, now.getTime());
  }

  async remindAll(): Promise<ReminderBatchResultModel> {
    await this.settings.getUnlocked();
    const pending = await this.findPending();
    const now = new Date();
    const claimedIds = await this.claim(
      pending.map((p) => p.id),
      now,
    );
    const claimed = pending.filter((p) => claimedIds.has(p.id));

    if (claimed.length > 0 && !(await sendMailBatch(claimed.map((p) => this.message(p))))) {
      await this.release(claimed);
      throw emailFailedError();
    }

    return { sent: claimed.length, skipped: pending.length - claimed.length };
  }
}
