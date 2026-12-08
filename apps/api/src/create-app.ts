import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { env, isProduction, webOrigins } from './config/env.js';

/** Builds the configured Nest app. `main.ts` listens on it; `vercel.ts` serves it as a function. */
export async function createApp() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
  });

  // Behind a proxy (Vercel, a load balancer), trust its X-Forwarded-For so req.ip is
  // the real client: rate limits key on it.
  if (env.TRUST_PROXY > 0) app.set('trust proxy', env.TRUST_PROXY);

  app.use(helmet({ contentSecurityPolicy: isProduction ? undefined : false }));
  app.enableCors({ origin: webOrigins, credentials: true });

  return app;
}
