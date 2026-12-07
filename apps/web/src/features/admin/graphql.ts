import { graphql } from '@/graphql/generated';

export const ADMIN_QUERY = graphql(`
  query AdminPanel {
    eventSettings {
      ...EventSettingsFields
    }
    peopleWithoutWishlist {
      id
      name
      department
      image
      lastRemindedAt
      canRemindAt
    }
    people {
      id
    }
  }
`);

export const UPDATE_EVENT_SETTINGS = graphql(`
  mutation UpdateEventSettings($input: EventSettingsInput!) {
    updateEventSettings(input: $input) {
      ...EventSettingsFields
    }
  }
`);

export const SEND_REMINDER = graphql(`
  mutation SendReminder($userId: ID!) {
    sendReminder(userId: $userId) {
      id
      lastRemindedAt
      canRemindAt
    }
  }
`);

export const SEND_REMINDER_TO_ALL = graphql(`
  mutation SendReminderToAll {
    sendReminderToAll {
      sent
      skipped
    }
  }
`);
