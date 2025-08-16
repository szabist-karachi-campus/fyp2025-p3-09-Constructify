import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'Gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendEmail = async (to, subject, message, options = {}) => {
  const { from = process.env.EMAIL_USER, html, attachments, isImportant = false } = options;

  const mailOptions = {
    from,
    to,
    subject,
    text: message,
    html: html || `<p>${message}</p>`,
    attachments,
  };

  if (isImportant) {
    mailOptions.headers = {
      'X-Priority': '1',
      'X-MSMail-Priority': 'High',
      'Importance': 'high',
    };
  }

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to: ${to}`);
    return true;
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
};

export default sendEmail;