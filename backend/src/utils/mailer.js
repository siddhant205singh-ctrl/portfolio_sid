import nodemailer from "nodemailer";

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * Sends a notification email when a visitor submits the contact form.
 * Gracefully skips SMTP delivery when EMAIL_USER / EMAIL_PASS are unset in local dev.
 */
export const sendContactNotification = async ({ name, email, message }) => {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPass = process.env.EMAIL_PASS?.trim();
  const recipient = process.env.ADMIN_EMAIL?.trim() || emailUser;

  if (!emailUser || !emailPass) {
    console.info("Nodemailer skipped: EMAIL_USER or EMAIL_PASS not configured.");
    return { sent: false, reason: "SMTP credentials not configured" };
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: emailUser,
      pass: emailPass,
    },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 7000,
  });

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

  await transporter.sendMail({
    from: `"Portfolio Contact" <${emailUser}>`,
    to: recipient,
    replyTo: email,
    subject: `New Portfolio Inquiry from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #0b1120; color: #e2e8f0; border-radius: 12px;">
        <h2 style="color: #22d3ee; margin-top: 0;">New Portfolio Message</h2>
        <p><strong>From:</strong> ${safeName} (${safeEmail})</p>
        <div style="padding: 16px; background: #1e293b; border-left: 4px solid #8b5cf6; border-radius: 6px; margin-top: 12px;">
          <p style="margin: 0; line-height: 1.6;">${safeMessage}</p>
        </div>
      </div>
    `,
  });

  return { sent: true };
};
