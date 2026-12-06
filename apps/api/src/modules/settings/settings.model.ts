import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';

@InputType()
export class EventSettingsInput {
  @Field(() => Int)
  priceMinInr: number;

  @Field(() => Int)
  priceMaxInr: number;

  @Field(() => String, { nullable: true, description: 'Last editable day, YYYY-MM-DD (IST)' })
  lockDate: string | null;
}

@ObjectType('EventSettings')
export class EventSettingsModel {
  @Field(() => Int)
  priceMinInr: number;

  @Field(() => Int)
  priceMaxInr: number;

  @Field(() => String, { nullable: true, description: 'Last editable day, YYYY-MM-DD (IST)' })
  lockDate: string | null;

  @Field(() => Date, { nullable: true, description: 'When lists become read-only' })
  locksAt: Date | null;

  @Field()
  locked: boolean;
}
