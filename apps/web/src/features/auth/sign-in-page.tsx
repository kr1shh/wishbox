import { useApolloClient } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { getRouteApi, Link, useRouter } from '@tanstack/react-router';
import { ALLOWED_EMAIL_DOMAIN, companyEmailSchema } from '@wishbox/shared';
import { MailCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FormAlert } from '@/components/form-alert';
import { PasswordInput } from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { safeRedirect } from '@/features/session/session';
import { authClient } from '@/lib/auth-client';
import { env } from '@/lib/env';
import { authErrorMessage } from './auth-errors';
import { verifyCallbackURL } from './auth-urls';
import { GoogleButton } from './components/google-button';
import { OrDivider } from './components/or-divider';

const route = getRouteApi('/_auth/sign-in');

const signInSchema = z.object({
  email: companyEmailSchema,
  password: z.string().min(1, 'Enter your password'),
});

type SignInValues = z.input<typeof signInSchema>;

export function SignInPage() {
  const search = route.useSearch();
  const router = useRouter();
  const apollo = useApolloClient();
  const target = safeRedirect(search.redirect);
  const [notice, setNotice] = useState<string | null>(
    search.reset ? 'Your password has been changed. Sign in with your new password.' : null,
  );
  const [alert, setAlert] = useState<string | null>(
    search.error ? authErrorMessage({ code: search.error }) : null,
  );

  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: SignInValues) {
    setAlert(null);
    setNotice(null);
    const email = values.email.trim();
    const { error } = await authClient.signIn.email({
      email,
      password: values.password,
      // Used by the verification link if the email isn't confirmed yet.
      callbackURL: verifyCallbackURL(target),
    });

    if (error) {
      if (error.code === 'EMAIL_NOT_VERIFIED') {
        setNotice(`Confirm your email first. We’ve sent a new link to ${email}.`);
        return;
      }
      setAlert(authErrorMessage(error));
      if (error.code === 'INVALID_EMAIL_OR_PASSWORD') {
        form.resetField('password');
        form.setFocus('password');
      }
      return;
    }

    await apollo.clearStore();
    await router.navigate({ href: target, replace: true });
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-medium tracking-[-0.015em]">Welcome back</h1>
        <p className="text-[15px] leading-normal text-muted-foreground">
          Sign in to add your wishes and see everyone’s lists.
        </p>
      </div>

      <FormAlert message={alert ?? undefined} />
      {notice && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-input bg-surface2 px-3.5 py-3 text-sm"
        >
          <MailCheck aria-hidden="true" className="mt-px size-[18px] shrink-0 text-gold" />
          <span>{notice}</span>
        </div>
      )}

      {env.googleSignIn && (
        <>
          <GoogleButton callbackPath={target} onError={setAlert} />
          <OrDivider label="or use your work email" />
        </>
      )}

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

      <Field>
        <div className="flex items-baseline justify-between gap-3">
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Link
            to="/forgot-password"
            className="text-sm text-link underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          placeholder="••••••••"
          aria-invalid={!!errors.password}
          aria-describedby={errors.password ? 'password-error' : undefined}
          {...form.register('password')}
        />
        <FieldError id="password-error" errors={[errors.password]} />
      </Field>

      <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </Button>

      <p className="text-[13px] leading-normal text-muted-foreground">
        Only @{ALLOWED_EMAIL_DOMAIN} accounts can sign in.
      </p>

      <p className="border-t border-border pt-[18px] text-sm text-muted-foreground">
        New here?{' '}
        <Link
          to="/register"
          search={{ redirect: search.redirect }}
          className="font-semibold text-link underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
