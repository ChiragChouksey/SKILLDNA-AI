import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Info, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthShell } from '@/components/auth/AuthShell';
import { useAuth, type OtpChallengeData } from '@/contexts/AuthContext';
import { ApiError } from '@/services/api';

interface LoginFormValues {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

export function LoginPage() {
  const { login, verifyOtp, resendOtp, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [otpChallenge, setOtpChallenge] = useState<OtpChallengeData | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [rememberMeForOtp, setRememberMeForOtp] = useState(false);
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpError, setOtpError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    defaultValues: {
      identifier: '',
      password: '',
      rememberMe: true,
    },
  });

  const redirectTo = (location.state as { from?: string } | null)?.from || '/dashboard';

  const onSubmit = async (values: LoginFormValues) => {
    setServerError('');
    try {
      const result = await login(values.identifier, values.password, values.rememberMe);
      if (result.status === 'otp_required') {
        setRememberMeForOtp(values.rememberMe);
        setOtpChallenge(result.otp);
        setOtpCode('');
        setOtpError('');
        return;
      }
      toast.success('Welcome back!');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to sign in.';
      setServerError(msg);
      toast.error(msg);
    }
  };

  const onVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpChallenge) return;
    setOtpError('');
    setOtpBusy(true);
    try {
      await verifyOtp(otpChallenge.otpId, otpCode.trim(), rememberMeForOtp);
      toast.success('Verified! Welcome back.');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Verification failed.';
      setOtpError(msg);
      toast.error(msg);
    } finally {
      setOtpBusy(false);
    }
  };

  const onResend = async () => {
    if (!otpChallenge) return;
    setOtpBusy(true);
    setOtpError('');
    try {
      const fresh = await resendOtp(otpChallenge.otpId);
      setOtpChallenge(fresh);
      setOtpCode('');
      toast.success('A new code was sent.');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not resend the code.';
      setOtpError(msg);
      toast.error(msg);
    } finally {
      setOtpBusy(false);
    }
  };

  const backToLogin = () => {
    setOtpChallenge(null);
    setOtpCode('');
    setOtpError('');
    setServerError('');
  };

  const fillDemoUser = (role: 'user' | 'admin') => {
    if (role === 'user') {
      setValue('identifier', 'alex.morgan@demo.skilldna.local');
      setValue('password', 'VeteranDemo!2026');
    } else {
      setValue('identifier', 'admin@demo.skilldna.local');
      setValue('password', 'AdminDemo!2026');
    }
  };

  return (
    <AuthShell>
      <div className="glass-card p-6 sm:p-8">
        {otpChallenge ? (
          <>
            <div className="mb-6">
              <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Check your {otpChallenge.channel === 'sms' ? 'phone' : 'email'}
              </h1>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                We sent a 6-digit verification code to{' '}
                <strong className="text-[var(--text-primary)]">{otpChallenge.destination}</strong>.
                It expires in {Math.round(otpChallenge.expiresInSeconds / 60)} minutes.
              </p>
            </div>

            {isDemoMode && otpChallenge.devOtp && (
              <div className="mb-4 rounded-xl bg-[var(--warning-soft)] border border-[var(--warning-border,var(--border-color))] px-4 py-3 text-xs text-[var(--text-secondary)]">
                <strong>Demo mode:</strong> no email/SMS provider is configured, so your code is{' '}
                <code className="font-mono font-bold text-[var(--text-primary)]">{otpChallenge.devOtp}</code>.
                Add <code>RESEND_API_KEY</code> (email) or <code>MSG91_*</code> (SMS) to .env for real delivery.
              </div>
            )}

            {otpError && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-border)] px-4 py-3 text-xs text-[var(--danger)]"
              >
                {otpError}
              </div>
            )}

            <form onSubmit={onVerifyOtp} className="space-y-4" noValidate>
              <div>
                <label htmlFor="otp-code" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  6-Digit Verification Code
                </label>
                <input
                  id="otp-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  className="input-field text-center text-lg font-mono tracking-[0.4em]"
                  placeholder="••••••"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  autoFocus
                />
              </div>

              <button type="submit" disabled={otpBusy || otpCode.length !== 6} className="btn-primary w-full py-3">
                {otpBusy ? 'Verifying...' : 'Verify & Sign In'}
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={onResend}
                  disabled={otpBusy}
                  className="text-[var(--accent-secondary)] hover:underline disabled:opacity-50"
                >
                  Resend code
                </button>
                <button
                  type="button"
                  onClick={backToLogin}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  ← Back to sign in
                </button>
              </div>
            </form>
          </>
        ) : (
          <>
            <div className="mb-6">
              <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">Sign in</h1>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                Access your skills profile and career transition roadmap.
              </p>
            </div>

            {isDemoMode && (
              <div className="mb-6 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] p-4 text-xs space-y-2.5">
                <div className="flex items-center gap-2 font-semibold text-[var(--accent-secondary)]">
                  <Info className="w-4 h-4 text-[var(--accent-secondary)]" />
                  <span>Demo Mode Active (Fictional Accounts)</span>
                </div>
                <p className="text-[var(--text-muted)]">
                  Demo authentication uses predefined fictional accounts. After your password is
                  verified, a one-time code is sent for second-factor verification.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => fillDemoUser('user')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--text-primary)] hover:bg-[var(--accent-soft-strong)] transition"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[var(--accent-secondary)]" /> Fill Veteran Demo (Alex Morgan)
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemoUser('admin')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--text-primary)] hover:bg-[var(--accent-soft-strong)] transition"
                  >
                    Fill Admin Demo
                  </button>
                </div>
              </div>
            )}

            {serverError && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-border)] px-4 py-3 text-xs text-[var(--danger)]"
              >
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div>
                <label htmlFor="identifier" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Email or Phone Number
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="identifier"
                    type="text"
                    autoComplete="username"
                    className="input-field pl-10"
                    placeholder="you@example.com or +91 98765 43210"
                    {...register('identifier', {
                      required: 'Email or phone number is required',
                      minLength: { value: 3, message: 'Enter a valid email or phone number' },
                    })}
                  />
                </div>
                {errors.identifier && (
                  <p className="mt-1 text-xs text-[var(--danger)]">{errors.identifier.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="input-field pl-10 pr-10"
                    placeholder="Enter your password"
                    {...register('password', { required: 'Password is required' })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-[var(--danger)]">{errors.password.message}</p>
                )}
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-[var(--text-muted)] cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]"
                    {...register('rememberMe')}
                  />
                  <span>Remember me</span>
                </label>
                <Link to="/forgot-password" className="text-[var(--accent-secondary)] hover:underline">
                  Forgot password?
                </Link>
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </button>

              <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5 justify-center">
                <ShieldCheck className="w-3.5 h-3.5" />
                After password verification, a one-time code confirms it&apos;s you.
              </p>
            </form>

            <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
              New to SkillDNA AI?{' '}
              <Link to="/register" className="text-[var(--accent-secondary)] font-semibold hover:underline">
                Create an account
              </Link>
            </p>
          </>
        )}
      </div>
    </AuthShell>
  );
}
