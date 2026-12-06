import { z } from 'zod';

export const DEPARTMENTS = [
  'Digital Marketing',
  'Business Solution',
  'Technology',
  'Marketing',
  'Management',
  'HR',
  'Finance',
] as const;

export type Department = (typeof DEPARTMENTS)[number];

export const departmentSchema = z.enum(DEPARTMENTS, { error: 'Choose a department' });
