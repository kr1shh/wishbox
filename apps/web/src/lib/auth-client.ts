import { inferAdditionalFields } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import { env } from './env';

// Talks to Better Auth's REST routes on the API (/api/auth/*). Everything else
// goes through Apollo. The fields mirror user.additionalFields in apps/api/src/modules/auth/auth.ts.
export const authClient = createAuthClient({
  baseURL: env.apiUrl,
  plugins: [
    inferAdditionalFields({
      user: {
        department: { type: 'string', required: false, input: true },
        aboutMe: { type: 'string', required: false, input: false },
      },
    }),
  ],
});
