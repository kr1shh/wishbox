import { GraphQLError } from 'graphql';
import type { z } from 'zod';

export function validationError(error: z.ZodError): GraphQLError {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path.join('.') || '_';
    fieldErrors[field] ??= issue.message;
  }
  return new GraphQLError(error.issues[0]?.message ?? 'Invalid input', {
    extensions: { code: 'BAD_USER_INPUT', fieldErrors },
  });
}

export function parseOrThrow<T extends z.ZodType>(schema: T, value: unknown): z.output<T> {
  const result = schema.safeParse(value);
  if (!result.success) throw validationError(result.error);
  return result.data;
}

export const notFoundError = (what: string) =>
  new GraphQLError(`${what} not found`, { extensions: { code: 'NOT_FOUND' } });

export const wishlistLockedError = () =>
  new GraphQLError('Wishlists are locked and can no longer be changed.', {
    extensions: { code: 'WISHLIST_LOCKED' },
  });

export const limitReachedError = (message: string) =>
  new GraphQLError(message, { extensions: { code: 'LIMIT_REACHED' } });

export const rateLimitedError = () =>
  new GraphQLError('Too many requests. Wait a minute and try again.', {
    extensions: { code: 'RATE_LIMITED' },
  });
