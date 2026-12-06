import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { WishlistItemModel } from '../wishlist/wishlist.model.js';

@ObjectType('Person')
export class PersonModel {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field(() => String, { nullable: true })
  department: string | null;

  @Field(() => String, { nullable: true })
  image: string | null;

  @Field(() => Int)
  itemCount: number;

  @Field()
  isMe: boolean;
}

@ObjectType('PersonWishlist')
export class PersonWishlistModel {
  @Field(() => PersonModel)
  person: PersonModel;

  @Field()
  aboutMe: string;

  @Field(() => [WishlistItemModel])
  items: WishlistItemModel[];
}
