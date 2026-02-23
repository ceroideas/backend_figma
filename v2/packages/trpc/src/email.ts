import nodemailer from "nodemailer";

/**
 *   $msg->from('noreply@ztris.com', 'Ztris');
 *   $msg->to($user->email)->subject('Recover your password');
 * });
 */

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "localhost",
  port: parseInt(process.env.SMTP_PORT || "1025"),
  secure: false,
  auth:
    process.env.SMTP_USER && process.env.SMTP_PASS
      ? {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        }
      : undefined,
});

const FROM = process.env.SMTP_FROM || "noreply@ztris.com";

/**
 */
export async function sendPasswordResetEmail(
  to: string,
  code: string
): Promise<void> {
  await transporter.sendMail({
    from: `"Ztris" <${FROM}>`,
    to,
    subject: "Recover your password",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #000f55;">Password Recovery</h2>
        <p>You have requested to recover your password. Use the following code:</p>
        <div style="background-color: #f6f3f9; padding: 20px; text-align: center; border-radius: 10px; margin: 20px 0;">
          <span style="font-size: 32px; font-weight: bold; color: #000f55; letter-spacing: 8px;">${code}</span>
        </div>
        <p>If you did not request this, please ignore this email.</p>
        <p style="color: #888; font-size: 12px;">This code will expire after use.</p>
      </div>
    `,
  });
}

/**
 */
export async function sendVerificationEmail(
  to: string,
  verificationCode: string
): Promise<void> {
  const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/auth/verify-email?code=${verificationCode}`;

  await transporter.sendMail({
    from: `"Ztris" <${FROM}>`,
    to,
    subject: "Verify your email",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #000f55;">Email Verification</h2>
        <p>Please verify your email address by clicking the button below:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verifyUrl}" style="background-color: #000f55; color: white; padding: 12px 24px; text-decoration: none; border-radius: 25px; font-weight: bold;">
            Verify Email
          </a>
        </div>
        <p style="color: #888; font-size: 12px;">If the button doesn't work, copy and paste this URL: ${verifyUrl}</p>
      </div>
    `,
  });
}
