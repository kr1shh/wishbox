/**
 * Where verification links send people. A valid link signs them in and the
 * auth layout forwards them to `target`; a bad one lands on Sign in with
 * ?error=TOKEN_EXPIRED (or INVALID_TOKEN) so the page can explain.
 */
export const verifyCallbackURL = (target: string) =>
  `${window.location.origin}/sign-in?redirect=${encodeURIComponent(target)}`;

/** Where password reset links land, with ?token=… (or ?error=INVALID_TOKEN). */
export const resetRedirectURL = () => `${window.location.origin}/reset-password`;
