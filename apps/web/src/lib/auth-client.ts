import { createAuthClient } from 'better-auth/react';

// Talks to Better Auth's REST routes on the API (/api/auth/*). Everything else
// goes through Apollo.
export const authClient = createAuthClient({ baseURL: import.meta.env.VITE_API_URL });
