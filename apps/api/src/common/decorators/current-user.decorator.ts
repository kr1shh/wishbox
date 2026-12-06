import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { getRequest } from '../request.js';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => getRequest(ctx).user,
);
