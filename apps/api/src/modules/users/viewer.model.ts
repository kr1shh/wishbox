import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType('Viewer', { description: 'The signed-in user' })
export class ViewerModel {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field()
  email: string;

  @Field(() => String, { nullable: true })
  image: string | null;

  @Field(() => String, { nullable: true })
  department: string | null;

  @Field()
  isAdmin: boolean;

  @Field({ description: 'True until a valid department is chosen (e.g. after Google sign-up)' })
  needsDepartment: boolean;

  @Field({ description: 'True if the account has a password (false for Google-only accounts)' })
  hasPassword: boolean;

  @Field()
  hasGoogle: boolean;
}
