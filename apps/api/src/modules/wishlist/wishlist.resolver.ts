import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { WriteThrottle } from '../../common/decorators/throttle.decorator.js';
import type { AuthUser } from '../auth/auth.js';
import { MyWishlistModel, WishlistItemInput, WishlistItemModel } from './wishlist.model.js';
import { WishlistService } from './wishlist.service.js';

@Resolver()
export class WishlistResolver {
  constructor(private readonly wishlist: WishlistService) {}

  @Query(() => MyWishlistModel)
  myWishlist(@CurrentUser() user: AuthUser): Promise<MyWishlistModel> {
    return this.wishlist.getMine(user.id);
  }

  @WriteThrottle()
  @Mutation(() => WishlistItemModel)
  addWishlistItem(
    @CurrentUser() user: AuthUser,
    @Args('input') input: WishlistItemInput,
  ): Promise<WishlistItemModel> {
    return this.wishlist.addItem(user.id, input);
  }

  @WriteThrottle()
  @Mutation(() => WishlistItemModel)
  updateWishlistItem(
    @CurrentUser() user: AuthUser,
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: WishlistItemInput,
  ): Promise<WishlistItemModel> {
    return this.wishlist.updateItem(user.id, id, input);
  }

  @WriteThrottle()
  @Mutation(() => ID, { description: 'Returns the removed item id' })
  removeWishlistItem(
    @CurrentUser() user: AuthUser,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<string> {
    return this.wishlist.removeItem(user.id, id);
  }

  @WriteThrottle()
  @Mutation(() => String, { description: 'Returns the saved (trimmed) text' })
  updateAboutMe(@CurrentUser() user: AuthUser, @Args('aboutMe') aboutMe: string): Promise<string> {
    return this.wishlist.updateAboutMe(user.id, aboutMe);
  }
}
