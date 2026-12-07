import { graphql } from '@/graphql/generated';

export const PEOPLE_QUERY = graphql(`
  query People {
    people {
      ...PersonSummary
      itemCount
      isMe
    }
  }
`);
