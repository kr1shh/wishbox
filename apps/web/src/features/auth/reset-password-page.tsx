import { zodResolver } from '@hookform/resolvers/zod';
import { getRouteApi, Link, useRouter } from '@tanstack/react-router';
import { passwordSchema } from '@wishbox/shared';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { FormAlert } from '@/components/form-alert';
import { PasswordInput } from '@/components/password-input';
import { Button, buttonVariants } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { authClient } from '@/lib/auth-client';
import { authErrorMessage } from './auth-errors';
import { PasswordStrength } from './components/password-strength';

const route = getRouteApi('/_auth/reset-password');

const resetSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords don’t match',
  });

type ResetValues = z.input<typeof resetSchema>;

const LINK_PROBLEM_CODES = new Set(['INVALID_TOKEN', 'TOKEN_EXPIRED']);

export function ResetPasswordPage() {
  const { token, error } = route.useSearch();
  const router = useRouter();
  const [linkProblem, setLinkProblem] = useState(!token || !!error);
  const [alert, setAlert] = useState<string | null>(null);

  const form = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });
  const { errors, isSubmitting } = form.formState;
  const password = useWatch({ control: form.control, name: 'password' });

  async function onSubmit(values: ResetValues) {
    setAlert(null);
    const { error: resetError } = await authClient.resetPassword({
      newPassword: values.password,
      token: token ?? '',
    });
    if (resetError) {
      if (resetError.code && LINK_PROBLEM_CODES.has(resetError.code)) setLinkProblem(true);
      else setAlert(authErrorMessage(resetError));
      return;
    }
    // The API signs the account out everywhere after a reset, so sign in again.
    await router.navigate({ to: '/sign-in', search: { reset: true }, replace: true });
  }

  if (linkProblem) {
    return (
      <div className="flex flex-col items-start gap-5">
        <h1 className="text-4xl font-medium tracking-[-0.015em]">This link has expired</h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Reset links work once, for one hour. Ask for a new one and use the latest email.
        </p>
        <Link to="/forgot-password" className={buttonVariants()}>
          Send a new link
        </Link>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-medium tracking-[-0.015em]">Choose a new password</h1>
        <p className="text-[15px] leading-normal text-muted-foreground">
          You’ll sign in with it from now on, on every device.
        </p>
      </div>

      <FormAlert message={alert ?? undefined} />

      <Field>
        <FieldLabel htmlFor="password">New password</FieldLabel>
        <PasswordInput
          id="password"
          autoComplete="new-password"
          aria-invalid={!!errors.password}
          aria-describedby={['password-hint', errors.password ? 'password-error' : null]
            .filter(Boolean)
            .join(' ')}
          {...form.register('password')}
        />
        <PasswordStrength password={password} id="password-hint" />
        <FieldError id="password-error" errors={[errors.password]} />
      </Field>

      <Field>
        <FieldLabel htmlFor="confirmPassword">Confirm new password</FieldLabel>
        <PasswordInput
          id="confirmPassword"
          autoComplete="new-password"
          aria-invalid={!!errors.confirmPassword}
          aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
          {...form.register('confirmPassword')}
        />
        <FieldError id="confirmPassword-error" errors={[errors.confirmPassword]} />
      </Field>

      <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? 'Saving…' : 'Save new password'}
      </Button>
    </form>
  );
}
