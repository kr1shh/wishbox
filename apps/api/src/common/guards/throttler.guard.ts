import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CLIENT_IP_HEADER } from '../../modules/auth/auth.js';
import { DEFAULT_RATE_LIMIT, RATE_LIMIT_KEY } from '../decorators/throttle.decorator.js';
import { rateLimitedError } from '../errors.js';
import { type AuthedRequest, getRequest } from '../request.js';

const WINDOW_MS = 60_000;

interface Window {
  count: number;
  resetAt: number;
}

/**
 * Fixed one-minute windows, counted per caller (signed-in user, else IP) and per
 * resolver. In memory: each API instance keeps its own counts. (Replaces
 * @nestjs/throttler, which is CommonJS and can't load the ESM-only Nest 12 on Vercel.)
 */
@Injectable()
export class GqlThrottlerGuard implements CanActivate {
  private readonly windows = new Map<string, Window>();
  private nextSweep = 0;

  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const limit =
      this.reflector.getAllAndOverride<number | undefined>(RATE_LIMIT_KEY, [
        ctx.getHandler(),
        ctx.getClass(),
      ]) ?? DEFAULT_RATE_LIMIT;

    const now = Date.now();
    this.sweep(now);

    const key = `${tracker(getRequest(ctx))}|${ctx.getClass().name}.${ctx.getHandler().name}`;
    const window = this.windows.get(key);
    if (!window || window.resetAt <= now) {
      this.windows.set(key, { count: 1, resetAt: now + WINDOW_MS });
      return true;
    }
    if (window.count >= limit) throw rateLimitedError();
    window.count++;
    return true;
  }

  /** Drops expired windows about once a minute so the map doesn't grow forever. */
  private sweep(now: number) {
    if (now < this.nextSweep) return;
    this.nextSweep = now + WINDOW_MS;
    for (const [key, w] of this.windows) if (w.resetAt <= now) this.windows.delete(key);
  }
}

function tracker(req: AuthedRequest): string {
  if (req.user) return `user:${req.user.id}`;
  return `ip:${String(req.headers[CLIENT_IP_HEADER] ?? req.ip)}`;
}
