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
const BATCH_SIZE = 100;

function printToConsole(message: MailMessage, reason: string) {
  logger.warn(
    `Email not sent (${reason}). Printing instead:\n` +
      `  To: ${message.to}\n  Subject: ${message.subject}\n\n${message.text}\n`,
  );
}

function handleFailure(messages: MailMessage[], reason: string): boolean {
  if (isProduction) {
    for (const m of messages) logger.error(`Failed to send "${m.subject}" to ${m.to}: ${reason}`);
    return false;
  }
  for (const m of messages) printToConsole(m, reason);
  return true;
}

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err));

/**
 * Returns true once the email is handled: delivered, or printed to the console
 * in development. False means it could not be delivered in production.
 */
export async function sendMail(message: MailMessage): Promise<boolean> {
  if (!resend) return handleFailure([message], 'RESEND_API_KEY is not set');

  try {
    const { error } = await resend.emails.send({ from: env.MAIL_FROM, ...message });
    return error ? handleFailure([message], `Resend: ${error.message}`) : true;
  } catch (err) {
    return handleFailure([message], `Resend: ${errorMessage(err)}`);
  }
}

export async function sendMailBatch(messages: MailMessage[]): Promise<boolean> {
  if (!resend) return handleFailure(messages, 'RESEND_API_KEY is not set');

  let ok = true;
  for (let i = 0; i < messages.length; i += BATCH_SIZE) {
    const chunk = messages.slice(i, i + BATCH_SIZE);
    try {
      const { error } = await resend.batch.send(chunk.map((m) => ({ from: env.MAIL_FROM, ...m })));
      if (error) ok = handleFailure(chunk, `Resend: ${error.message}`) && ok;
    } catch (err) {
      ok = handleFailure(chunk, `Resend: ${errorMessage(err)}`) && ok;
    }
  }
  return ok;
}
