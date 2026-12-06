import { unwrapResolverError } from '@apollo/server/errors';
import { Logger } from '@nestjs/common';
import type { GraphQLFormattedError } from 'graphql';
import { isProduction } from '../../config/env.js';

const logger = new Logger('GraphQL');

export function formatGraphQLError(
  formatted: GraphQLFormattedError,
  error: unknown,
): GraphQLFormattedError {
  const code = formatted.extensions?.code;

  if (!code || code === 'INTERNAL_SERVER_ERROR') {
    logger.error(unwrapResolverError(error));
    if (isProduction) {
      return {
        message: 'Something went wrong. Try again later.',
        path: formatted.path,
        extensions: { code: 'INTERNAL_SERVER_ERROR' },
      };
    }
  }

  if (!isProduction) return formatted;

  const { originalError: _, ...extensions } = formatted.extensions ?? {};
  const message =
    code === 'GRAPHQL_VALIDATION_FAILED'
      ? formatted.message.replace(/ Did you mean .*$/, '')
      : formatted.message;
  return { ...formatted, message, extensions };
}
