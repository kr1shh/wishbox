import { useApolloClient } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { departmentSchema, DEPARTMENTS, userNameSchema } from '@wishbox/shared';
import { CheckIcon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { FormAlert } from '@/components/form-alert';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { UserAvatar } from '@/components/user-avatar';
import { authErrorMessage } from '@/features/auth/auth-errors';
import { patchViewer, type Viewer } from '@/features/session/session';
import { authClient } from '@/lib/auth-client';

const detailsSchema = z.object({
  name: userNameSchema,
  department: z.string().pipe(departmentSchema),
});
type DetailsValues = z.input<typeof detailsSchema>;
type DetailsData = z.output<typeof detailsSchema>;

export function DetailsCard({ viewer }: { viewer: Viewer }) {
  const client = useApolloClient();
  const form = useForm<DetailsValues, unknown, DetailsData>({
    resolver: zodResolver(detailsSchema),
    defaultValues: { name: viewer.name, department: viewer.department ?? '' },
  });
  const { errors, isSubmitting, isDirty } = form.formState;

  async function onSubmit(values: DetailsData) {
    const { name } = values;
    const { error } = await authClient.updateUser({ name, department: values.department });
    if (error) {
      form.setError('root.server', { message: authErrorMessage(error) });
      return;
    }
    patchViewer(client.cache, viewer.id, {
      name,
      department: values.department,
      needsDepartment: false,
    });
    // Everyone and colleague pages show your name and department.
    client.cache.evict({ id: 'ROOT_QUERY', fieldName: 'people' });
    client.cache.evict({ id: 'ROOT_QUERY', fieldName: 'person' });
    client.cache.gc();
    form.reset({ name, department: values.department });
    toast.success('Profile saved');
  }

  return (
    <section
      aria-labelledby="details-h"
      className="flex flex-col gap-5.5 rounded-card border border-border bg-surface p-6"
    >
      <h2 id="details-h" className="text-[22px] font-medium">
        Your details
      </h2>

      <div className="flex flex-wrap items-center gap-5">
        <UserAvatar
          name={viewer.name}
          image={viewer.image}
          className="size-22 font-heading text-[32px] font-medium"
        />
        <p className="max-w-[340px] text-sm leading-normal text-muted-foreground">
          {viewer.image
            ? 'This is your Google photo. It updates when you change it in your Google account.'
            : viewer.hasGoogle
              ? 'Your Google account has no photo, so colleagues see your initials.'
              : 'Colleagues see your initials. Sign in with Google once to use your Google photo.'}
        </p>
      </div>

      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5.5">
        <FormAlert message={errors.root?.server?.message} />

        <div className="flex flex-wrap gap-4">
          <Field className="min-w-0 flex-[1_1_220px]">
            <FieldLabel htmlFor="p-name">Full name</FieldLabel>
            <Input
              id="p-name"
              autoComplete="name"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'p-name-error' : undefined}
              {...form.register('name')}
            />
            <FieldError id="p-name-error" errors={[errors.name]} />
          </Field>
          <Field className="min-w-0 flex-[1_1_200px]">
            <FieldLabel htmlFor="p-dept">Department</FieldLabel>
            <NativeSelect
              id="p-dept"
              required
              className="invalid:text-muted-foreground"
              aria-invalid={!!errors.department}
              aria-describedby={errors.department ? 'p-dept-error' : undefined}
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
            <FieldError id="p-dept-error" errors={[errors.department]} />
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="p-email">Work email</FieldLabel>
          <div className="flex flex-wrap items-center gap-3">
            <Input
              id="p-email"
              type="email"
              value={viewer.email}
              readOnly
              aria-describedby="p-email-hint"
              className="flex-[1_1_240px] bg-surface2"
            />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface2 px-3 py-1.5 text-[13px] font-semibold">
              <CheckIcon aria-hidden="true" className="size-4 text-gold" />
              Verified
            </span>
          </div>
          <p id="p-email-hint" className="text-[13px] text-muted-foreground">
            Your email can’t be changed.
          </p>
        </Field>

        <div className="pt-1">
          <Button type="submit" disabled={isSubmitting || !isDirty} aria-busy={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </form>
    </section>
  );
}
