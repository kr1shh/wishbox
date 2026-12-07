import { zodResolver } from '@hookform/resolvers/zod';
import { getRouteApi, Link } from '@tanstack/react-router';
import {
  ALLOWED_EMAIL_DOMAIN,
  companyEmailSchema,
  departmentSchema,
  DEPARTMENTS,
  passwordSchema,
  userNameSchema,
} from '@wishbox/shared';
import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { FormAlert } from '@/components/form-alert';
import { PasswordInput } from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { safeRedirect } from '@/features/session/session';
import { authClient } from '@/lib/auth-client';
import { env } from '@/lib/env';
import { authErrorMessage, EMAIL_ERROR_CODES } from './auth-errors';
import { verifyCallbackURL } from './auth-urls';
import { CheckInbox, EmailAddress } from './components/check-inbox';
import { GoogleButton } from './components/google-button';
import { OrDivider } from './components/or-divider';
import { PasswordStrength } from './components/password-strength';

const route = getRouteApi('/_auth/register');

const registerSchema = z
  .object({
    name: userNameSchema,
    department: z.string().pipe(departmentSchema),
    email: companyEmailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords don’t match',
  });

type RegisterValues = z.input<typeof registerSchema>;

export function RegisterPage() {
  const search = route.useSearch();
  const target = safeRedirect(search.redirect);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [alert, setAlert] = useState<string | null>(null);

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', department: '', email: '', password: '', confirmPassword: '' },
  });
  const { errors, isSubmitting } = form.formState;
  const password = useWatch({ control: form.control, name: 'password' });

  // Back from "Check your inbox": put the cursor where the change is likely needed.
  const cameBack = useRef(false);
  useEffect(() => {
    if (!sentTo && cameBack.current) form.setFocus('email');
  }, [sentTo, form]);

  async function onSubmit(values: RegisterValues) {
    setAlert(null);
    const email = values.email.trim();
    const { error } = await authClient.signUp.email({
      name: values.name.trim(),
      department: values.department,
      email,
      password: values.password,
      callbackURL: verifyCallbackURL(target),
    });

    if (error) {
      if (error.code && EMAIL_ERROR_CODES.has(error.code)) {
        form.setError(
          'email',
          { type: 'server', message: authErrorMessage(error) },
          { shouldFocus: true },
        );
      } else {
        setAlert(authErrorMessage(error));
      }
      return;
    }
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <CheckInbox
        email={sentTo}
        onResend={async () => {
          const { error } = await authClient.sendVerificationEmail({
            email: sentTo,
            callbackURL: verifyCallbackURL(target),
          });
          return error ? authErrorMessage(error) : null;
        }}
        onUseDifferentEmail={() => {
          cameBack.current = true;
          setSentTo(null);
        }}
      >
        We sent a verification link to <EmailAddress>{sentTo}</EmailAddress>. Open it to activate
        your account, then come back to start your wishlist.
      </CheckInbox>
    );
  }

  const describedBy = (field: keyof RegisterValues, extra?: string) =>
    [errors[field] ? `${field}-error` : null, extra].filter(Boolean).join(' ') || undefined;

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-medium tracking-[-0.015em]">Create your account</h1>
        <p className="text-[15px] leading-normal text-muted-foreground">
          Takes a minute. Only @{ALLOWED_EMAIL_DOMAIN} addresses can join.
        </p>
      </div>

      <FormAlert message={alert ?? undefined} />

      {env.googleSignIn && (
        <>
          <GoogleButton callbackPath={target} onError={setAlert} label="Sign up with Google" />
          <OrDivider label="or sign up with email" />
        </>
      )}

      <div className="flex flex-wrap gap-4">
        <Field className="min-w-0 flex-[1_1_180px]">
          <FieldLabel htmlFor="name">Full name</FieldLabel>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Your name"
            aria-invalid={!!errors.name}
            aria-describedby={describedBy('name')}
            {...form.register('name')}
          />
          <FieldError id="name-error" errors={[errors.name]} />
        </Field>
        <Field className="min-w-0 flex-[1_1_160px]">
          <FieldLabel htmlFor="department">Department</FieldLabel>
          <NativeSelect
            id="department"
            required
            className="invalid:text-muted-foreground"
            aria-invalid={!!errors.department}
            aria-describedby={describedBy('department')}
            {...form.register('department')}
          >
            <option value="" disabled>
              Choose…
            </option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </NativeSelect>
          <FieldError id="department-error" errors={[errors.department]} />
        </Field>
      </div>

      <Field>
        <FieldLabel htmlFor="email">Work email</FieldLabel>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder={`you@${ALLOWED_EMAIL_DOMAIN}`}
          aria-invalid={!!errors.email}
          aria-describedby={describedBy('email')}
          {...form.register('email')}
        />
        <FieldError id="email-error" errors={[errors.email]} />
      </Field>

      <Field>
        <FieldLabel htmlFor="password">Password</FieldLabel>
        <PasswordInput
          id="password"
          autoComplete="new-password"
          aria-invalid={!!errors.password}
          aria-describedby={describedBy('password', 'password-hint')}
          {...form.register('password')}
        />
        <PasswordStrength password={password} id="password-hint" />
        <FieldError id="password-error" errors={[errors.password]} />
      </Field>

      <Field>
        <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
        <PasswordInput
          id="confirmPassword"
          autoComplete="new-password"
          aria-invalid={!!errors.confirmPassword}
          aria-describedby={describedBy('confirmPassword')}
          {...form.register('confirmPassword')}
        />
        <FieldError id="confirmPassword-error" errors={[errors.confirmPassword]} />
      </Field>

      <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? 'Creating account…' : 'Create account'}
      </Button>

      <p className="border-t border-border pt-[18px] text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          to="/sign-in"
          search={{ redirect: search.redirect }}
          className="font-semibold text-link underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
