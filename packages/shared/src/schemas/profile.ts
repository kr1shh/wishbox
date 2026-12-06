import { z } from 'zod';
import { USER_NAME_MAX_LENGTH } from '../constants.js';
import { departmentSchema } from '../departments.js';

export const userNameSchema = z
  .string()
  .trim()
  .min(1, 'Enter your name')
  .max(USER_NAME_MAX_LENGTH, `Name must be ${USER_NAME_MAX_LENGTH} characters or fewer`);

/** Profile page: name and department (email and photo are not editable). */
export const profileSchema = z.object({
  name: userNameSchema,
  department: departmentSchema,
});

export type ProfileInput = z.input<typeof profileSchema>;
