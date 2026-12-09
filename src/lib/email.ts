/**
 * Lightweight HTTPS transactional email sender using Resend API (port 443, zero extra npm deps).
 * Set RESEND_API_KEY (and optional EMAIL_FROM) in environment variables to activate live emails.
 */

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export async function sendTransactionalEmail({
  to,
  subject,
  html,
}: SendEmailParams): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !to) {
    return { sent: false, skipped: true };
  }

  const from =
    process.env.EMAIL_FROM ||
    "Identifine Partner Network <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, html }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("Email delivery failed:", res.status, errText);
      return { sent: false, error: errText };
    }
    return { sent: true };
  } catch (err: any) {
    console.error("Email send error:", err?.message || err);
    return { sent: false, error: err?.message || "Email send error" };
  }
}

function wrapEmail(title: string, bodyHtml: string): string {
  return `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#f8f9fa; padding:32px 16px; color:#111111;">
      <div style="max-width:560px; margin:0 auto; background:#ffffff; border-radius:20px; border:1px solid #e5e7eb; overflow:hidden;">
        <div style="background:#000000; padding:24px 28px; color:#ffffff;">
          <div style="font-size:11px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; color:#F59E0B;">
            Identifine Partner Network
          </div>
          <h1 style="margin:6px 0 0; font-size:20px; font-weight:700; color:#ffffff;">${title}</h1>
        </div>
        <div style="padding:28px; font-size:14px; line-height:1.65; color:#1f2937;">
          ${bodyHtml}
        </div>
        <div style="padding:16px 28px; background:#f9fafb; border-top:1px solid #e5e7eb; font-size:11px; color:#6b7280; text-align:center;">
          Identifine &bull; Xtreme Cardz &bull; Xtreme Cr8tivity (CR8) &bull; partners.identifine.com.ng
        </div>
      </div>
    </div>
  `;
}

export async function sendPartnerWelcomeEmail(params: {
  to: string;
  name: string;
  referralCode: string;
  pendingApproval: boolean;
}) {
  const { to, name, referralCode, pendingApproval } = params;
  const html = wrapEmail(
    pendingApproval
      ? "Partner Application Received"
      : "Welcome to the Identifine Partner Network",
    `
      <p>Hello <strong>${name}</strong>,</p>
      <p>${
        pendingApproval
          ? "Thank you for applying to the Identifine Partner Network. Our commercial team is reviewing your application and will notify you as soon as your account is approved."
          : "Your Partner Account is now active across <strong>Xtreme Cardz</strong>, <strong>Identifine</strong>, and <strong>Xtreme Cr8tivity (CR8)</strong>."
      }</p>
      <div style="margin:20px 0; padding:16px; border-radius:12px; background:#f7f7f5; border:1px solid #F59E0B;">
        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.12em; color:#6b7280; font-weight:700;">Your Personal Partner Code</div>
        <div style="font-size:22px; font-weight:900; color:#000000; margin-top:4px; font-family:monospace;">${referralCode.toUpperCase()}</div>
      </div>
      <p>Sign in anytime at <a href="https://partners.identifine.com.ng/portal?tab=login" style="color:#D97706; font-weight:700;">partners.identifine.com.ng</a> to save your verified bank details and share your partner link.</p>
    `
  );
  return sendTransactionalEmail({
    to,
    subject: pendingApproval
      ? "Your Identifine Partner Application Is Under Review"
      : "Welcome to the Identifine Partner Network",
    html,
  });
}

export async function sendCommissionCreditedEmail(params: {
  to: string;
  name: string;
  businessName: string;
  commissionAmount: number;
  currencySymbol: string;
  invoiceNumber?: string;
}) {
  const { to, name, businessName, commissionAmount, currencySymbol, invoiceNumber } = params;
  const html = wrapEmail(
    "Commission Credited to Your Wallet",
    `
      <p>Hello <strong>${name}</strong>,</p>
      <p>Great news! Payment has been confirmed for your referred client <strong>${businessName}</strong>${invoiceNumber ? ` (Invoice <strong>${invoiceNumber}</strong>)` : ""}.</p>
      <div style="margin:20px 0; padding:16px; border-radius:12px; background:#ecfdf5; border:1px solid #10b981;">
        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.12em; color:#065f46; font-weight:700;">Commission Credited</div>
        <div style="font-size:24px; font-weight:900; color:#047857; margin-top:4px;">+${currencySymbol}${commissionAmount.toLocaleString()}</div>
      </div>
      <p>Log into your <a href="https://partners.identifine.com.ng/dashboard" style="color:#D97706; font-weight:700;">Partner Dashboard</a> to view your updated balance and request a bank withdrawal once you reach the minimum threshold.</p>
    `
  );
  return sendTransactionalEmail({
    to,
    subject: `Commission Credited: +${currencySymbol}${commissionAmount.toLocaleString()} (${businessName})`,
    html,
  });
}

export async function sendPayoutCompletedEmail(params: {
  to: string;
  name: string;
  amount: number;
  currencySymbol: string;
  bankName: string;
  accountNumber: string;
  reference: string;
}) {
  const { to, name, amount, currencySymbol, bankName, accountNumber, reference } = params;
  const maskedAcct =
    accountNumber.length >= 4
      ? `${"*".repeat(Math.max(0, accountNumber.length - 4))}${accountNumber.slice(-4)}`
      : accountNumber;

  const html = wrapEmail(
    "Your Bank Payout Has Been Sent",
    `
      <p>Hello <strong>${name}</strong>,</p>
      <p>Your withdrawal request has been processed and transferred to your bank account.</p>
      <div style="margin:20px 0; padding:16px; border-radius:12px; background:#f7f7f5; border:1px solid #e5e7eb;">
        <p style="margin:4px 0;"><strong>Amount:</strong> ${currencySymbol}${amount.toLocaleString()}</p>
        <p style="margin:4px 0;"><strong>Bank:</strong> ${bankName}</p>
        <p style="margin:4px 0;"><strong>Account:</strong> ${maskedAcct}</p>
        <p style="margin:4px 0;"><strong>Reference:</strong> ${reference}</p>
      </div>
      <p>Thank you for creating value with the Identifine Partner Network.</p>
    `
  );
  return sendTransactionalEmail({
    to,
    subject: `Payout Sent: ${currencySymbol}${amount.toLocaleString()} (${reference})`,
    html,
  });
}

export async function sendPasswordResetOtpEmail(params: {
  to: string;
  name: string;
  otp: string;
}) {
  const { to, name, otp } = params;
  const html = wrapEmail(
    "Your Password Reset Code",
    `
      <p>Hello <strong>${name}</strong>,</p>
      <p>Use the 6-digit verification code below to reset your Identifine Partner Network password:</p>
      <div style="margin:22px 0; padding:20px; border-radius:14px; background:#f7f7f5; border:2px solid #F59E0B; text-align:center;">
        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.16em; color:#6b7280; font-weight:700;">6-Digit Verification Code</div>
        <div style="font-size:34px; font-weight:900; letter-spacing:0.25em; color:#000000; margin-top:8px; font-family:monospace;">${otp}</div>
        <div style="font-size:12px; color:#6b7280; margin-top:8px;">Expires in <strong>10 minutes</strong>. Do not share this code with anyone.</div>
      </div>
      <p style="font-size:13px; color:#6b7280;">If you did not request a password reset, you can safely ignore this email.</p>
    `
  );
  return sendTransactionalEmail({
    to,
    subject: `${otp} is your Identifine Partner Network reset code`,
    html,
  });
}

export async function sendSignupVerificationOtpEmail(params: {
  to: string;
  name: string;
  otp: string;
}) {
  const { to, name, otp } = params;
  const html = wrapEmail(
    "Verify Your Partner Email",
    `
      <p>Hello <strong>${name}</strong>,</p>
      <p>Welcome to the <strong>Identifine Partner Network</strong>! Enter the 6-digit verification code below to confirm your email address and activate your partner application:</p>
      <div style="margin:22px 0; padding:20px; border-radius:14px; background:#f7f7f5; border:2px solid #F59E0B; text-align:center;">
        <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.16em; color:#6b7280; font-weight:700;">Email Verification Code</div>
        <div style="font-size:34px; font-weight:900; letter-spacing:0.25em; color:#000000; margin-top:8px; font-family:monospace;">${otp}</div>
        <div style="font-size:12px; color:#6b7280; margin-top:8px;">Expires in <strong>10 minutes</strong>. Do not share this code with anyone.</div>
      </div>
      <p style="font-size:13px; color:#6b7280;">If you did not apply to join the Identifine Partner Network, you can safely ignore this email.</p>
    `
  );
  return sendTransactionalEmail({
    to,
    subject: `${otp} is your Identifine Partner Network verification code`,
    html,
  });
}
