import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { env, isProduction, webOrigins } from './config/env.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
  });

  app.use(helmet({ contentSecurityPolicy: isProduction ? undefined : false }));
  app.enableCors({ origin: webOrigins, credentials: true });
  app.enableShutdownHooks();

  await app.listen(env.PORT);
}
void bootstrap();
