import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Check, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthShell } from '@/components/auth/AuthShell';
import { useAuth, type OtpChallengeData } from '@/contexts/AuthContext';
import { ApiError } from '@/services/api';

const INTEREST_OPTIONS = [
  'Operations Coordinator',
  'Logistics Coordinator',
  'Project Coordinator',
  'Supply Chain Associate',
  'Administrative Manager',
  'Training Coordinator',
  'IT Operations Analyst',
];

interface RegisterFormValues {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  yearsOfExperience: number;
  consentAccepted: boolean;
}

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { score, label: 'Weak', color: 'bg-[var(--danger)]' };
  if (score <= 3) return { score, label: 'Fair', color: 'bg-[var(--warning)]' };
  if (score === 4) return { score, label: 'Strong', color: 'bg-[var(--accent-primary)]' };
  return { score, label: 'Very Strong', color: 'bg-[var(--success)]' };
}

export function RegisterPage() {
  const { register: registerAccount, verifyOtp, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Operations Coordinator']);
  const [interestError, setInterestError] = useState('');
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [otpChallenge, setOtpChallenge] = useState<OtpChallengeData | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpError, setOtpError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      yearsOfExperience: 4,
      consentAccepted: false,
    },
  });

  const passwordVal = watch('password');
  const strength = getPasswordStrength(passwordVal || '');

  const toggleInterest = (item: string) => {
    setInterestError('');
    setSelectedInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError('');
    if (selectedInterests.length === 0) {
      setInterestError('Please select at least one career interest.');
      return;
    }

    try {
      const result = await registerAccount({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        ...(values.phone.trim() ? { phone: values.phone.trim() } : {}),
        yearsOfExperience: Number(values.yearsOfExperience),
        careerInterests: selectedInterests,
        consentAccepted: true,
      });

      if (result.status === 'otp_required') {
        setOtpChallenge(result.otp);
        setOtpCode('');
        setOtpError('');
        return;
      }
      if (result.status === 'email_verification') {
        setVerificationSent(true);
        toast.success('Account created! Please check your email to verify.');
      } else {
        toast.success('Account created! Welcome to SkillDNA AI.');
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Registration failed.';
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
      await verifyOtp(otpChallenge.otpId, otpCode.trim(), true);
      toast.success('Verified! Welcome to SkillDNA AI.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Verification failed.';
      setOtpError(msg);
      toast.error(msg);
    } finally {
      setOtpBusy(false);
    }
  };

  return (
    <AuthShell wide>
      <div className="glass-card p-6 sm:p-8">
        {otpChallenge ? (
          <>
            <div className="mb-6">
              <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Verify your {otpChallenge.channel === 'sms' ? 'phone' : 'email'}
              </h1>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                We sent a 6-digit code to{' '}
                <strong className="text-[var(--text-primary)]">{otpChallenge.destination}</strong> to
                confirm your account.
              </p>
            </div>

            {isDemoMode && otpChallenge.devOtp && (
              <div className="mb-4 rounded-xl bg-[var(--warning-soft)] border border-[var(--border-color)] px-4 py-3 text-xs text-[var(--text-secondary)]">
                <strong>Demo mode:</strong> your code is{' '}
                <code className="font-mono font-bold text-[var(--text-primary)]">{otpChallenge.devOtp}</code>.
              </div>
            )}

            {otpError && (
              <div role="alert" className="mb-4 rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-border)] px-4 py-3 text-xs text-[var(--danger)]">
                {otpError}
              </div>
            )}

            <form onSubmit={onVerifyOtp} className="space-y-4" noValidate>
              <div>
                <label htmlFor="reg-otp" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  6-Digit Verification Code
                </label>
                <input
                  id="reg-otp"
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
                {otpBusy ? 'Verifying...' : 'Verify & Continue'}
              </button>
              <button
                type="button"
                onClick={() => { setOtpChallenge(null); setOtpCode(''); }}
                className="w-full text-center text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                ← Back to registration
              </button>
            </form>
          </>
        ) : (
        <>
        <div className="mb-6">
          <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">Create your account</h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            Begin translating your experience into civilian career intelligence.
          </p>
        </div>

          <div className="mb-6 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] px-4 py-3 text-xs text-[var(--text-muted)] flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-[var(--accent-secondary)] shrink-0 mt-0.5" />
            <span>
              Privacy Reminder: Never share classified, operational, or deployment-sensitive
              information anywhere on this platform.
            </span>
          </div>

          {verificationSent ? (
            <div className="rounded-2xl bg-[var(--success-soft)] border border-[var(--success-border)] p-6 text-center space-y-3">
              <h2 className="font-display text-lg font-semibold text-[var(--success)]">
                Verification Email Sent
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                Please verify your email address using the link sent to your inbox, then sign in.
              </p>
              <Link to="/login" className="btn-primary inline-flex">
                Go to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              {serverError && (
                <div
                  role="alert"
                  className="rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-border)] px-4 py-3 text-xs text-[var(--danger)]"
                >
                  {serverError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fullName" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    className="input-field"
                    placeholder="Jordan Taylor"
                    {...register('fullName', {
                      required: 'Full name is required',
                      minLength: { value: 2, message: 'Minimum 2 characters' },
                    })}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-[var(--danger)]">{errors.fullName.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="yearsOfExperience" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Years of Professional Experience
                  </label>
                  <input
                    id="yearsOfExperience"
                    type="number"
                    min={0}
                    max={60}
                    className="input-field"
                    {...register('yearsOfExperience', {
                      required: 'Required',
                      min: { value: 0, message: 'Cannot be negative' },
                      max: { value: 60, message: 'Maximum 60 years' },
                    })}
                  />
                  {errors.yearsOfExperience && (
                    <p className="mt-1 text-xs text-[var(--danger)]">{errors.yearsOfExperience.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className="input-field"
                  placeholder="you@example.com"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email format' },
                  })}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[var(--danger)]">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-phone" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Phone Number <span className="text-[var(--text-muted)]">(optional — enables SMS sign-in codes)</span>
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  className="input-field"
                  placeholder="+91 98765 43210"
                  {...register('phone', {
                    pattern: {
                      value: /^\+?[0-9][0-9\s\-()]{6,18}$/,
                      message: 'Enter a valid phone number',
                    },
                  })}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-[var(--danger)]">{errors.phone.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-password" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      className="input-field pr-10"
                      placeholder="Min 8 chars, Aa1"
                      {...register('password', {
                        required: 'Password is required',
                        minLength: { value: 8, message: 'At least 8 characters' },
                        validate: {
                          hasUpper: (v) => /[A-Z]/.test(v) || 'Include an uppercase letter',
                          hasLower: (v) => /[a-z]/.test(v) || 'Include a lowercase letter',
                          hasNum: (v) => /[0-9]/.test(v) || 'Include a number',
                        },
                      })}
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
                  {passwordVal && (
                    <div className="mt-2 space-y-1">
                      <div className="h-1.5 w-full rounded-full bg-[var(--bg-hover-strong)] overflow-hidden">
                        <div
                          className={`h-full transition-all ${strength.color}`}
                          style={{ width: `${(strength.score / 5) * 100}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Strength: <span className="text-[var(--text-primary)]">{strength.label}</span>
                      </p>
                    </div>
                  )}
                  {errors.password && (
                    <p className="mt-1 text-xs text-[var(--danger)]">{errors.password.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Confirm Password
                  </label>
                  <input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    className="input-field"
                    placeholder="Repeat password"
                    {...register('confirmPassword', {
                      required: 'Please confirm your password',
                      validate: (v) => v === passwordVal || 'Passwords do not match',
                    })}
                  />
                  {errors.confirmPassword && (
                    <p className="mt-1 text-xs text-[var(--danger)]">{errors.confirmPassword.message}</p>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[var(--text-muted)] mb-2">
                  Career Interests (Select one or more)
                </span>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((item) => {
                    const active = selectedInterests.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleInterest(item)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                          active
                            ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                            : 'bg-[var(--bg-secondary)] border-[var(--border-color)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />}
                        {item}
                      </button>
                    );
                  })}
                </div>
                {interestError && <p className="mt-1 text-xs text-[var(--danger)]">{interestError}</p>}
              </div>

              <div className="pt-1">
                <label className="flex items-start gap-2.5 text-xs text-[var(--text-muted)] cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 rounded border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--accent-primary)]"
                    {...register('consentAccepted', {
                      required: 'You must accept the Privacy Policy and Terms & Conditions',
                    })}
                  />
                  <span>
                    I agree to the{' '}
                    <Link to="/privacy" className="text-[var(--accent-secondary)] hover:underline">
                      Privacy Policy
                    </Link>{' '}
                    and{' '}
                    <Link to="/terms" className="text-[var(--accent-secondary)] hover:underline">
                      Terms & Conditions
                    </Link>
                    , and confirm I will not submit classified or sensitive military records.
                  </span>
                </label>
                {errors.consentAccepted && (
                  <p className="mt-1 text-xs text-[var(--danger)]">{errors.consentAccepted.message}</p>
                )}
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3 mt-2">
                {isSubmitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
            Already have an account?{' '}
            <Link to="/login" className="text-[var(--accent-secondary)] font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </>
        )}
      </div>
    </AuthShell>
  );
}
