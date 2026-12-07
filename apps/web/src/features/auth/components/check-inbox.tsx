import { Mail } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { authErrorMessage } from '../auth-errors';
import { verifyCallbackURL } from '../auth-urls';

const RESEND_COOLDOWN_SECONDS = 30;

interface CheckInboxProps {
  email: string;
  target: string;
  onUseDifferentEmail: () => void;
}

export function CheckInbox({ email, target, onUseDifferentEmail }: CheckInboxProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  // Move focus here so screen readers announce the new state.
  useEffect(() => headingRef.current?.focus(), []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function resend() {
    setSending(true);
    const { error } = await authClient.sendVerificationEmail({
      email,
      callbackURL: verifyCallbackURL(target),
    });
    setSending(false);
    setStatus(error ? authErrorMessage(error) : `We sent another link to ${email}.`);
    if (!error) setCooldown(RESEND_COOLDOWN_SECONDS);
  }

  return (
    <div className="flex flex-col items-start gap-5">
      <span
        aria-hidden="true"
        className="grid size-16 place-items-center rounded-full bg-surface2 text-gold"
      >
        <Mail className="size-[30px]" strokeWidth={1.6} />
      </span>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-4xl font-medium tracking-[-0.015em] outline-none"
      >
        Check your inbox
      </h1>
      <p className="text-base leading-relaxed text-muted-foreground">
        We sent a verification link to{' '}
        <strong className="font-semibold text-foreground">{email}</strong>. Open it to activate your
        account, then come back to start your wishlist.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          className="h-12"
          onClick={resend}
          disabled={sending || cooldown > 0}
        >
          {sending ? 'Sending…' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend email'}
        </Button>
        <Button variant="link" className="h-12 px-4" onClick={onUseDifferentEmail}>
          Use a different email
        </Button>
      </div>
      <p role="status" className="min-h-5 text-sm text-muted-foreground">
        {status}
      </p>
    </div>
  );
}
