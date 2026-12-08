import { Logger } from '@nestjs/common';
import { createTransport } from 'nodemailer';
import { Resend } from 'resend';
import { env, isProduction } from '../../config/env.js';

export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

const logger = new Logger('Mail');
const BATCH_SIZE = 100;

/**
 * Which service sends mail: SMTP (e.g. a Gmail account with an app password) when
 * SMTP_USER and SMTP_PASS are set, else Resend when RESEND_API_KEY is set, else none
 * (development prints emails to the console).
 */
const smtp =
  env.SMTP_USER && env.SMTP_PASS
    ? { host: env.SMTP_HOST, port: env.SMTP_PORT, user: env.SMTP_USER, pass: env.SMTP_PASS }
    : null;
const resend = !smtp && env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

function smtpTransport(pool: boolean) {
  return createTransport({
    host: smtp!.host,
    port: smtp!.port,
    secure: smtp!.port === 465, // 465 is TLS from the start; 587 upgrades with STARTTLS
    auth: { user: smtp!.user, pass: smtp!.pass },
    pool,
  });
}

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
const NOT_CONFIGURED = 'no mail service is set up (SMTP_USER/SMTP_PASS or RESEND_API_KEY)';

/**
 * Returns true once the email is handled: delivered, or printed to the console
 * in development. False means it could not be delivered in production.
 */
export async function sendMail(message: MailMessage): Promise<boolean> {
  if (smtp) {
    try {
      await smtpTransport(false).sendMail({ from: env.MAIL_FROM, ...message });
      return true;
    } catch (err) {
      return handleFailure([message], `SMTP: ${errorMessage(err)}`);
    }
  }

  if (!resend) return handleFailure([message], NOT_CONFIGURED);

  try {
    const { error } = await resend.emails.send({ from: env.MAIL_FROM, ...message });
    return error ? handleFailure([message], `Resend: ${error.message}`) : true;
  } catch (err) {
    return handleFailure([message], `Resend: ${errorMessage(err)}`);
  }
}

/** False if any message could not be delivered in production. */
export async function sendMailBatch(messages: MailMessage[]): Promise<boolean> {
  if (smtp) {
    // One pooled connection for the whole batch, sent one at a time (Gmail
    // dislikes parallel connections), closed afterwards so nothing stays open
    // in a serverless instance.
    const transport = smtpTransport(true);
    let ok = true;
    try {
      for (const m of messages) {
        try {
          await transport.sendMail({ from: env.MAIL_FROM, ...m });
        } catch (err) {
          ok = handleFailure([m], `SMTP: ${errorMessage(err)}`) && ok;
        }
      }
    } finally {
      transport.close();
    }
    return ok;
  }

  if (!resend) return handleFailure(messages, NOT_CONFIGURED);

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
