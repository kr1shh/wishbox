import type { PriceRange } from '@wishbox/shared';
import { PencilIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { WishlistItemFieldsFragment } from '@/graphql/generated/graphql';
import { EditItemDialog } from './edit-item-dialog';
import { ItemCard } from './item-card';
import { RemoveItemDialog } from './remove-item-dialog';

interface MyItemProps {
  item: WishlistItemFieldsFragment;
  index: number;
  range: PriceRange;
  locked: boolean;
  outOfRangeHint: string;
}

export function MyItem({ item, index, range, locked, outOfRangeHint }: MyItemProps) {
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);

  if (locked) return <ItemCard item={item} index={index} />;

  return (
    <>
      <ItemCard
        item={item}
        index={index}
        outOfRangeHint={outOfRangeHint}
        actions={
          <>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Edit ${item.name}`}
              onClick={() => setEditing(true)}
            >
              <PencilIcon aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove ${item.name}`}
              onClick={() => setRemoving(true)}
            >
              <Trash2Icon aria-hidden="true" />
            </Button>
          </>
        }
      />
      <EditItemDialog item={item} range={range} open={editing} onOpenChange={setEditing} />
      <RemoveItemDialog item={item} open={removing} onOpenChange={setRemoving} />
    </>
  );
}
