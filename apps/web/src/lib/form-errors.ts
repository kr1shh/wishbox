import { CombinedGraphQLErrors } from '@apollo/client/errors';
import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';

/** Codes whose message is meant for the user and belongs on the form itself. */
const FORM_CODES = new Set(['BAD_USER_INPUT', 'NOT_FOUND', 'LIMIT_REACHED', 'WISHLIST_LOCKED']);

/**
 * Puts API errors on the form: `fieldErrors` under their fields, anything else
 * as `root.server` (show it with <FormAlert>). Returns false for errors the
 * Apollo error link already reports (network, server, rate limit, session).
 */
export function applyServerErrors<T extends FieldValues, C = unknown, O = T>(
  error: unknown,
  form: UseFormReturn<T, C, O>,
): boolean {
  if (!CombinedGraphQLErrors.is(error)) return false;
  const known = new Set(Object.keys(form.formState.defaultValues ?? {}));
  let handled = false;

  for (const e of error.errors) {
    const code = e.extensions?.code;
    if (typeof code !== 'string' || !FORM_CODES.has(code)) continue;
    handled = true;

    const fieldErrors = e.extensions?.fieldErrors as Record<string, string> | undefined;
    const unmatched: string[] = [];
    for (const [field, message] of Object.entries(fieldErrors ?? {})) {
      if (known.has(field)) form.setError(field as Path<T>, { type: 'server', message });
      else unmatched.push(message);
    }
    if (!fieldErrors || unmatched.length > 0) {
      form.setError('root.server', { type: 'server', message: unmatched[0] ?? e.message });
    }
  }
  return handled;
}
