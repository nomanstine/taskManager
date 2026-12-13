import nodemailer from "nodemailer";

type Mail = { to: string; subject: string; text: string };

/** The app's public address, for links inside mails. Never taken from a request, so it cannot be spoofed. */
export function appUrl() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (process.env.APP_URL || (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, "");
}

/** Sends through any SMTP service. Returns false, without throwing, when the mail did not go out. */
export async function sendMail(mail: Mail): Promise<boolean> {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM } = process.env;
  if (!SMTP_HOST) {
    console.warn("Mail not sent: SMTP_HOST is not set.");
    return false;
  }
  const port = Number(SMTP_PORT) || 587;
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 10_000,
  });
  try {
    await transport.sendMail({ from: MAIL_FROM || SMTP_USER, ...mail });
    return true;
  } catch (error) {
    console.error("Mail not sent:", (error as Error).message);
    return false;
  }
}
