import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { env } from '../config/env.js';
import { getSupabaseAdmin } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { demoStore, findAccountByEmailOrPhone } from '../services/demoStore.js';
import { addNotificationForUser, getProfileById } from '../services/dataService.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendOtpSchema,
  resetPasswordSchema,
  verifyOtpSchema,
} from '../validators/schemas.js';
import { deliverOtp, generateOtpCode, hashOtpCode, maskDestination } from '../services/otpService.js';
import type { OtpChannel } from '../services/otpService.js';

export const authRouter = Router();

authRouter.get('/mode', (_req, res) => {
  res.json({
    success: true,
    data: {
      isDemoMode: env.isDemoMode,
      aiConfigured: Boolean(env.geminiApiKey),
      aiProvider: env.geminiApiKey ? env.aiProvider : 'demo-deterministic',
    },
  });
});

authRouter.post('/register', authRateLimiter, async (req, res, next) => {
  try {
    const parsed = registerSchema.parse(req.body);
    const now = new Date().toISOString();

    if (env.isDemoMode) {
      if (demoStore.accounts.has(parsed.email)) {
        throw new AppError(409, 'An account with this email already exists.', 'DUPLICATE_EMAIL');
      }

      const id = crypto.randomUUID();
      const passwordHash = await bcrypt.hash(parsed.password, 10);
      const account = {
        id,
        email: parsed.email,
        passwordHash,
        role: 'user' as const,
        ...(parsed.phone ? { phone: parsed.phone } : {}),
      };
      demoStore.accounts.set(parsed.email, account);
      demoStore.profiles.set(id, {
        id,
        email: parsed.email,
        fullName: parsed.fullName,
        role: 'user',
        yearsOfExperience: parsed.yearsOfExperience,
        broadCategory: '',
        careerInterests: parsed.careerInterests,
        qualifications: [],
        preferredCareerId: null,
        notificationPreferences: {
          emailUpdates: true,
          roadmapReminders: true,
          mentorAlerts: true,
        },
        privacySettings: {
          profileDiscoverable: false,
          shareAnalytics: false,
        },
        isDemo: true,
        deletionRequestedAt: null,
        createdAt: now,
        updatedAt: now,
      });

      addNotificationForUser(
        id,
        'Welcome to SkillDNA AI',
        'Complete your Experience Input to generate your interactive SkillDNA profile.',
        'info'
      );

      if (env.otpEnabled) {
        const otp = await issueOtpChallenge({
          accountId: id,
          email: parsed.email,
          role: 'user',
          phone: parsed.phone,
          rememberMe: true,
          purpose: 'register',
        });
        res.status(201).json({ success: true, data: otp });
        return;
      }

      const token = demoStore.createSessionToken(account, false);
      res.status(201).json({
        success: true,
        data: {
          token,
          user: demoStore.profiles.get(id),
          isDemoMode: true,
          requiresEmailVerification: false,
        },
      });
      return;
    }

    const sb = getSupabaseAdmin();
    if (!sb) throw new AppError(500, 'Supabase is not configured.', 'AUTH_CONFIG_ERROR');

    const { data, error } = await sb.auth.signUp({
      email: parsed.email,
      password: parsed.password,
      options: {
        data: { full_name: parsed.fullName },
      },
    });

    if (error) {
      if (error.message.toLowerCase().includes('already')) {
        throw new AppError(409, 'An account with this email already exists.', 'DUPLICATE_EMAIL');
      }
      throw new AppError(400, error.message, 'REGISTER_FAILED');
    }

    if (data.user) {
      await sb.from('profiles').upsert({
        id: data.user.id,
        email: parsed.email,
        full_name: parsed.fullName,
        role: 'user',
        years_of_experience: parsed.yearsOfExperience,
        career_interests: parsed.careerInterests,
      });
    }

    res.status(201).json({
      success: true,
      data: {
        token: data.session?.access_token || null,
        user: data.user ? await getProfileById(data.user.id) : null,
        isDemoMode: false,
        requiresEmailVerification: !data.session,
      },
    });
  } catch (err) {
    next(err);
  }
});

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

async function issueOtpChallenge(input: {
  accountId: string;
  email: string;
  role: 'user' | 'admin';
  phone?: string;
  rememberMe: boolean;
  purpose?: 'login' | 'register' | 'password_reset';
  supabaseAccessToken?: string;
}) {
  const channel: OtpChannel = input.phone ? 'sms' : 'email';
  const destination = input.phone || input.email;
  const code = generateOtpCode();
  const otpId = crypto.randomUUID();

  demoStore.otpChallenges.set(otpId, {
    id: otpId,
    accountId: input.accountId,
    email: input.email,
    role: input.role,
    destination,
    channel,
    purpose: input.purpose || 'login',
    codeHash: hashOtpCode(code),
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
    maxAttempts: OTP_MAX_ATTEMPTS,
    rememberMe: input.rememberMe,
    supabaseAccessToken: input.supabaseAccessToken,
  });

  const delivery = await deliverOtp(destination, channel, code, env.isDemoMode);
  if (!delivery.delivered && !delivery.devCode) {
    demoStore.otpChallenges.delete(otpId);
    throw new AppError(
      503,
      channel === 'sms'
        ? 'SMS verification is not configured on this server.'
        : 'Email verification could not be sent right now. Please try again later.',
      'OTP_DELIVERY_FAILED'
    );
  }

  return {
    requiresOtp: true as const,
    otpId,
    channel,
    destination: maskDestination(destination, channel),
    expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
    ...(delivery.devCode ? { devOtp: delivery.devCode } : {}),
    deliveryProvider: delivery.provider,
  };
}

authRouter.post('/login', authRateLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const identifier = parsed.identifier;

    if (env.isDemoMode) {
      const account = findAccountByEmailOrPhone(identifier);
      if (!account) {
        throw new AppError(401, 'Invalid email/phone or password.', 'INVALID_CREDENTIALS');
      }
      const matches = await bcrypt.compare(parsed.password, account.passwordHash);
      if (!matches) {
        throw new AppError(401, 'Invalid email/phone or password.', 'INVALID_CREDENTIALS');
      }
      const profile = demoStore.profiles.get(account.id);
      if (!profile) {
        throw new AppError(404, 'Profile not found.', 'NOT_FOUND');
      }

      if (env.otpEnabled) {
        const otp = await issueOtpChallenge({
          accountId: account.id,
          email: account.email,
          role: account.role,
          phone: account.phone,
          rememberMe: parsed.rememberMe,
        });
        res.json({ success: true, data: otp });
        return;
      }

      const token = demoStore.createSessionToken(account, parsed.rememberMe);
      res.json({
        success: true,
        data: {
          token,
          user: profile,
          isDemoMode: true,
        },
      });
      return;
    }

    if (!identifier.includes('@')) {
      throw new AppError(400, 'Please sign in with your account email address.', 'EMAIL_REQUIRED');
    }

    const sb = getSupabaseAdmin();
    if (!sb) throw new AppError(500, 'Authentication service unavailable.', 'AUTH_CONFIG_ERROR');
    const { data, error } = await sb.auth.signInWithPassword({
      email: identifier,
      password: parsed.password,
    });
    if (error || !data.session || !data.user) {
      throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
    }

    const profile = await getProfileById(data.user.id);

    if (env.otpEnabled) {
      const otp = await issueOtpChallenge({
        accountId: data.user.id,
        email: data.user.email || identifier,
        role: profile?.role === 'admin' ? 'admin' : 'user',
        rememberMe: parsed.rememberMe,
        supabaseAccessToken: data.session.access_token,
      });
      res.json({ success: true, data: otp });
      return;
    }

    res.json({
      success: true,
      data: {
        token: data.session.access_token,
        user: profile,
        isDemoMode: false,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/verify-otp', authRateLimiter, async (req, res, next) => {
  try {
    const parsed = verifyOtpSchema.parse(req.body);
    const challenge = demoStore.otpChallenges.get(parsed.otpId);
    if (!challenge) {
      throw new AppError(400, 'Verification session expired. Please sign in again.', 'OTP_EXPIRED');
    }
    if (challenge.purpose === 'password_reset') {
      throw new AppError(400, 'This code is for password reset. Use the reset form to continue.', 'OTP_WRONG_PURPOSE');
    }
    if (Date.now() > challenge.expiresAt) {
      demoStore.otpChallenges.delete(parsed.otpId);
      throw new AppError(400, 'The code has expired. Please request a new one.', 'OTP_EXPIRED');
    }
    if (challenge.attempts >= challenge.maxAttempts) {
      demoStore.otpChallenges.delete(parsed.otpId);
      throw new AppError(429, 'Too many incorrect attempts. Please sign in again.', 'OTP_LOCKED');
    }

    challenge.attempts += 1;
    if (hashOtpCode(parsed.code) !== challenge.codeHash) {
      throw new AppError(400, 'Incorrect verification code.', 'OTP_INVALID');
    }

    demoStore.otpChallenges.delete(parsed.otpId);
    const rememberMe = parsed.rememberMe || challenge.rememberMe;

    if (env.isDemoMode) {
      const account = demoStore.accounts.get(challenge.email);
      if (!account) throw new AppError(404, 'Account not found.', 'NOT_FOUND');
      const token = demoStore.createSessionToken(account, rememberMe);
      res.json({
        success: true,
        data: {
          token,
          user: demoStore.profiles.get(account.id),
          isDemoMode: true,
        },
      });
      return;
    }

    if (!challenge.supabaseAccessToken) {
      throw new AppError(400, 'Verification session is incomplete. Please sign in again.', 'OTP_EXPIRED');
    }
    const profile = await getProfileById(challenge.accountId);
    res.json({
      success: true,
      data: {
        token: challenge.supabaseAccessToken,
        user: profile,
        isDemoMode: false,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/resend-otp', authRateLimiter, async (req, res, next) => {
  try {
    const parsed = resendOtpSchema.parse(req.body);
    const challenge = demoStore.otpChallenges.get(parsed.otpId);
    if (!challenge) {
      throw new AppError(400, 'Verification session expired. Please sign in again.', 'OTP_EXPIRED');
    }
    if (Date.now() > challenge.expiresAt || challenge.attempts >= challenge.maxAttempts) {
      demoStore.otpChallenges.delete(parsed.otpId);
      throw new AppError(400, 'Please sign in again to receive a new code.', 'OTP_EXPIRED');
    }

    const code = generateOtpCode();
    challenge.codeHash = hashOtpCode(code);
    challenge.expiresAt = Date.now() + OTP_TTL_MS;
    challenge.attempts = 0;

    const delivery = await deliverOtp(challenge.destination, challenge.channel, code, env.isDemoMode);
    if (!delivery.delivered && !delivery.devCode) {
      throw new AppError(503, 'Could not resend the verification code right now.', 'OTP_DELIVERY_FAILED');
    }

    res.json({
      success: true,
      data: {
        requiresOtp: true as const,
        otpId: challenge.id,
        channel: challenge.channel,
        destination: maskDestination(challenge.destination, challenge.channel),
        expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
        ...(delivery.devCode ? { devOtp: delivery.devCode } : {}),
        deliveryProvider: delivery.provider,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/forgot-password', authRateLimiter, async (req, res, next) => {
  try {
    const parsed = forgotPasswordSchema.parse(req.body);

    if (env.isDemoMode && env.otpEnabled) {
      const account = findAccountByEmailOrPhone(parsed.identifier);
      // Generic response whether or not the account exists (no user enumeration),
      // but only send an OTP when the account is real.
      if (account) {
        const otp = await issueOtpChallenge({
          accountId: account.id,
          email: account.email,
          role: account.role,
          phone: account.phone,
          rememberMe: false,
          purpose: 'password_reset',
        });
        res.json({ success: true, data: otp });
        return;
      }
      res.json({
        success: true,
        data: { message: 'If an account matches that email or phone, a verification code has been sent.' },
      });
      return;
    }

    if (!env.isDemoMode && parsed.identifier.includes('@')) {
      const sb = getSupabaseAdmin();
      if (sb) {
        await sb.auth.resetPasswordForEmail(parsed.identifier);
      }
    }
    // Always return generic message to avoid user enumeration
    res.json({
      success: true,
      data: {
        message: env.isDemoMode
          ? 'Demo Mode: Password reset instructions simulated. No external email was sent.'
          : 'If an account matches that email, password recovery instructions have been sent.',
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/reset-password', authRateLimiter, async (req, res, next) => {
  try {
    const parsed = resetPasswordSchema.parse(req.body);
    const challenge = demoStore.otpChallenges.get(parsed.otpId);
    if (!challenge || challenge.purpose !== 'password_reset') {
      throw new AppError(400, 'Reset session expired. Please request a new code.', 'OTP_EXPIRED');
    }
    if (Date.now() > challenge.expiresAt) {
      demoStore.otpChallenges.delete(parsed.otpId);
      throw new AppError(400, 'The code has expired. Please request a new one.', 'OTP_EXPIRED');
    }
    if (challenge.attempts >= challenge.maxAttempts) {
      demoStore.otpChallenges.delete(parsed.otpId);
      throw new AppError(429, 'Too many incorrect attempts. Please request a new code.', 'OTP_LOCKED');
    }

    challenge.attempts += 1;
    if (hashOtpCode(parsed.code) !== challenge.codeHash) {
      throw new AppError(400, 'Incorrect verification code.', 'OTP_INVALID');
    }

    if (!env.isDemoMode) {
      throw new AppError(400, 'Password reset via OTP is only available in Demo Mode.', 'NOT_SUPPORTED');
    }

    const account = demoStore.accounts.get(challenge.email);
    if (!account) throw new AppError(404, 'Account not found.', 'NOT_FOUND');

    account.passwordHash = await bcrypt.hash(parsed.newPassword, 10);
    demoStore.accounts.set(account.email, account);
    demoStore.revokeSessionsForUser(account.id);
    demoStore.otpChallenges.delete(parsed.otpId);

    const token = demoStore.createSessionToken(account, false);
    res.json({
      success: true,
      data: {
        message: 'Password updated successfully. You are now signed in.',
        token,
        user: demoStore.profiles.get(account.id),
        isDemoMode: true,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/change-password', requireAuth, async (req, res, next) => {
  try {
    const parsed = changePasswordSchema.parse(req.body);
    if (env.isDemoMode) {
      const account = demoStore.accounts.get(req.user!.email);
      if (!account) throw new AppError(404, 'Account not found.', 'NOT_FOUND');
      const ok = await bcrypt.compare(parsed.currentPassword, account.passwordHash);
      if (!ok) throw new AppError(400, 'Current password is incorrect.', 'INVALID_PASSWORD');
      account.passwordHash = await bcrypt.hash(parsed.newPassword, 10);
      demoStore.accounts.set(account.email, account);
      demoStore.revokeSessionsForUser(account.id);
      const token = demoStore.createSessionToken(account, false);
      res.json({ success: true, data: { message: 'Password updated successfully.', token } });
      return;
    }

    const sb = getSupabaseAdmin();
    if (!sb) throw new AppError(500, 'Auth service unavailable.', 'AUTH_CONFIG_ERROR');
    const { error } = await sb.auth.admin.updateUserById(req.user!.id, {
      password: parsed.newPassword,
    });
    if (error) throw new AppError(400, error.message, 'PASSWORD_UPDATE_FAILED');
    res.json({ success: true, data: { message: 'Password updated successfully.' } });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', requireAuth, (req, res) => {
  if (env.isDemoMode && req.user?.accessToken) {
    demoStore.revokeSessionToken(req.user.accessToken);
  }
  res.json({ success: true, data: { message: 'Logged out successfully.' } });
});

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const profile = await getProfileById(req.user!.id, req.user!.accessToken);
    if (!profile) throw new AppError(404, 'Profile not found', 'NOT_FOUND');
    res.json({
      success: true,
      data: {
        user: profile,
        isDemoMode: env.isDemoMode,
      },
    });
  } catch (err) {
    next(err);
  }
});
