import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, KeyRound, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthShell } from '@/components/auth/AuthShell';
import { apiFetch, ApiError, setStoredToken } from '@/services/api';
import { useAuth, type OtpChallengeData } from '@/contexts/AuthContext';

interface IdentifierForm {
  identifier: string;
}

interface OtpForm {
  code: string;
}

interface NewPasswordForm {
  newPassword: string;
  confirmPassword: string;
}

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { isDemoMode } = useAuth();
  const [step, setStep] = useState<'identifier' | 'otp' | 'password' | 'done'>('identifier');
  const [otpChallenge, setOtpChallenge] = useState<OtpChallengeData | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [genericMessage, setGenericMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const idForm = useForm<IdentifierForm>();
  const otpForm = useForm<OtpForm>();
  const pwForm = useForm<NewPasswordForm>({ defaultValues: { newPassword: '', confirmPassword: '' } });

  const onIdentifierSubmit = async (values: IdentifierForm) => {
    setError('');
    setBusy(true);
    try {
      const res = await apiFetch<OtpChallengeData | { message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ identifier: values.identifier }),
      });
      if ('requiresOtp' in res && res.requiresOtp) {
        setOtpChallenge(res as OtpChallengeData);
        setStep('otp');
      } else {
        setGenericMessage((res as { message: string }).message);
        setStep('done');
      }
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Request failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const onOtpSubmit = (values: OtpForm) => {
    if (!otpChallenge) return;
    setOtpCode(values.code);
    setStep('password');
  };

  const onPasswordSubmit = async (values: NewPasswordForm) => {
    if (!otpChallenge) return;
    const code = otpCode;
    setError('');
    setBusy(true);
    try {
      const res = await apiFetch<{ token: string; user: unknown; message: string }>(
        '/api/auth/reset-password',
        {
          method: 'POST',
          body: JSON.stringify({
            otpId: otpChallenge.otpId,
            code,
            newPassword: values.newPassword,
          }),
        }
      );
      if (res.token) {
        setStoredToken(res.token, false);
      }
      setStep('done');
      toast.success('Password updated! You are signed in.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Password reset failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <div className="glass-card p-6 sm:p-8">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] mb-5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to sign in
        </Link>

        {step === 'identifier' && (
          <>
            <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">Password recovery</h1>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Enter the email or phone number on your account — we&apos;ll send a verification code.
            </p>
            {error && (
              <div role="alert" className="mt-4 rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-border)] px-4 py-3 text-xs text-[var(--danger)]">
                {error}
              </div>
            )}
            <form onSubmit={idForm.handleSubmit(onIdentifierSubmit)} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="fp-id" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Email or Phone Number
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="fp-id"
                    type="text"
                    className="input-field pl-10"
                    placeholder="you@example.com or +91 98765 43210"
                    {...idForm.register('identifier', { required: 'Email or phone is required', minLength: 3 })}
                  />
                </div>
                {idForm.formState.errors.identifier && (
                  <p className="mt-1 text-xs text-[var(--danger)]">{idForm.formState.errors.identifier.message}</p>
                )}
              </div>
              <button type="submit" disabled={busy} className="btn-primary w-full py-3">
                {busy ? 'Sending...' : 'Send Verification Code'}
              </button>
            </form>
          </>
        )}

        {step === 'otp' && otpChallenge && (
          <>
            <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">Enter your code</h1>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Code sent to <strong className="text-[var(--text-primary)]">{otpChallenge.destination}</strong>.
            </p>
            {isDemoMode && otpChallenge.devOtp && (
              <div className="mt-4 rounded-xl bg-[var(--warning-soft)] border border-[var(--border-color)] px-4 py-3 text-xs text-[var(--text-secondary)]">
                Demo mode code: <code className="font-mono font-bold text-[var(--text-primary)]">{otpChallenge.devOtp}</code>
              </div>
            )}
            {error && (
              <div role="alert" className="mt-4 rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-border)] px-4 py-3 text-xs text-[var(--danger)]">
                {error}
              </div>
            )}
            <form onSubmit={otpForm.handleSubmit(onOtpSubmit)} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="fp-otp" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  6-Digit Code
                </label>
                <input
                  id="fp-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  className="input-field text-center text-lg font-mono tracking-[0.4em]"
                  placeholder="••••••"
                  {...otpForm.register('code', {
                    required: 'Code is required',
                    pattern: { value: /^\d{6}$/, message: 'Enter the 6-digit code' },
                  })}
                />
                {otpForm.formState.errors.code && (
                  <p className="mt-1 text-xs text-[var(--danger)]">{otpForm.formState.errors.code.message}</p>
                )}
              </div>
              <button type="submit" className="btn-primary w-full py-3">Continue</button>
              <button
                type="button"
                onClick={() => { setStep('identifier'); setError(''); }}
                className="w-full text-center text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                ← Use a different email/phone
              </button>
            </form>
          </>
        )}

        {step === 'password' && (
          <>
            <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">Set a new password</h1>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Choose a strong password — at least 8 characters with uppercase, lowercase, and a number.
            </p>
            {error && (
              <div role="alert" className="mt-4 rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-border)] px-4 py-3 text-xs text-[var(--danger)]">
                {error}
              </div>
            )}
            <form onSubmit={pwForm.handleSubmit(onPasswordSubmit)} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="fp-newpw" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="fp-newpw"
                    type="password"
                    autoComplete="new-password"
                    className="input-field pl-10"
                    {...pwForm.register('newPassword', {
                      required: 'Password is required',
                      minLength: { value: 8, message: 'At least 8 characters' },
                      pattern: {
                        value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
                        message: 'Needs uppercase, lowercase, and a number',
                      },
                    })}
                  />
                </div>
                {pwForm.formState.errors.newPassword && (
                  <p className="mt-1 text-xs text-[var(--danger)]">{pwForm.formState.errors.newPassword.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="fp-confirmpw" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Confirm New Password
                </label>
                <input
                  id="fp-confirmpw"
                  type="password"
                  autoComplete="new-password"
                  className="input-field"
                  {...pwForm.register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (v) => v === pwForm.getValues('newPassword') || 'Passwords do not match',
                  })}
                />
                {pwForm.formState.errors.confirmPassword && (
                  <p className="mt-1 text-xs text-[var(--danger)]">{pwForm.formState.errors.confirmPassword.message}</p>
                )}
              </div>
              <button type="submit" disabled={busy} className="btn-primary w-full py-3">
                {busy ? 'Updating...' : 'Reset Password & Sign In'}
              </button>
            </form>
          </>
        )}

        {step === 'done' && (
          <div className="rounded-2xl bg-[var(--success-soft)] border border-[var(--success-border)] p-6 text-center space-y-3">
            <h2 className="font-display text-lg font-semibold text-[var(--success)]">Request received</h2>
            <p className="text-sm text-[var(--text-muted)]">{genericMessage}</p>
            <Link to="/login" className="btn-primary inline-flex">
              Go to Login
            </Link>
          </div>
        )}
      </div>
    </AuthShell>
  );
}
