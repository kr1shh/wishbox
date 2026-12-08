import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Express } from 'express';
import { createApp } from './create-app.js';

// Vercel entry: build the app once per instance (warm requests reuse it) and hand
// every request to its Express instance. `api/index.js` re-exports this.
let server: Promise<Express> | undefined;

async function getServer(): Promise<Express> {
  const app = await createApp();
  await app.init();
  return app.getHttpAdapter().getInstance() as Express;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  server ??= getServer().catch((err: unknown) => {
    server = undefined; // retry on the next request instead of caching the failure
    throw err;
  });
  const app = await server;
  app(req, res);
}
