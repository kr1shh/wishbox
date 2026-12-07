import { useMutation } from '@apollo/client/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { eventSettingsSchema } from '@wishbox/shared';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { FormAlert } from '@/components/form-alert';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { EventSettingsFieldsFragment } from '@/graphql/generated/graphql';
import { formatDay, todayInIST } from '@/lib/dates';
import { applyServerErrors } from '@/lib/form-errors';
import { UPDATE_EVENT_SETTINGS } from '../graphql';

const rupeesText = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter a ${label}`)
    .transform((v) => Number(v.replace(/[₹,\s]/g, '')));

/** The shared settings schema, with prices typed as text and an empty date meaning "no lock". */
const formSchema = z
  .object({
    priceMinInr: rupeesText('minimum'),
    priceMaxInr: rupeesText('maximum'),
    lockDate: z.string().transform((v) => v || null),
  })
  .pipe(eventSettingsSchema);

type FormValues = z.input<typeof formSchema>;
type FormData = z.output<typeof formSchema>;

const toForm = (s: EventSettingsFieldsFragment): FormValues => ({
  priceMinInr: String(s.priceMinInr),
  priceMaxInr: String(s.priceMaxInr),
  lockDate: s.lockDate ?? '',
});

function lockHint(lockDate: string): string {
  if (!lockDate) return 'No lock date set, so lists stay editable.';
  if (lockDate < todayInIST())
    return `${formatDay(lockDate)} has passed, so lists lock as soon as you save.`;
  return `Lists can be edited until the end of ${formatDay(lockDate)} (midnight IST), then lock.`;
}

export function SettingsForm({ settings }: { settings: EventSettingsFieldsFragment }) {
  const form = useForm<FormValues, unknown, FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: toForm(settings),
  });
  const { errors, isSubmitting, isDirty } = form.formState;
  const lockDate = useWatch({ control: form.control, name: 'lockDate' });
  const [save] = useMutation(UPDATE_EVENT_SETTINGS, {
    update: (cache) => {
      // Item "outside the range" flags and lock state are computed per list, so reload them.
      cache.evict({ id: 'ROOT_QUERY', fieldName: 'myWishlist' });
      cache.evict({ id: 'ROOT_QUERY', fieldName: 'person' });
      cache.gc();
    },
  });

  async function onSubmit(input: FormData) {
    try {
      const { data } = await save({ variables: { input } });
      if (data) form.reset(toForm(data.updateEventSettings));
      toast.success('Event settings saved');
    } catch (error) {
      applyServerErrors(error, form);
    }
  }

  const err = (name: keyof FormValues) => (errors[name] ? `${name}-error` : undefined);

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex min-w-0 flex-[1_1_420px] flex-col gap-5"
    >
      <FormAlert message={errors.root?.server?.message} />

      <section
        aria-labelledby="range-h"
        className="flex flex-col gap-4.5 rounded-card border border-border bg-surface p-6"
      >
        <div className="flex flex-col gap-1">
          <h2 id="range-h" className="text-[22px] font-medium">
            Gift price range
          </h2>
          <p className="text-sm leading-normal text-muted-foreground">
            New and edited wishes must fall inside it. Wishes already outside a new range stay, and
            their owners see a note to update them.
          </p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Field className="min-w-0 flex-[1_1_140px]">
            <FieldLabel htmlFor="priceMinInr">Minimum (₹)</FieldLabel>
            <Input
              id="priceMinInr"
              inputMode="numeric"
              autoComplete="off"
              aria-invalid={!!errors.priceMinInr}
              aria-describedby={err('priceMinInr')}
              {...form.register('priceMinInr')}
            />
            <FieldError id="priceMinInr-error" errors={[errors.priceMinInr]} />
          </Field>
          <Field className="min-w-0 flex-[1_1_140px]">
            <FieldLabel htmlFor="priceMaxInr">Maximum (₹)</FieldLabel>
            <Input
              id="priceMaxInr"
              inputMode="numeric"
              autoComplete="off"
              aria-invalid={!!errors.priceMaxInr}
              aria-describedby={err('priceMaxInr')}
              {...form.register('priceMaxInr')}
            />
            <FieldError id="priceMaxInr-error" errors={[errors.priceMaxInr]} />
          </Field>
        </div>
      </section>

      <section
        aria-labelledby="lock-h"
        className="flex flex-col gap-4.5 rounded-card border border-border bg-surface p-6"
      >
        <div className="flex flex-col gap-1">
          <h2 id="lock-h" className="text-[22px] font-medium">
            Lock wishlists after
          </h2>
          <p className="text-sm leading-normal text-muted-foreground">
            After this date lists become read-only, so nobody’s gift changes mid-shopping.
          </p>
        </div>
        <Field className="max-w-75">
          <FieldLabel htmlFor="lockDate">Last day to edit</FieldLabel>
          <div className="flex items-center gap-2">
            <Input
              id="lockDate"
              type="date"
              aria-invalid={!!errors.lockDate}
              aria-describedby={['lockDate-hint', err('lockDate')].filter(Boolean).join(' ')}
              {...form.register('lockDate')}
            />
            {lockDate && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => form.setValue('lockDate', '', { shouldDirty: true })}
              >
                Clear
              </Button>
            )}
          </div>
          <p id="lockDate-hint" aria-live="polite" className="text-[13px] text-muted-foreground">
            {lockHint(lockDate)}
          </p>
          <FieldError id="lockDate-error" errors={[errors.lockDate]} />
        </Field>
      </section>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isSubmitting || !isDirty} aria-busy={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save changes'}
        </Button>
        {isDirty && (
          <Button type="button" variant="outline" onClick={() => form.reset(toForm(settings))}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
