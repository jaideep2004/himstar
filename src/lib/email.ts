import nodemailer from "nodemailer";
import { env } from "./env";

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

type EmailResult = { queued: true; id?: string };

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (transporter) return transporter;
  if (!env.GMAIL_EMAIL || !env.GMAIL_APP_PASS) return null;
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: env.GMAIL_EMAIL, pass: env.GMAIL_APP_PASS },
  });
  return transporter;
}

export async function sendEmail(message: EmailMessage): Promise<EmailResult> {
  const t = getTransporter();

  if (!t) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[dev-email]", {
        from: env.EMAIL_FROM,
        to: message.to,
        subject: message.subject,
        text: message.text,
      });
    }
    return { queued: true };
  }

  const info = await t.sendMail({
    from: env.EMAIL_FROM,
    to: message.to,
    subject: message.subject,
    html: message.html,
    text: message.text,
  });

  return { queued: true, id: info.messageId };
}
