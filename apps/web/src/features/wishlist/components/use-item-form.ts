import { zodResolver } from '@hookform/resolvers/zod';
import { wishlistItemSchema, type PriceRange, type WishlistItemData } from '@wishbox/shared';
import { useMemo } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { z } from 'zod';

/** The shared item schema, with the price typed as text ("1,250" is fine). */
function itemFormSchema(range: PriceRange) {
  const item = wishlistItemSchema(range);
  return item.extend({
    priceInr: z
      .string()
      .trim()
      .min(1, 'Enter a price')
      .transform((v) => Number(v.replace(/[₹,\s]/g, '')))
      .pipe(item.shape.priceInr),
  });
}

export type ItemFormValues = z.input<ReturnType<typeof itemFormSchema>>;
export type ItemForm = UseFormReturn<ItemFormValues, unknown, WishlistItemData>;

export const emptyItem: ItemFormValues = { name: '', priceInr: '', url: '', note: '' };

export function useItemForm(range: PriceRange, defaultValues: ItemFormValues = emptyItem) {
  const schema = useMemo(() => itemFormSchema(range), [range]);
  return useForm<ItemFormValues, unknown, WishlistItemData>({
    resolver: zodResolver(schema),
    defaultValues,
  });
}

/** Form values for an existing item. */
export function itemToForm(item: {
  name: string;
  priceInr: number;
  url: string | null;
  note: string | null;
}): ItemFormValues {
  return {
    name: item.name,
    priceInr: String(item.priceInr),
    url: item.url ?? '',
    note: item.note ?? '',
  };
}
