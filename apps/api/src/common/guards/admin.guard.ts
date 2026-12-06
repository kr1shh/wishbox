import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { isAdminEmail } from '../../modules/auth/admin.js';
import { getRequest } from '../request.js';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const user = getRequest(ctx).user;
    if (!user || !isAdminEmail(user.email)) throw new ForbiddenException('Admins only');
    return true;
  }
}
