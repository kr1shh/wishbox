import { randomUUID } from 'node:crypto';
import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { and, eq, ne } from 'drizzle-orm';
import { nameFromEmail } from '../../common/utils.js';
import { env } from '../../config/env.js';
import { db } from '../../db/index.js';
import { account, session, user } from '../../db/schema/index.js';

@Injectable()
export class AdminAccountService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminAccountService.name);

  async onApplicationBootstrap() {
    const passwordHash = env.ADMIN_PASSWORD_HASH;
    if (!passwordHash) {
      this.logger.warn('ADMIN_PASSWORD_HASH is not set; the admin account was not created.');
      return;
    }

    await db.transaction(async (tx) => {
      let [admin] = await tx.select().from(user).where(eq(user.email, env.ADMIN_EMAIL));

      if (!admin) {
        [admin] = await tx
          .insert(user)
          .values({
            id: randomUUID(),
            name: env.ADMIN_NAME ?? nameFromEmail(env.ADMIN_EMAIL),
            email: env.ADMIN_EMAIL,
            emailVerified: true,
          })
          .returning();
        this.logger.log(`Created admin account ${env.ADMIN_EMAIL}.`);
      } else if (!admin.emailVerified) {
        await tx.update(user).set({ emailVerified: true }).where(eq(user.id, admin.id));
      }
      if (!admin) throw new Error('Failed to create the admin account');

      await tx
        .delete(account)
        .where(and(eq(account.userId, admin.id), ne(account.providerId, 'credential')));

      const [credential] = await tx
        .select()
        .from(account)
        .where(and(eq(account.userId, admin.id), eq(account.providerId, 'credential')));

      if (!credential) {
        await tx.insert(account).values({
          id: randomUUID(),
          accountId: admin.id,
          providerId: 'credential',
          userId: admin.id,
          password: passwordHash,
        });
      } else if (credential.password !== passwordHash) {
        await tx
          .update(account)
          .set({ password: passwordHash })
          .where(eq(account.id, credential.id));
        await tx.delete(session).where(eq(session.userId, admin.id));
        this.logger.log('Admin password updated from ADMIN_PASSWORD_HASH; admin sessions revoked.');
      }
    });
  }
}
