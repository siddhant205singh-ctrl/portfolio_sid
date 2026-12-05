import nodemailer from "nodemailer";

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function buildEmailHtml({ name, email, message }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #0b1120; color: #e2e8f0; border-radius: 12px;">
      <h2 style="color: #fbbf24; margin-top: 0;">New Portfolio Owl Post</h2>
      <p><strong>From:</strong> ${safeName} (${safeEmail})</p>
      <div style="padding: 16px; background: #1e293b; border-left: 4px solid #d97706; border-radius: 6px; margin-top: 12px;">
        <p style="margin: 0; line-height: 1.6;">${safeMessage}</p>
      </div>
    </div>
  `;
}

/**
 * Sends a notification email via HTTPS (Resend API if configured, which bypasses cloud SMTP blocks)
 * or via Nodemailer Gmail SMTP forced to IPv4 with port 465 -> 587 fallback.
 */
export const sendContactNotification = async ({ name, email, message }) => {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPass = process.env.EMAIL_PASS?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const recipient = process.env.ADMIN_EMAIL?.trim() || emailUser;

  const html = buildEmailHtml({ name, email, message });
  const text = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
  const subject = `New Portfolio Inquiry from ${name}`;

  // 1. Prefer HTTPS delivery (Resend) when RESEND_API_KEY is set (recommended for Render free tier)
  if (resendKey && recipient) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM?.trim() || "Portfolio Owl <onboarding@resend.dev>",
        to: [recipient],
        reply_to: email,
        subject,
        html,
        text,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Resend HTTP ${res.status}: ${errBody}`);
    }
    return { sent: true, provider: "resend" };
  }

  // 2. Fall back to Nodemailer Gmail SMTP
  if (!emailUser || !emailPass) {
    console.info("Nodemailer skipped: EMAIL_USER or EMAIL_PASS not configured.");
    return { sent: false, reason: "SMTP credentials not configured on server" };
  }

  const mailOptions = {
    from: `"Portfolio Contact" <${emailUser}>`,
    to: recipient,
    replyTo: email,
    subject,
    text,
    html,
  };

  // Force IPv4 (family: 4) so cloud containers without IPv6 routes don't hit ENETUNREACH
  const smtpAttempts = [
    { host: "smtp.gmail.com", port: 465, secure: true },
    { host: "smtp.gmail.com", port: 587, secure: false },
  ];

  let lastError;
  for (const cfg of smtpAttempts) {
    try {
      const transporter = nodemailer.createTransport({
        ...cfg,
        family: 4,
        auth: {
          user: emailUser,
          pass: emailPass,
        },
        connectionTimeout: 9000,
        greetingTimeout: 9000,
        socketTimeout: 12000,
      });

      await transporter.sendMail(mailOptions);
      return { sent: true, provider: `smtp:${cfg.port}` };
    } catch (err) {
      lastError = err;
      console.warn(`SMTP port ${cfg.port} failed (${err.code || err.message})`);
    }
  }

  throw lastError || new Error("SMTP delivery failed");
};
