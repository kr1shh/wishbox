import { Query, Resolver } from '@nestjs/graphql';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

@Resolver()
export class AppResolver {
  @AllowAnonymous()
  @Query(() => String, { description: 'Health check' })
  health(): string {
    return 'ok';
  }
}
