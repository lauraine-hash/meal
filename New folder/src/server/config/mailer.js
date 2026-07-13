const nodemailer = require("nodemailer");

let transporter = null;

if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
} else {
  console.warn(
    "[mailer] SMTP_HOST/SMTP_USER/SMTP_PASS not set in .env - emails will be skipped, not sent."
  );
}

/**
 * Sends an email. Never throws - logs and returns false on failure so a
 * failed/unconfigured email never breaks the request that triggered it
 * (e.g. placing an order should still succeed even if the email fails).
 */
const sendMail = async ({ to, subject, html }) => {
  if (!transporter) {
    console.warn(`[mailer] Skipped email to ${to} ("${subject}") - SMTP not configured`);
    return false;
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error("[mailer] Failed to send email:", error.message);
    return false;
  }
};

module.exports = { sendMail };
