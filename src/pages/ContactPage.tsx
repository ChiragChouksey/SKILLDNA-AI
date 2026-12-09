import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { apiFetch, ApiError } from '@/services/api';

const CATEGORIES = [
  { value: 'veteran', label: 'Veteran / Service Member' },
  { value: 'employer', label: 'Employer' },
  { value: 'training_provider', label: 'Training Provider' },
  { value: 'mentor', label: 'Mentor' },
  { value: 'organization', label: 'Veteran-Support Organization' },
  { value: 'general', label: 'General Inquiry' },
];

interface FormState {
  fullName: string;
  email: string;
  subject: string;
  category: string;
  message: string;
  website: string; // honeypot
}

const INITIAL: FormState = {
  fullName: '',
  email: '',
  subject: '',
  category: 'general',
  message: '',
  website: '',
};

const EMAIL = 'chiragchouksey0809@gmail.com';
const PHONE_DISPLAY = '+91 96652 67463';
const PHONE_TEL = '+919665267463';

export function ContactPage() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (form.fullName.trim().length < 2) next.fullName = 'Please enter your full name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Please enter a valid email address';
    if (form.subject.trim().length < 3) next.subject = 'Please enter a subject';
    if (form.message.trim().length < 10) next.message = 'Please write at least 10 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || submitting) return;
    setSubmitting(true);
    try {
      await apiFetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSent(true);
      setForm(INITIAL);
      toast.success('Message sent — we will be in touch soon.');
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.details?.map((d) => d.message).join(' ') || err.message
          : 'Something went wrong. Please try again.';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <PublicHeader />

      <main className="flex-1">
        {/* Header */}
        <section className="border-b" style={{ borderColor: 'var(--border-color)' }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-secondary)]">
              Contact us
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--text-primary)]">
              Let&apos;s Start a Conversation.
            </h1>
            <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
              Have a question, partnership idea, or need support with your career transition?
              We&apos;d love to hear from you.
            </p>
          </div>
        </section>

        {/* Two-column layout */}
        <section className="py-14 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            {/* LEFT — contact details */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <h2 className="font-display text-xl font-semibold">Reach us directly</h2>
                <p className="mt-2 text-sm text-[var(--text-muted)] leading-relaxed">
                  Whether you&apos;re a veteran exploring options, an employer looking to hire
                  transitioning talent, or an organisation building a partnership — we read every
                  message.
                </p>
              </div>

              <div className="space-y-4">
                <a
                  href={`mailto:${EMAIL}`}
                  className="glass-card-hover flex items-start gap-4 p-5 group"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--accent-primary)' }}
                  >
                    <Mail className="w-[18px] h-[18px]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Email us</p>
                    <p className="mt-1 text-sm font-medium text-[var(--text-primary)] group-hover:underline">
                      {EMAIL}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">We reply within one business day.</p>
                  </div>
                </a>

                <a
                  href={`tel:${PHONE_TEL}`}
                  className="glass-card-hover flex items-start gap-4 p-5 group"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--accent-primary)' }}
                  >
                    <Phone className="w-[18px] h-[18px]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Call us</p>
                    <p className="mt-1 text-sm font-medium text-[var(--text-primary)] group-hover:underline">
                      {PHONE_DISPLAY}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">Prefer to talk? We&apos;re happy to help.</p>
                  </div>
                </a>

                <div className="glass-card flex items-start gap-4 p-5">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--accent-primary)' }}
                  >
                    <Clock className="w-[18px] h-[18px]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Business hours</p>
                    <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                      Monday – Saturday · 10:00 AM – 6:00 PM IST
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      Indian Standard Time (UTC+5:30) · Sunday closed
                    </p>
                  </div>
                </div>
              </div>

              {/* Who can reach out */}
              <div className="glass-card p-6">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Who we hear from</h3>
                <ul className="mt-3 space-y-2.5">
                  {[
                    { icon: User, label: 'Veterans & transitioning service members' },
                    { icon: Building2, label: 'Employers hiring transition talent' },
                    { icon: GraduationCap, label: 'Training providers & certification bodies' },
                    { icon: MessageSquare, label: 'Mentors & veteran-support organisations' },
                  ].map(({ icon: Icon, label }) => (
                    <li key={label} className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]">
                      <Icon className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                      {label}
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className="rounded-xl px-5 py-4 flex items-start gap-3"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
              >
                <ShieldCheck className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                  <span className="font-semibold text-[var(--text-primary)]">Privacy first.</span>{' '}
                  Your message is stored privately and used only to respond to your inquiry. Please
                  never include classified or operational military information.
                </p>
              </div>
            </div>

            {/* RIGHT — form */}
            <div className="lg:col-span-7">
              <div className="glass-card p-6 sm:p-8">
                {sent ? (
                  <div className="py-10 text-center">
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center mx-auto"
                      style={{ background: 'var(--success-soft)', border: '1px solid var(--success-border)' }}
                    >
                      <CheckCircle2 className="w-7 h-7" style={{ color: 'var(--success)' }} />
                    </div>
                    <h2 className="mt-5 font-display text-2xl font-bold">Message received</h2>
                    <p className="mt-2 text-sm text-[var(--text-muted)] max-w-md mx-auto">
                      Thank you for reaching out. Your message has been saved and our team will
                      respond at the email address you provided.
                    </p>
                    <div className="mt-7 flex flex-wrap justify-center gap-3">
                      <button type="button" onClick={() => setSent(false)} className="btn-secondary">
                        Send another message
                      </button>
                      <Link to="/" className="btn-ghost">Back to home</Link>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="contact-name" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Full Name <span style={{ color: 'var(--danger)' }}>*</span>
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          autoComplete="name"
                          className="input-field"
                          placeholder="Your full name"
                          value={form.fullName}
                          onChange={set('fullName')}
                        />
                        {errors.fullName && <p className="mt-1 text-xs" style={{ color: 'var(--danger)' }}>{errors.fullName}</p>}
                      </div>
                      <div>
                        <label htmlFor="contact-email" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Email Address <span style={{ color: 'var(--danger)' }}>*</span>
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          autoComplete="email"
                          className="input-field"
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={set('email')}
                        />
                        {errors.email && <p className="mt-1 text-xs" style={{ color: 'var(--danger)' }}>{errors.email}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="contact-subject" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Subject <span style={{ color: 'var(--danger)' }}>*</span>
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          className="input-field"
                          placeholder="e.g. Partnership inquiry"
                          value={form.subject}
                          onChange={set('subject')}
                        />
                        {errors.subject && <p className="mt-1 text-xs" style={{ color: 'var(--danger)' }}>{errors.subject}</p>}
                      </div>
                      <div>
                        <label htmlFor="contact-category" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          I am a… <span style={{ color: 'var(--danger)' }}>*</span>
                        </label>
                        <select
                          id="contact-category"
                          className="input-field"
                          value={form.category}
                          onChange={set('category')}
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c.value} value={c.value}>{c.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                        Message <span style={{ color: 'var(--danger)' }}>*</span>
                      </label>
                      <textarea
                        id="contact-message"
                        rows={6}
                        className="input-field resize-y"
                        placeholder="Tell us how we can help…"
                        value={form.message}
                        onChange={set('message')}
                      />
                      {errors.message && <p className="mt-1 text-xs" style={{ color: 'var(--danger)' }}>{errors.message}</p>}
                    </div>

                    {/* Honeypot — hidden from real users */}
                    <div aria-hidden="true" className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden">
                      <label htmlFor="contact-website">Website</label>
                      <input
                        id="contact-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={form.website}
                        onChange={set('website')}
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                      <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        SkillDNA AI · Serving veterans worldwide
                      </p>
                      <button type="submit" className="btn-primary px-6 py-3" disabled={submitting}>
                        {submitting ? 'Sending…' : 'Send Message'}
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
