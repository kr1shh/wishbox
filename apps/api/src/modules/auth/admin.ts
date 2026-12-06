import { env } from '../../config/env.js';

export const isAdminEmail = (email: string) => email.toLowerCase() === env.ADMIN_EMAIL;
