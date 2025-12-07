const nodemailer = require('nodemailer');

const CONTACT_EMAIL = process.env.CONTACT_EMAIL || process.env.SMTP_USER || 'sportzone312@gmail.com';
const CONTACT_EMAIL_PASSWORD = process.env.CONTACT_EMAIL_PASSWORD || process.env.SMTP_PASS;
const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_SECURE = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : true;

let transporter = null;

const escapeHtml = (unsafe = '') =>
  unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

const getTransporter = () => {
  if (transporter) return transporter;
  if (!CONTACT_EMAIL || !CONTACT_EMAIL_PASSWORD) {
    console.warn('Contact email credentials are not configured. Set CONTACT_EMAIL and CONTACT_EMAIL_PASSWORD in .env');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE,
    auth: {
      user: CONTACT_EMAIL,
      pass: CONTACT_EMAIL_PASSWORD
    }
  });

  return transporter;
};

class ContactController {
  static async sendMessage(req, res) {
    try {
      const { name, email, message } = req.body;

      if (!name || !email || !message) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng điền đầy đủ thông tin (tên, email, nội dung)'
        });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Email không hợp lệ'
        });
      }

      const transporterInstance = getTransporter();
      if (!transporterInstance) {
        return res.status(500).json({
          success: false,
          message: 'Dịch vụ email chưa được cấu hình. Liên hệ quản trị viên.'
        });
      }

      const safeName = escapeHtml(name.trim());
      const safeEmail = escapeHtml(email.trim());
      const safeMessage = escapeHtml(message.trim());

      const mailOptions = {
        from: `"SportZone" <${CONTACT_EMAIL}>`,
        to: CONTACT_EMAIL,
        replyTo: email,
        subject: `Liên hệ mới từ ${safeName}`,
        text: `Tên: ${safeName}\nEmail: ${safeEmail}\n\nNội dung:\n${message}`,
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2 style="margin-bottom: 16px;">Liên hệ mới từ SportZone</h2>
            <p><strong>Người gửi:</strong> ${safeName}</p>
            <p><strong>Email:</strong> ${safeEmail}</p>
            <p><strong>Nội dung:</strong></p>
            <p style="white-space: pre-line; background: #f7f7f7; padding: 12px; border-radius: 8px;">${safeMessage}</p>
            <hr />
            <p style="font-size: 12px; color: #888;">Email này được gửi từ form liên hệ trên website SportZone.</p>
          </div>
        `
      };

      await transporterInstance.sendMail(mailOptions);

      console.log('Email liên hệ đã được gửi thành công từ', email);

      res.json({
        success: true,
        message: 'Gửi liên hệ thành công. Chúng tôi sẽ phản hồi sớm nhất!'
      });
    } catch (error) {
      console.error('Lỗi xử lý liên hệ:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi server. Vui lòng thử lại sau.'
      });
    }
  }
}

module.exports = ContactController;

