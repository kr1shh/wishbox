import { env } from './config/env.js';
import { createApp } from './create-app.js';

async function bootstrap() {
  const app = await createApp();
  app.enableShutdownHooks();
  await app.listen(env.PORT);
}
void bootstrap();
