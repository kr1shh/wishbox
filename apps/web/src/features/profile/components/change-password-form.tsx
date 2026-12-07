import { zodResolver } from '@hookform/resolvers/zod';
import { passwordSchema } from '@wishbox/shared';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { FormAlert } from '@/components/form-alert';
import { PasswordInput } from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { authErrorMessage } from '@/features/auth/auth-errors';
import { PasswordStrength } from '@/features/auth/components/password-strength';
import { authClient } from '@/lib/auth-client';

const changeSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords don’t match',
  });

type ChangeValues = z.input<typeof changeSchema>;

export function ChangePasswordForm({ onDone }: { onDone: () => void }) {
  const form = useForm<ChangeValues>({
    resolver: zodResolver(changeSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });
  const { errors, isSubmitting } = form.formState;
  const newPassword = useWatch({ control: form.control, name: 'newPassword' });

  async function onSubmit(values: ChangeValues) {
    const { error } = await authClient.changePassword({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
      revokeOtherSessions: true,
    });
    if (error) {
      const message = authErrorMessage(error);
      if (error.code === 'INVALID_PASSWORD') form.setError('currentPassword', { message });
      else if (error.code === 'WEAK_PASSWORD') form.setError('newPassword', { message });
      else form.setError('root.server', { message });
      return;
    }
    toast.success('Password changed. Other devices have been signed out.');
    onDone();
  }

  const describedBy = (...ids: (string | false)[]) => ids.filter(Boolean).join(' ') || undefined;

  return (
    <form
      id="pw-form"
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-4 rounded-[14px] bg-surface2 p-5 max-sm:p-4"
    >
      <FormAlert message={errors.root?.server?.message} />
      <Field>
        <FieldLabel htmlFor="pw-cur">Current password</FieldLabel>
        <PasswordInput
          id="pw-cur"
          autoComplete="current-password"
          aria-invalid={!!errors.currentPassword}
          aria-describedby={describedBy(!!errors.currentPassword && 'pw-cur-error')}
          {...form.register('currentPassword')}
        />
        <FieldError id="pw-cur-error" errors={[errors.currentPassword]} />
      </Field>
      <div className="flex flex-wrap gap-4">
        <Field className="min-w-0 flex-[1_1_200px]">
          <FieldLabel htmlFor="pw-new">New password</FieldLabel>
          <PasswordInput
            id="pw-new"
            autoComplete="new-password"
            aria-invalid={!!errors.newPassword}
            aria-describedby={describedBy('pw-new-hint', !!errors.newPassword && 'pw-new-error')}
            {...form.register('newPassword')}
          />
          <PasswordStrength password={newPassword} id="pw-new-hint" />
          <FieldError id="pw-new-error" errors={[errors.newPassword]} />
        </Field>
        <Field className="min-w-0 flex-[1_1_200px]">
          <FieldLabel htmlFor="pw-new2">Confirm new password</FieldLabel>
          <PasswordInput
            id="pw-new2"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            aria-describedby={describedBy(!!errors.confirmPassword && 'pw-new2-error')}
            {...form.register('confirmPassword')}
          />
          <FieldError id="pw-new2-error" errors={[errors.confirmPassword]} />
        </Field>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="sm" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? 'Updating…' : 'Update password'}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
