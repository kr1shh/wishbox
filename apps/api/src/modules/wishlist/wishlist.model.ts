import { Field, ID, InputType, Int, ObjectType } from '@nestjs/graphql';
import { EventSettingsModel } from '../settings/settings.model.js';

@ObjectType('WishlistItem')
export class WishlistItemModel {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field(() => Int)
  priceInr: number;

  @Field(() => String, { nullable: true })
  url: string | null;

  @Field(() => String, { nullable: true })
  note: string | null;

  @Field()
  createdAt: Date;

  @Field({
    description: 'Price is outside the current range (the range changed after it was added)',
  })
  outOfRange: boolean;
}

@ObjectType('MyWishlist')
export class MyWishlistModel {
  @Field()
  aboutMe: string;

  @Field(() => [WishlistItemModel])
  items: WishlistItemModel[];

  @Field(() => EventSettingsModel)
  settings: EventSettingsModel;
}

@InputType()
export class WishlistItemInput {
  @Field()
  name: string;

  @Field(() => Int)
  priceInr: number;

  @Field(() => String, { nullable: true })
  url?: string | null;

  @Field(() => String, { nullable: true })
  note?: string | null;
}
