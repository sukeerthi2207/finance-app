import nodemailer from "nodemailer";

let transporter;

const createTransport = async () => {
  if (transporter) {
    return transporter;
  }

  if (process.env.SMTP_HOST && process.env.SMTP_PORT) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          }
        : undefined
    });

    return transporter;
  }

  transporter = nodemailer.createTransport({
    jsonTransport: true
  });

  return transporter;
};

export const sendMail = async ({ to, subject, text, html }) => {
  if (!to) {
    return null;
  }

  const mailer = await createTransport();
  const info = await mailer.sendMail({
    from: process.env.EMAIL_FROM || "NEC Finance ERP <no-reply@necfinance.local>",
    to,
    subject,
    text,
    html
  });

  if (process.env.NODE_ENV !== "production" && info?.message) {
    console.log("Email payload", info.message.toString());
  }

  return info;
};
