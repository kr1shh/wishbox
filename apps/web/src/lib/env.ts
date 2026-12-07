import { z } from 'zod';

const schema = z.object({
  VITE_API_URL: z.url(),
  VITE_GRAPHQL_URL: z.url(),

  // 'true' once the API has GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET; hides Google sign-in until then.
  VITE_GOOGLE_SIGN_IN: z.enum(['true', 'false']).default('false'),
});

const parsed = schema.safeParse(import.meta.env);
if (!parsed.success) {
  throw new Error(`Invalid apps/web/.env:\n${z.prettifyError(parsed.error)}`);
}

/** Read env values from here, not import.meta.env, so a missing one fails at startup. */
export const env = {
  apiUrl: parsed.data.VITE_API_URL,
  graphqlUrl: parsed.data.VITE_GRAPHQL_URL,
  googleSignIn: parsed.data.VITE_GOOGLE_SIGN_IN === 'true',
  isDev: import.meta.env.DEV,
};
