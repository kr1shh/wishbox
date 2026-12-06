import { Args, ID, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/auth.js';
import { PersonModel, PersonWishlistModel } from './person.model.js';
import { PeopleService } from './people.service.js';

@Resolver()
export class PeopleResolver {
  constructor(private readonly peopleService: PeopleService) {}

  @Query(() => [PersonModel], {
    description: 'Verified colleagues, sorted by name. Search matches name or department only.',
  })
  people(
    @CurrentUser() user: AuthUser,
    @Args('search', { type: () => String, nullable: true }) search?: string | null,
  ): Promise<PersonModel[]> {
    return this.peopleService.list(user.id, search);
  }

  @Query(() => PersonWishlistModel)
  person(
    @CurrentUser() user: AuthUser,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<PersonWishlistModel> {
    return this.peopleService.getWishlist(user.id, id);
  }
}
