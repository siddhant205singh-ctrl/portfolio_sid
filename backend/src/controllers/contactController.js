import ContactMessage from "../models/ContactMessage.js";
import { sendContactNotification } from "../utils/mailer.js";

/**
 * POST /api/contact
 * Validates input, stores message in MongoDB, and sends email notification.
 */
export const submitContactMessage = async (req, res, next) => {
  try {
    const { name, email, message } = req.body;

    const savedMessage = await ContactMessage.create({
      name,
      email,
      message,
      ipAddress: req.ip || "",
    });

    let emailDispatched = false;
    let emailReason = "";

    try {
      const mailResult = await sendContactNotification({ name, email, message });
      emailDispatched = Boolean(mailResult?.sent);
      if (emailDispatched) {
        savedMessage.emailDispatched = true;
        await savedMessage.save();
      } else if (mailResult?.reason) {
        emailReason = mailResult.reason;
      }
    } catch (mailError) {
      emailReason = mailError.code || mailError.message;
      // Keep the saved DB record even if cloud SMTP fails/blocks outbound ports
      console.error("Email notification failed:", mailError.code || "", mailError.message);
    }

    return res.status(201).json({
      success: true,
      message: emailDispatched
        ? "Thank you for reaching out! Your message has been received and emailed."
        : "Your message was saved in the database, but email delivery failed on the server.",
      data: {
        id: savedMessage._id,
        emailDispatched,
        ...(emailReason && { emailReason }),
      },
    });
  } catch (error) {
    return next(error);
  }
};
