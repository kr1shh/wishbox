import { useApolloClient } from '@apollo/client/react';
import { KeyRoundIcon, LockIcon } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { FormAlert } from '@/components/form-alert';
import { Button } from '@/components/ui/button';
import { authErrorMessage } from '@/features/auth/auth-errors';
import { resetRedirectURL } from '@/features/auth/auth-urls';
import { patchViewer, type Viewer } from '@/features/session/session';
import { authClient } from '@/lib/auth-client';
import { env } from '@/lib/env';
import { ChangePasswordForm } from './change-password-form';

function MethodRow({
  icon,
  title,
  detail,
  action,
}: {
  icon: ReactNode;
  title: string;
  detail: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-border py-3.5 not-last:border-b">
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-full border border-border text-sm font-semibold"
      >
        {icon}
      </span>
      <span className="flex min-w-0 flex-[1_1_200px] flex-col gap-0.5">
        <span className="text-[15px] font-semibold">{title}</span>
        <span className="text-[13px] wrap-break-word text-muted-foreground">{detail}</span>
      </span>
      {action && <span className="max-sm:pl-14">{action}</span>}
    </div>
  );
}

const pillClass = 'h-10 rounded-full px-4';

export function SignInMethodsCard({ viewer, error }: { viewer: Viewer; error?: string }) {
  const client = useApolloClient();
  const [alert, setAlert] = useState<string | null>(
    error ? authErrorMessage({ code: error }) : null,
  );
  const [changing, setChanging] = useState(false);
  const [busy, setBusy] = useState<'google' | 'link' | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const showGoogle = env.googleSignIn || viewer.hasGoogle;

  async function connectGoogle() {
    setAlert(null);
    setBusy('google');
    const profileURL = `${window.location.origin}/profile`;
    const { error: linkError } = await authClient.linkSocial({
      provider: 'google',
      callbackURL: profileURL,
      errorCallbackURL: profileURL,
    });
    // On success the browser is already on its way to Google.
    if (linkError) {
      setAlert(authErrorMessage(linkError));
      setBusy(null);
    }
  }

  async function disconnectGoogle() {
    setAlert(null);
    setBusy('google');
    // Unlinking takes Better Auth's own account id, not the provider name.
    const { data: accounts, error: listError } = await authClient.listAccounts();
    const google = accounts?.find((account) => account.providerId === 'google');
    const { error: unlinkError } = google
      ? await authClient.unlinkAccount({ accountId: google.id })
      : { error: listError ?? { code: 'ACCOUNT_NOT_FOUND' } };
    setBusy(null);
    if (unlinkError) {
      setAlert(authErrorMessage(unlinkError));
      return;
    }
    patchViewer(client.cache, viewer.id, { hasGoogle: false });
    toast.success('Google disconnected');
  }

  async function sendSetPasswordLink() {
    setAlert(null);
    setBusy('link');
    const { error: sendError } = await authClient.requestPasswordReset({
      email: viewer.email,
      redirectTo: resetRedirectURL(),
    });
    setBusy(null);
    if (sendError) {
      setAlert(authErrorMessage(sendError));
      return;
    }
    toast.success(`We’ve emailed ${viewer.email} a link to set your password.`);
  }

  function closeChange() {
    setChanging(false);
    toggleRef.current?.focus();
  }

  return (
    <section
      aria-labelledby="signin-h"
      className="flex flex-col gap-1.5 rounded-card border border-border bg-surface p-6"
    >
      <h2 id="signin-h" className="mb-2 text-[22px] font-medium">
        Sign-in methods
      </h2>

      {viewer.isAdmin ? (
        <MethodRow
          icon={<LockIcon className="size-4.5" />}
          title="Password"
          detail="The admin account signs in with its email and password only. The password is set on the server, so it can’t be changed here."
        />
      ) : (
        <>
          <FormAlert message={alert ?? undefined} />

          {showGoogle && (
            <MethodRow
              icon="G"
              title="Google"
              detail={
                viewer.hasGoogle
                  ? `Connected as ${viewer.email}`
                  : 'Sign in with your Google work account too.'
              }
              action={
                viewer.hasGoogle
                  ? viewer.hasPassword && (
                      <Button
                        variant="link"
                        onClick={disconnectGoogle}
                        disabled={busy !== null}
                        aria-busy={busy === 'google'}
                        className="h-10 px-3"
                      >
                        Disconnect
                      </Button>
                    )
                  : env.googleSignIn && (
                      <Button
                        variant="outline"
                        onClick={connectGoogle}
                        disabled={busy !== null}
                        aria-busy={busy === 'google'}
                        className={pillClass}
                      >
                        Connect
                      </Button>
                    )
              }
            />
          )}

          {viewer.hasPassword ? (
            <MethodRow
              icon={<KeyRoundIcon className="size-4.5" />}
              title="Password"
              detail="Changing it signs you out on other devices."
              action={
                <Button
                  ref={toggleRef}
                  variant="outline"
                  className={pillClass}
                  aria-expanded={changing}
                  aria-controls="pw-form"
                  onClick={() => setChanging((open) => !open)}
                >
                  {changing ? 'Close' : 'Change password'}
                </Button>
              }
            />
          ) : (
            <MethodRow
              icon={<KeyRoundIcon className="size-4.5" />}
              title="Password"
              detail="You sign in with Google only. Set a password to sign in with your email too."
              action={
                <Button
                  variant="outline"
                  className={pillClass}
                  onClick={sendSetPasswordLink}
                  disabled={busy !== null}
                  aria-busy={busy === 'link'}
                >
                  Email me a link
                </Button>
              }
            />
          )}

          {changing && <ChangePasswordForm onDone={closeChange} />}
        </>
      )}
    </section>
  );
}
