import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';

interface GoogleButtonProps {
  callbackPath: string;
  onError: (message: string) => void;
  label?: string;
}

/** Starts Google sign-in. Better Auth redirects back to `callbackPath`, or to /sign-in?error=… if refused. */
export function GoogleButton({
  callbackPath,
  onError,
  label = 'Continue with Google',
}: GoogleButtonProps) {
  const [pending, setPending] = useState(false);

  async function start() {
    setPending(true);
    const origin = window.location.origin;
    const { error } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: origin + callbackPath,
      errorCallbackURL: `${origin}/sign-in`,
    });
    // On success the browser is already leaving for Google.
    if (error) {
      setPending(false);
      onError('Google sign-in isn’t available right now. Use your email and password instead.');
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={start}
      disabled={pending}
      className="bg-surface font-medium"
    >
      <span
        aria-hidden="true"
        className="grid size-[22px] place-items-center rounded-full border border-border text-xs font-semibold"
      >
        G
      </span>
      {pending ? 'Opening Google…' : label}
    </Button>
  );
}
