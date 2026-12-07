import { useMutation } from '@apollo/client/react';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { WishlistItemFieldsFragment } from '@/graphql/generated/graphql';
import { noteIfLocked, removeItem } from '../cache';
import { REMOVE_WISHLIST_ITEM } from '../graphql';

interface RemoveItemDialogProps {
  item: WishlistItemFieldsFragment;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RemoveItemDialog({ item, open, onOpenChange }: RemoveItemDialogProps) {
  const [remove, { loading, client }] = useMutation(REMOVE_WISHLIST_ITEM, {
    update: (cache, { data }) => {
      if (data) removeItem(cache, data.removeWishlistItem);
    },
  });

  async function onRemove() {
    try {
      await remove({ variables: { id: item.id } });
      onOpenChange(false);
      toast.success('Wish removed');
    } catch (error) {
      onOpenChange(false);
      if (
        !noteIfLocked(client.cache, error) &&
        CombinedGraphQLErrors.is(error) &&
        error.errors.some((e) => e.extensions?.code === 'NOT_FOUND')
      ) {
        // Already gone (removed in another tab): drop it here too.
        removeItem(client.cache, item.id);
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Remove this wish?</DialogTitle>
          <DialogDescription>
            “{item.name}” will be taken off your list. You can add it again later.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Keep it</DialogClose>
          <Button variant="destructive" onClick={onRemove} disabled={loading} aria-busy={loading}>
            {loading ? 'Removing…' : 'Remove'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
