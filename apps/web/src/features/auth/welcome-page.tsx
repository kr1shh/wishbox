import { useApolloClient } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { getRouteApi, useRouter } from '@tanstack/react-router';
import { departmentSchema, DEPARTMENTS } from '@wishbox/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FormAlert } from '@/components/form-alert';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { NativeSelect } from '@/components/ui/native-select';
import { safeRedirect, signOut } from '@/features/session/session';
import { authClient } from '@/lib/auth-client';
import { authErrorMessage } from './auth-errors';

const route = getRouteApi('/welcome');

const welcomeSchema = z.object({ department: z.string().pipe(departmentSchema) });

type WelcomeValues = z.input<typeof welcomeSchema>;

export function WelcomePage() {
  const { viewer } = route.useRouteContext();
  const search = route.useSearch();
  const router = useRouter();
  const apollo = useApolloClient();
  const [alert, setAlert] = useState<string | null>(null);
  const firstName = viewer.name.split(' ')[0];

  const form = useForm<WelcomeValues>({
    resolver: zodResolver(welcomeSchema),
    defaultValues: { department: '' },
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit({ department }: WelcomeValues) {
    setAlert(null);
    const { error } = await authClient.updateUser({ department });
    if (error) {
      setAlert(authErrorMessage(error));
      return;
    }
    apollo.cache.modify({
      id: apollo.cache.identify({ __typename: 'Viewer', id: viewer.id }),
      fields: { department: () => department, needsDepartment: () => false },
    });
    await router.navigate({ href: safeRedirect(search.redirect), replace: true });
  }

  async function onSignOut() {
    await signOut(apollo);
    await router.navigate({ to: '/sign-in', replace: true });
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-[22px]">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-medium tracking-[-0.015em]">Welcome, {firstName}</h1>
        <p className="text-[15px] leading-normal text-muted-foreground">
          One more thing before you start: which department are you in? It helps colleagues find you
          on Everyone.
        </p>
      </div>

      <FormAlert message={alert ?? undefined} />

      <Field>
        <FieldLabel htmlFor="department">Department</FieldLabel>
        <NativeSelect
          id="department"
          required
          className="invalid:text-muted-foreground"
          aria-invalid={!!errors.department}
          aria-describedby={errors.department ? 'department-error' : undefined}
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

      <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? 'Saving…' : 'Continue'}
      </Button>

      <p className="text-sm text-muted-foreground">
        Not {viewer.email}?{' '}
        <button
          type="button"
          onClick={onSignOut}
          className="cursor-pointer font-semibold text-link hover:underline"
        >
          Sign out
        </button>
      </p>
    </form>
  );
}
