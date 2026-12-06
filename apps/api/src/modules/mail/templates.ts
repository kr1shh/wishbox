import type { MailMessage } from './mail.js';

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

function layout(heading: string, body: string, action: { label: string; url: string }) {
  const url = escapeHtml(action.url);
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#FAF6EF;font-family:Inter,Arial,sans-serif;color:#1E2A23">
    <table role="presentation" width="100%" style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #E3D8C6;border-radius:18px">
      <tr><td style="padding:32px">
        <p style="margin:0 0 24px;font-family:Georgia,serif;font-size:20px;color:#1F4D3A">&#9733; WishBox</p>
        <h1 style="margin:0 0 12px;font-family:Georgia,serif;font-size:24px;font-weight:600">${heading}</h1>
        <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#5C675F">${body}</p>
        <a href="${url}" style="display:inline-block;padding:14px 24px;background:#1F4D3A;color:#FFFFFF;border-radius:12px;text-decoration:none;font-weight:600">${action.label}</a>
        <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#5C675F">If the button doesn't work, open this link:<br><a href="${url}" style="color:#A12A3C;word-break:break-all">${url}</a></p>
      </td></tr>
    </table>
  </body>
</html>`;
}

export function verifyEmailMessage(to: string, name: string, url: string): MailMessage {
  const safeName = escapeHtml(name);
  return {
    to,
    subject: 'Confirm your WishBox email',
    html: layout(
      `Welcome, ${safeName}`,
      'Confirm your email address to finish setting up your WishBox account. The link expires in 1 hour.',
      { label: 'Confirm email', url },
    ),
    text: `Hi ${name},\n\nConfirm your email address to finish setting up your WishBox account:\n${url}\n\nThe link expires in 1 hour.`,
  };
}

export function resetPasswordMessage(to: string, name: string, url: string): MailMessage {
  const safeName = escapeHtml(name);
  return {
    to,
    subject: 'Reset your WishBox password',
    html: layout(
      `Reset your password`,
      `Hi ${safeName}, use the button below to choose a new password. The link expires in 1 hour. If you didn't ask for this, you can ignore this email.`,
      { label: 'Choose a new password', url },
    ),
    text: `Hi ${name},\n\nChoose a new WishBox password here:\n${url}\n\nThe link expires in 1 hour. If you didn't ask for this, ignore this email.`,
  };
}

export function wishlistReminderMessage(to: string, name: string, url: string): MailMessage {
  const safeName = escapeHtml(name);
  return {
    to,
    subject: 'Add your Christmas Friend wishlist',
    html: layout(
      `Your wishlist is still empty`,
      `Hi ${safeName}, your Christmas Friend can't see any gift ideas from you yet. Add a few items so they know what you'd like.`,
      { label: 'Add my wishlist', url },
    ),
    text: `Hi ${name},\n\nYour Christmas Friend can't see any gift ideas from you yet. Add a few items here:\n${url}`,
  };
}
