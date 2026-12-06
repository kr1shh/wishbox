import { type ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { CLIENT_IP_HEADER } from '../../modules/auth/auth.js';
import { rateLimitedError } from '../errors.js';
import { type AuthedRequest, getRequest } from '../request.js';

@Injectable()
export class GqlThrottlerGuard extends ThrottlerGuard {
  protected override getRequestResponse(ctx: ExecutionContext) {
    const req = getRequest(ctx);
    return { req, res: req.res! };
  }

  protected override getTracker(req: AuthedRequest): Promise<string> {
    const ip = req.headers[CLIENT_IP_HEADER];
    return Promise.resolve(req.user ? `user:${req.user.id}` : `ip:${String(ip ?? req.ip)}`);
  }

  protected override throwThrottlingException(): Promise<void> {
    throw rateLimitedError();
  }
}
