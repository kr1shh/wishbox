import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { GqlThrottlerGuard } from './guards/throttler.guard.js';

@Module({
  providers: [{ provide: APP_GUARD, useClass: GqlThrottlerGuard }],
})
export class RateLimitModule {}
