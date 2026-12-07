import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import { ALLOWED_EMAIL_DOMAIN, companyEmailSchema } from '@wishbox/shared';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FormAlert } from '@/components/form-alert';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth-client';
import { authErrorMessage } from './auth-errors';
import { resetRedirectURL } from './auth-urls';
import { CheckInbox, EmailAddress } from './components/check-inbox';

const forgotSchema = z.object({ email: companyEmailSchema });

type ForgotValues = z.input<typeof forgotSchema>;

/** Returns an error message, or null. The API answers the same whether or not the account exists. */
async function requestReset(email: string): Promise<string | null> {
  const { error } = await authClient.requestPasswordReset({
    email,
    redirectTo: resetRedirectURL(),
  });
  return error ? authErrorMessage(error) : null;
}

export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [alert, setAlert] = useState<string | null>(null);
  const form = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });
  const { errors, isSubmitting } = form.formState;

  const cameBack = useRef(false);
  useEffect(() => {
    if (!sentTo && cameBack.current) form.setFocus('email');
  }, [sentTo, form]);

  async function onSubmit(values: ForgotValues) {
    setAlert(null);
    const email = values.email.trim();
    const error = await requestReset(email);
    if (error) setAlert(error);
    else setSentTo(email);
  }

  if (sentTo) {
    return (
      <CheckInbox
        email={sentTo}
        onResend={() => requestReset(sentTo)}
        onUseDifferentEmail={() => {
          cameBack.current = true;
          setSentTo(null);
        }}
      >
        If <EmailAddress>{sentTo}</EmailAddress> has a WishBox account, we’ve sent it a link to
        choose a new password. The link works for one hour.
      </CheckInbox>
    );
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-medium tracking-[-0.015em]">Forgot your password?</h1>
        <p className="text-[15px] leading-normal text-muted-foreground">
          Enter your work email and we’ll send you a link to choose a new one.
        </p>
      </div>

      <FormAlert message={alert ?? undefined} />

      <Field>
        <FieldLabel htmlFor="email">Work email</FieldLabel>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder={`you@${ALLOWED_EMAIL_DOMAIN}`}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'email-error' : undefined}
          {...form.register('email')}
        />
        <FieldError id="email-error" errors={[errors.email]} />
      </Field>

      <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Send reset link'}
      </Button>

      <p className="border-t border-border pt-[18px] text-sm text-muted-foreground">
        Remembered it?{' '}
        <Link to="/sign-in" className="font-semibold text-link underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
