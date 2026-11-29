import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  FileText,
  Info,
  Languages,
  Lightbulb,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { apiFetch, ApiError } from '@/services/api';
import type { AIResponseMeta } from '@/types';

interface TranslationResult {
  civilianTitle: string;
  summary: string;
  industries: string[];
  civilianResponsibilities: string[];
  resumeWording: string;
  evidenceSuggestions: string[];
  relatedCareers: string[];
}

interface TranslateResponse {
  translation: TranslationResult;
  meta: AIResponseMeta;
}

const EXAMPLE_INPUTS = [
  'Coordinated daily personnel schedules, managed equipment readiness, and supervised operational activities for a team of 12.',
  'Maintained communications systems, documented troubleshooting procedures, and provided technical training to junior personnel.',
  'Managed supply inventory, tracked asset usage, and coordinated logistics for multi-day planning operations.',
];

export function SkillTranslatorPage() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [meta, setMeta] = useState<AIResponseMeta | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTranslate = async () => {
    if (input.trim().length < 20) {
      setError('Please enter at least 20 characters describing your responsibilities.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<TranslateResponse>('/api/ai/translate-skill', {
        method: 'POST',
        body: JSON.stringify({ description: input.trim() }),
      });
      setResult(res.translation);
      setMeta(res.meta);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Translation failed. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setInput('');
    setResult(null);
    setMeta(null);
    setError('');
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Military-to-Civilian Skill Translator
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            Describe your professional responsibilities and discover how they translate into civilian terminology, roles, and resume language.
          </p>
        </div>

        {/* Privacy Reminder */}
        <div
          className="rounded-2xl px-4 py-3.5 flex items-start gap-3 text-xs sm:text-sm"
          style={{
            background: 'color-mix(in srgb, var(--accent-primary) 10%, transparent)',
            border: '1px solid color-mix(in srgb, var(--accent-primary) 30%, transparent)',
            color: 'var(--text-primary)',
          }}
        >
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--accent-secondary)' }} />
          <div>
            <strong style={{ color: 'var(--accent-secondary)' }}>Privacy Reminder:</strong> Never enter classified, operational, deployment-related, or sensitive military information. Describe only non-sensitive professional work.
          </div>
        </div>

        {/* Input Area */}
        <div className="glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            Describe Your Professional Responsibilities
          </h2>
          <textarea
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Example: Coordinated personnel schedules, supervised daily operational activities, and managed resource allocation for a multi-person team."
            className="input-field leading-relaxed"
          />
          <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
            <span>{input.trim().length} characters (minimum 20)</span>
          </div>

          {/* Example prompts */}
          <div
            className="rounded-xl p-4 space-y-2"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
          >
            <p className="text-xs font-semibold" style={{ color: 'var(--accent-secondary)' }}>
              Helpful non-sensitive examples (click to use):
            </p>
            {EXAMPLE_INPUTS.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setInput(ex)}
                className="block w-full text-left text-xs p-2 rounded-lg transition hover:bg-[var(--bg-hover)]"
                style={{ color: 'var(--text-muted)' }}
              >
                "{ex}"
              </button>
            ))}
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl px-4 py-3 text-xs"
              style={{ background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.30)', color: 'var(--danger)' }}
            >
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleTranslate}
              disabled={loading || input.trim().length < 20}
              className="btn-primary"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Translating...</>
              ) : (
                <><Languages className="w-4 h-4" /> Translate to Civilian Terms</>
              )}
            </button>
            {result && (
              <button type="button" onClick={handleReset} className="btn-secondary">
                <RefreshCw className="w-4 h-4" /> New Translation
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-5">
            {meta?.isSimulated && (
              <div
                className="rounded-xl px-4 py-3 flex items-center gap-2 text-xs"
                style={{
                  background: 'color-mix(in srgb, var(--accent-primary) 10%, transparent)',
                  border: '1px solid color-mix(in srgb, var(--accent-primary) 30%, transparent)',
                  color: 'var(--accent-secondary)',
                }}
              >
                <Info className="w-4 h-4 shrink-0" />
                <span>
                  <strong>Demo Mode:</strong> These results are illustrative examples generated by the deterministic SkillDNA engine — not a live AI API. Review and adjust to match your actual experience.
                </span>
              </div>
            )}

            {/* Civilian Title */}
            <div className="glass-card p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" style={{ color: 'var(--accent-secondary)' }} />
                <h3 className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  Civilian Skill Equivalent
                </h3>
              </div>
              <div
                className="rounded-xl px-5 py-4"
                style={{ background: 'color-mix(in srgb, var(--accent-primary) 12%, transparent)', border: '1px solid color-mix(in srgb, var(--accent-primary) 25%, transparent)' }}
              >
                <p className="font-display text-2xl font-bold" style={{ color: 'var(--accent-secondary)' }}>
                  {result.civilianTitle}
                </p>
                <p className="text-sm mt-1.5 leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  {result.summary}
                </p>
              </div>
            </div>

            {/* Industries + Responsibilities */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="glass-card p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />
                  <h4 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                    Industries That Value This Skill
                  </h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.industries.map((ind) => (
                    <span key={ind} className="skill-tag">{ind}</span>
                  ))}
                </div>
              </div>

              <div className="glass-card p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--success)' }} />
                  <h4 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                    Related Civilian Responsibilities
                  </h4>
                </div>
                <ul className="space-y-1.5">
                  {result.civilianResponsibilities.map((r) => (
                    <li key={r} className="text-xs flex items-start gap-2" style={{ color: 'var(--text-muted)' }}>
                      <ArrowRight className="w-3 h-3 mt-0.5 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Resume Wording */}
            <div className="glass-card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />
                <h4 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                  Resume-Ready Language
                </h4>
              </div>
              <div
                className="rounded-xl px-4 py-3 text-sm leading-relaxed font-mono"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
              >
                {result.resumeWording}
              </div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Adapt this wording to reflect your actual experience. Do not exaggerate or fabricate specific metrics.
              </p>
            </div>

            {/* Evidence Suggestions */}
            <div className="glass-card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4" style={{ color: 'var(--warning)' }} />
                <h4 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                  Evidence & Examples You Can Share
                </h4>
              </div>
              <ul className="space-y-2">
                {result.evidenceSuggestions.map((ev, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                    <span
                      className="mt-0.5 w-4 h-4 rounded-full text-[10px] flex items-center justify-center shrink-0 font-bold"
                      style={{ background: 'color-mix(in srgb, #F59E0B 15%, transparent)', color: 'var(--warning)' }}
                    >
                      {i + 1}
                    </span>
                    {ev}
                  </li>
                ))}
              </ul>
            </div>

            {/* Related Careers */}
            <div className="glass-card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />
                <h4 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                  Civilian Career Areas to Explore
                </h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.relatedCareers.map((c) => (
                  <span key={c} className="skill-tag-muted">{c}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
