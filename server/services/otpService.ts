import crypto from 'node:crypto';
import { env } from '../config/env.js';

export type OtpChannel = 'email' | 'sms';

export interface OtpDeliveryResult {
  delivered: boolean;
  /** Present only in Demo Mode when no provider is configured — lets the demo flow complete. */
  devCode?: string;
  provider: string;
}

function hashCode(code: string): string {
  return crypto
    .createHash('sha256')
    .update(`${env.demoSessionSecret}:${code}`)
    .digest('hex');
}

export function generateOtpCode(): string {
  return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
}

export function hashOtpCode(code: string): string {
  return hashCode(code);
}

export function maskDestination(destination: string, channel: OtpChannel): string {
  if (channel === 'email') {
    const [user, domain] = destination.split('@');
    if (!user || !domain) return destination;
    const visible = user.slice(0, 2);
    return `${visible}${'*'.repeat(Math.max(1, user.length - 2))}@${domain}`;
  }
  const digits = destination.replace(/\D/g, '');
  if (digits.length < 4) return destination;
  return `+${'*'.repeat(Math.max(3, digits.length - 4))}${digits.slice(-4)}`;
}

export async function sendEmailMessage(
  to: string,
  subject: string,
  text: string,
  html: string
): Promise<{ ok: boolean; error?: string }> {
  if (!env.resendApiKey) return { ok: false, error: 'RESEND_API_KEY not configured' };
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.contactFromEmail || env.otpFromEmail,
        to: [to],
        subject,
        text,
        html,
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      return { ok: false, error: `Resend ${res.status}: ${body.slice(0, 200)}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Email send failed' };
  }
}

async function sendEmailOtp(to: string, code: string): Promise<{ ok: boolean; error?: string }> {
  return sendEmailMessage(
    to,
    'Your SkillDNA AI sign-in code',
    `Your SkillDNA AI verification code is ${code}. It expires in 10 minutes. If you did not request this, ignore this email.`,
    `<p>Your SkillDNA AI verification code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p><p>It expires in 10 minutes. If you did not request this, ignore this email.</p>`
  );
}

async function sendSmsOtp(to: string, code: string): Promise<{ ok: boolean; error?: string }> {
  if (!env.msg91AuthKey || !env.msg91TemplateId) {
    return { ok: false, error: 'MSG91 credentials not configured' };
  }
  try {
    const mobile = to.replace(/\D/g, '');
    const params = new URLSearchParams({
      template_id: env.msg91TemplateId,
      mobile,
      authkey: env.msg91AuthKey,
      otp: code,
      otp_expiry: '10',
    });
    const res = await fetch(`https://control.msg91.com/api/v5/otp?${params.toString()}`, {
      method: 'GET',
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      return { ok: false, error: `MSG91 ${res.status}: ${body.slice(0, 200)}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'SMS send failed' };
  }
}

/**
 * Deliver an OTP to the given destination. In Demo Mode, if no provider is
 * configured the code is returned as devCode so the flow remains testable.
 */
export async function deliverOtp(
  destination: string,
  channel: OtpChannel,
  code: string,
  isDemoMode: boolean
): Promise<OtpDeliveryResult> {
  const result =
    channel === 'email'
      ? await sendEmailOtp(destination, code)
      : await sendSmsOtp(destination, code);

  if (result.ok) {
    return { delivered: true, provider: channel === 'email' ? 'resend' : 'msg91' };
  }

  console.error(`[OTP] ${channel} delivery failed: ${result.error}`);
  if (isDemoMode) {
    return { delivered: false, devCode: code, provider: 'demo-dev-code' };
  }
  return { delivered: false, provider: 'none' };
}
