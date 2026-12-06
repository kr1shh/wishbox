import { Field, ID, Int, ObjectType } from '@nestjs/graphql';

@ObjectType('PendingPerson', { description: 'A verified user who has not added any items yet' })
export class PendingPersonModel {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field(() => String, { nullable: true })
  department: string | null;

  @Field(() => String, { nullable: true })
  image: string | null;

  @Field(() => Date, { nullable: true })
  lastRemindedAt: Date | null;

  @Field(() => Date, { nullable: true, description: 'Null when a reminder can be sent now' })
  canRemindAt: Date | null;
}

@ObjectType('ReminderBatchResult')
export class ReminderBatchResultModel {
  @Field(() => Int)
  sent: number;

  @Field(() => Int, { description: 'Reminded too recently, so not sent again' })
  skipped: number;
}
