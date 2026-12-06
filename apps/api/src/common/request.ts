import type { ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext, type GqlContextType } from '@nestjs/graphql';
import type { Request } from 'express';
import type { AuthUser } from '../modules/auth/auth.js';

export type AuthedRequest = Request & { user?: AuthUser | null };

export function getRequest(ctx: ExecutionContext): AuthedRequest {
  return ctx.getType<GqlContextType>() === 'graphql'
    ? GqlExecutionContext.create(ctx).getContext<{ req: AuthedRequest }>().req
    : ctx.switchToHttp().getRequest<AuthedRequest>();
}
