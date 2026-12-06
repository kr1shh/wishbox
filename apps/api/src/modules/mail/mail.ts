import { Logger } from '@nestjs/common';
import { Resend } from 'resend';
import { env, isProduction } from '../../config/env.js';

export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

const logger = new Logger('Mail');
const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

function printToConsole(message: MailMessage, reason: string) {
  logger.warn(
    `Email not sent (${reason}). Printing instead:\n` +
      `  To: ${message.to}\n  Subject: ${message.subject}\n\n${message.text}\n`,
  );
}

export async function sendMail(message: MailMessage): Promise<boolean> {
  if (!resend) {
    printToConsole(message, 'RESEND_API_KEY is not set');
    return false;
  }

  let failure: string;
  try {
    const { error } = await resend.emails.send({ from: env.MAIL_FROM, ...message });
    if (!error) return true;
    failure = error.message;
  } catch (err) {
    failure = err instanceof Error ? err.message : String(err);
  }

  if (isProduction) {
    logger.error(`Failed to send "${message.subject}" to ${message.to}: ${failure}`);
  } else {
    printToConsole(message, `Resend: ${failure}`);
  }
  return false;
}
