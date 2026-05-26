const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f4f6f9; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); padding: 32px; text-align: center; }
    .header h1 { color: #00d4ff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: 2px; }
    .header p { color: #8892b0; margin: 8px 0 0; font-size: 13px; }
    .body { padding: 40px 48px; }
    .body h2 { color: #1a1a2e; font-size: 22px; margin-bottom: 16px; }
    .body p { color: #4a5568; line-height: 1.7; font-size: 15px; }
    .btn { display: inline-block; margin: 24px 0; padding: 14px 36px; background: #00d4ff; color: #1a1a2e; font-weight: 700; text-decoration: none; border-radius: 8px; font-size: 15px; }
    .footer { background: #f8fafc; padding: 24px; text-align: center; color: #a0aec0; font-size: 12px; }
    .divider { border: none; border-top: 1px solid #e2e8f0; margin: 24px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>CoreControl</h1>
      <p>Business Process Automation Platform</p>
    </div>
    <div class="body">${content}</div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} CoreControl. All rights reserved.</p>
      <p>If you did not request this, please ignore this email.</p>
    </div>
  </div>
</body>
</html>`;

exports.sendVerificationEmail = async (email, name, token) => {
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;
  const html = baseTemplate(`
    <h2>Welcome to CoreControl, ${name}! 👋</h2>
    <p>You're one step away from streamlining your business operations. Please verify your email address to activate your account.</p>
    <a href="${verifyUrl}" class="btn">Verify Email Address</a>
    <hr class="divider">
    <p style="font-size:13px;color:#a0aec0;">This link expires in 24 hours. If the button doesn't work, copy this URL:<br><span style="color:#00d4ff;">${verifyUrl}</span></p>
  `);

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'CoreControl <noreply@corecontrol.com>',
      to: email,
      subject: 'Verify your CoreControl account',
      html,
    });
    logger.info(`Verification email sent to ${email}`);
  } catch (err) {
    logger.error('Failed to send verification email:', err);
  }
};

exports.sendPasswordResetEmail = async (email, name, token) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
  const html = baseTemplate(`
    <h2>Reset Your Password</h2>
    <p>Hi ${name}, we received a request to reset your CoreControl password.</p>
    <a href="${resetUrl}" class="btn">Reset Password</a>
    <hr class="divider">
    <p style="font-size:13px;color:#a0aec0;">This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.</p>
  `);

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'CoreControl <noreply@corecontrol.com>',
      to: email,
      subject: 'Reset your CoreControl password',
      html,
    });
    logger.info(`Password reset email sent to ${email}`);
  } catch (err) {
    logger.error('Failed to send password reset email:', err);
  }
};

exports.sendTaskNotificationEmail = async (email, name, task, type) => {
  const subjects = {
    assigned: `You've been assigned: ${task.title}`,
    deadline: `Deadline approaching: ${task.title}`,
    completed: `Task completed: ${task.title}`,
  };

  const messages = {
    assigned: `<h2>New Task Assigned</h2><p>Hi ${name}, you have been assigned the task <strong>${task.title}</strong>.</p>`,
    deadline: `<h2>⚠️ Deadline Approaching</h2><p>Hi ${name}, the task <strong>${task.title}</strong> is due soon. Please complete it on time.</p>`,
    completed: `<h2>✅ Task Completed</h2><p>The task <strong>${task.title}</strong> has been marked as completed.</p>`,
  };

  const html = baseTemplate(`
    ${messages[type] || messages.assigned}
    <p><strong>Priority:</strong> ${task.priority}</p>
    <p><strong>Due Date:</strong> ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No deadline'}</p>
    <a href="${process.env.CLIENT_URL}/tasks/${task._id}" class="btn">View Task</a>
  `);

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: subjects[type] || subjects.assigned,
      html,
    });
  } catch (err) {
    logger.error('Failed to send task notification email:', err);
  }
};
