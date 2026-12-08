import { join } from 'node:path';
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import type { Request, Response } from 'express';
import { AppResolver } from './app.resolver.js';
import { depthLimit } from './common/graphql/depth-limit.js';
import { formatGraphQLError } from './common/graphql/format-error.js';
import { RateLimitModule } from './common/rate-limit.module.js';
import { isProduction } from './config/env.js';
import { auth, CLIENT_IP_HEADER } from './modules/auth/auth.js';
import { AdminModule } from './modules/admin/admin.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { WishlistModule } from './modules/wishlist/wishlist.module.js';

@Module({
  imports: [
    AuthModule.forRoot({
      auth,
      disableTrustedOriginsCors: true,
      bodyParser: { json: { limit: '32kb' }, urlencoded: { limit: '32kb' } },
      middleware: (req: Request, _res: Response, next: () => void) => {
        req.headers[CLIENT_IP_HEADER] = req.ip ?? req.socket.remoteAddress ?? '';
        next();
      },
    }),
    RateLimitModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      // Development writes schema.gql (committed; web codegen reads it). Production
      // builds the schema in memory: serverless file systems are read-only.
      autoSchemaFile: isProduction ? true : join(import.meta.dirname, '..', 'schema.gql'),
      sortSchema: true,
      playground: false,
      introspection: !isProduction,
      includeStacktraceInErrorResponses: !isProduction,
      validationRules: [depthLimit(6)],
      formatError: formatGraphQLError,
      context: ({ req, res }: { req: Request; res: Response }) => ({ req, res }),
    }),
    UsersModule,
    WishlistModule,
    AdminModule,
  ],
  providers: [AppResolver],
})
export class AppModule {}
