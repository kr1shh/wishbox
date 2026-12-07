import { useApolloClient, useMutation } from '@apollo/client/react';
import type { PriceRange, WishlistItemData } from '@wishbox/shared';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { WishlistItemFieldsFragment } from '@/graphql/generated/graphql';
import { applyServerErrors } from '@/lib/form-errors';
import { itemChanged, noteIfLocked } from '../cache';
import { UPDATE_WISHLIST_ITEM } from '../graphql';
import { ItemFields } from './item-form';
import { itemToForm, useItemForm } from './use-item-form';

interface EditItemDialogProps {
  item: WishlistItemFieldsFragment;
  range: PriceRange;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditItemDialog({ item, range, open, onOpenChange }: EditItemDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit wish</DialogTitle>
        </DialogHeader>
        {/* Mounted only while open, so it always starts from the saved item. */}
        {open && <EditItemForm item={item} range={range} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function EditItemForm({
  item,
  range,
  onDone,
}: {
  item: WishlistItemFieldsFragment;
  range: PriceRange;
  onDone: () => void;
}) {
  const client = useApolloClient();
  const form = useItemForm(range, itemToForm(item));
  const { isSubmitting } = form.formState;
  const [updateItem] = useMutation(UPDATE_WISHLIST_ITEM, {
    update: (cache) => itemChanged(cache),
  });

  async function onSubmit(input: WishlistItemData) {
    try {
      // The API replaces the whole item, so every field is sent.
      await updateItem({ variables: { id: item.id, input } });
      toast.success('Wish updated');
      onDone();
    } catch (error) {
      if (noteIfLocked(client.cache, error)) return onDone();
      applyServerErrors(error, form);
    }
  }

  return (
    <ItemFields form={form} idPrefix="edit" range={range} onSubmit={onSubmit}>
      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
        <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save changes'}
        </Button>
      </DialogFooter>
    </ItemFields>
  );
}
