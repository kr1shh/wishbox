import { formatInr, type PriceRange, type WishlistItemData } from '@wishbox/shared';
import type { ReactNode } from 'react';
import { FormAlert } from '@/components/form-alert';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { ItemForm, ItemFormValues } from './use-item-form';

interface ItemFieldsProps {
  form: ItemForm;
  /** Prefix for element ids, so the add form and the edit dialog can both be on the page. */
  idPrefix: string;
  range: PriceRange;
  onSubmit: (values: WishlistItemData) => Promise<void>;
  /** The submit button (and anything next to it). */
  children: ReactNode;
}

export function ItemFields({ form, idPrefix, range, onSubmit, children }: ItemFieldsProps) {
  const { errors } = form.formState;
  const id = (name: string) => `${idPrefix}-${name}`;
  const errorId = (name: keyof ItemFormValues) => (errors[name] ? id(`${name}-error`) : undefined);

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4.5">
      <FormAlert message={errors.root?.server?.message} />

      <Field>
        <FieldLabel htmlFor={id('name')}>What would you like?</FieldLabel>
        <Input
          id={id('name')}
          autoComplete="off"
          aria-invalid={!!errors.name}
          aria-describedby={errorId('name')}
          {...form.register('name')}
        />
        <FieldError id={id('name-error')} errors={[errors.name]} />
      </Field>

      <Field>
        <FieldLabel htmlFor={id('priceInr')}>Price (₹)</FieldLabel>
        <Input
          id={id('priceInr')}
          placeholder={`${formatInr(range.min)} – ${formatInr(range.max)}`}
          inputMode="numeric"
          autoComplete="off"
          aria-invalid={!!errors.priceInr}
          aria-describedby={errorId('priceInr')}
          {...form.register('priceInr')}
        />
        <FieldError id={id('priceInr-error')} errors={[errors.priceInr]} />
      </Field>

      <Field>
        <FieldLabel htmlFor={id('url')}>
          Shop link <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Input
          id={id('url')}
          type="url"
          inputMode="url"
          placeholder="https://"
          autoComplete="off"
          aria-invalid={!!errors.url}
          aria-describedby={errorId('url')}
          {...form.register('url')}
        />
        <FieldError id={id('url-error')} errors={[errors.url]} />
      </Field>

      <Field>
        <FieldLabel htmlFor={id('note')}>
          Note <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Input
          id={id('note')}
          placeholder="Colour, size, any brand is fine…"
          autoComplete="off"
          aria-invalid={!!errors.note}
          aria-describedby={errorId('note')}
          {...form.register('note')}
        />
        <FieldError id={id('note-error')} errors={[errors.note]} />
      </Field>

      {children}
    </form>
  );
}
