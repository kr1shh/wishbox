import { join } from 'node:path';
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import type { Request, Response } from 'express';
import { AppResolver } from './app.resolver.js';
import { auth } from './modules/auth/auth.js';

@Module({
  imports: [
    // Mounts Better Auth at /api/auth/* and registers a global guard: every
    // route and resolver needs a session unless marked @AllowAnonymous().
    AuthModule.forRoot({
      auth,
      // CORS is configured once for the whole app in main.ts.
      disableTrustedOriginsCors: true,
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      // Written to apps/api/schema.gql (same path from src/ and dist/); the web
      // app's GraphQL codegen reads it.
      autoSchemaFile: join(import.meta.dirname, '..', 'schema.gql'),
      sortSchema: true,
      playground: false,
      context: ({ req, res }: { req: Request; res: Response }) => ({ req, res }),
    }),
  ],
  providers: [AppResolver],
})
export class AppModule {}
