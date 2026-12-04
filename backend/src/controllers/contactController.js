import ContactMessage from "../models/ContactMessage.js";
import { sendContactNotification } from "../utils/mailer.js";

/**
 * POST /api/contact
 * Validates input, stores message in MongoDB, and sends Nodemailer notification.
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
    try {
      const mailResult = await sendContactNotification({ name, email, message });
      emailDispatched = Boolean(mailResult.sent);
      if (emailDispatched) {
        savedMessage.emailDispatched = true;
        await savedMessage.save();
      }
    } catch (mailError) {
      // Do not fail the API request if SMTP fails after persisting the message in MongoDB.
      console.error("Nodemailer delivery error:", mailError.message);
    }

    return res.status(201).json({
      success: true,
      message: "Thank you for reaching out! Your message has been received.",
      data: {
        id: savedMessage._id,
        emailDispatched,
      },
    });
  } catch (error) {
    return next(error);
  }
};
