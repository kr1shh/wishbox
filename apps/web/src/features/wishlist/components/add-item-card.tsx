import { useApolloClient, useMutation } from '@apollo/client/react';
import { MAX_ITEMS, type PriceRange, type WishlistItemData } from '@wishbox/shared';
import { PlusIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { applyServerErrors } from '@/lib/form-errors';
import { appendItem, noteIfLocked } from '../cache';
import { ADD_WISHLIST_ITEM } from '../graphql';
import { ItemFields } from './item-form';
import { emptyItem, useItemForm } from './use-item-form';

export function AddItemCard({ range, itemCount }: { range: PriceRange; itemCount: number }) {
  const form = useItemForm(range);
  const { isSubmitting } = form.formState;
  const client = useApolloClient();
  const [addItem] = useMutation(ADD_WISHLIST_ITEM, {
    update: (cache, { data }) => {
      if (data) appendItem(cache, data.addWishlistItem);
    },
  });

  async function onSubmit(input: WishlistItemData) {
    try {
      await addItem({ variables: { input } });
      form.reset(emptyItem);
      toast.success('Added to your wishlist');
      document.getElementById('add-name')?.focus();
    } catch (error) {
      noteIfLocked(client.cache, error);
      applyServerErrors(error, form);
    }
  }

  const full = itemCount >= MAX_ITEMS;

  return (
    <section
      aria-labelledby="add-h"
      className="flex flex-col gap-4.5 rounded-card border border-border bg-surface p-6"
    >
      <h2 id="add-h" className="text-[22px] font-medium">
        Add a wish
      </h2>
      {full ? (
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          You’ve added {MAX_ITEMS} wishes, the most a list can hold. Remove one to add another.
        </p>
      ) : (
        <ItemFields form={form} idPrefix="add" range={range} onSubmit={onSubmit}>
          <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
            <PlusIcon aria-hidden="true" />
            {isSubmitting ? 'Adding…' : 'Add to wishlist'}
          </Button>
        </ItemFields>
      )}
    </section>
  );
}
