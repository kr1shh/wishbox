import { Query, Resolver } from '@nestjs/graphql';
import { DEPARTMENTS } from '@wishbox/shared';
import { eq } from 'drizzle-orm';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { db } from '../../db/index.js';
import { account } from '../../db/schema/index.js';
import { isAdminEmail } from '../auth/admin.js';
import type { AuthUser } from '../auth/auth.js';
import { ViewerModel } from './viewer.model.js';

const isDepartment = (value: unknown): boolean =>
  typeof value === 'string' && (DEPARTMENTS as readonly string[]).includes(value);

@Resolver(() => ViewerModel)
export class UsersResolver {
  @Query(() => ViewerModel)
  async me(@CurrentUser() user: AuthUser): Promise<ViewerModel> {
    const providers = await db
      .select({ providerId: account.providerId })
      .from(account)
      .where(eq(account.userId, user.id));

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image ?? null,
      department: user.department ?? null,
      isAdmin: isAdminEmail(user.email),
      needsDepartment: !isDepartment(user.department),
      hasPassword: providers.some((p) => p.providerId === 'credential'),
      hasGoogle: providers.some((p) => p.providerId === 'google'),
    };
  }
}
