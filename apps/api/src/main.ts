import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { env, isProduction } from './config/env.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    // Better Auth reads the raw request body; nestjs-better-auth re-adds the
    // JSON/urlencoded parsers for every other route.
    bodyParser: false,
  });

  // The CSP is relaxed in development so Apollo's landing page at /graphql loads.
  app.use(helmet({ contentSecurityPolicy: isProduction ? undefined : false }));
  app.enableCors({ origin: env.WEB_ORIGIN, credentials: true });
  app.enableShutdownHooks();

  await app.listen(env.PORT);
}
void bootstrap();
