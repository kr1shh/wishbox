import { z } from 'zod';

// An empty value counts as unset.
const optionalUrl = z.preprocess((v) => (v === '' ? undefined : v), z.url().optional());

const schema = z.object({
  // Leave both unset when the web host forwards /api and /graphql to the API
  // (apps/web/vercel.json): the app then calls its own origin, so the session cookie
  // stays first-party. Set them in development, where the API is a separate server.
  VITE_API_URL: optionalUrl,
  VITE_GRAPHQL_URL: optionalUrl,

  // 'true' once the API has GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET; hides Google sign-in until then.
  VITE_GOOGLE_SIGN_IN: z.enum(['true', 'false']).default('false'),
});

const parsed = schema.safeParse(import.meta.env);
if (!parsed.success) {
  throw new Error(`Invalid apps/web/.env:\n${z.prettifyError(parsed.error)}`);
}

/** Read env values from here, not import.meta.env, so a missing one fails at startup. */
export const env = {
  apiUrl: parsed.data.VITE_API_URL ?? window.location.origin,
  graphqlUrl: parsed.data.VITE_GRAPHQL_URL ?? `${window.location.origin}/graphql`,
  googleSignIn: parsed.data.VITE_GOOGLE_SIGN_IN === 'true',
  isDev: import.meta.env.DEV,
};
