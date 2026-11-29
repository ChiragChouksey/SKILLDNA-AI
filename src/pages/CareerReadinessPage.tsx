import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  FileText,
  GraduationCap,
  Info,
  MessageSquare,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { apiFetch } from '@/services/api';
import type { AIResponseMeta } from '@/types';

interface ReadinessDimension {
  name: string;
  score: number;
  description: string;
  howCalculated: string;
  tips: string[];
}

interface CareerReadinessReport {
  overallScore: number;
  dimensions: ReadinessDimension[];
  summary: string;
  primaryRecommendation: string;
  meta: AIResponseMeta;
}

const DIMENSION_ICONS: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  'Transferable Skills': Sparkles,
  'Technical Skills': Award,
  'Communication': MessageSquare,
  'Industry Knowledge': Briefcase,
  'Resume Readiness': FileText,
  'Learning Progress': GraduationCap,
};

function ScoreRing({ score }: { score: number }) {
  const radius = 54;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;
  const color =
    score >= 70 ? 'var(--success)' : score >= 45 ? 'var(--accent-secondary)' : 'var(--accent-primary)';

  return (
    <svg width={128} height={128} viewBox="0 0 128 128" className="transform -rotate-90">
      <circle cx={64} cy={64} r={radius} fill="none" strokeWidth={10} stroke="var(--border-color)" />
      <circle
        cx={64} cy={64} r={radius}
        fill="none"
        strokeWidth={10}
        stroke={color}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
      />
      <text
        x={64} y={64}
        dominantBaseline="middle"
        textAnchor="middle"
        className="transform rotate-90"
        style={{ fill: 'var(--text-primary)', fontSize: 24, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif' }}
        transform="rotate(90, 64, 64)"
      >
        {score}
      </text>
      <text
        x={64} y={80}
        dominantBaseline="middle"
        textAnchor="middle"
        style={{ fill: 'var(--text-muted)', fontSize: 10 }}
        transform="rotate(90, 64, 64)"
      >
        / 100
      </text>
    </svg>
  );
}

export function CareerReadinessPage() {
  const [report, setReport] = useState<CareerReadinessReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadReport = async (refresh = false) => {
    if (refresh) setRefreshing(true);
    try {
      const data = await apiFetch<CareerReadinessReport>('/api/ai/career-readiness', {
        method: refresh ? 'POST' : 'GET',
      });
      setReport(data);
    } catch {
      toast.error('Failed to load career readiness report');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadReport(); }, []);

  if (loading) return <DashboardLayout><LoadingSkeleton rows={4} /></DashboardLayout>;

  if (!report) {
    return (
      <DashboardLayout>
        <EmptyState
          icon={TrendingUp}
          title="Readiness Report Not Available"
          description="Complete the Experience Intake and SkillDNA analysis to generate your career readiness assessment."
          actionLabel="Start Experience Intake"
          actionTo="/experience"
        />
      </DashboardLayout>
    );
  }

  const radarData = report.dimensions.map((d) => ({ subject: d.name.split(' ')[0], score: d.score }));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Career Readiness Dashboard
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              An illustrative snapshot of your transition readiness across key civilian career dimensions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadReport(true)}
            disabled={refreshing}
            className="btn-secondary text-xs"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Updating...' : 'Recalculate'}
          </button>
        </div>

        {/* Disclaimer */}
        <div
          className="rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs"
          style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-muted)' }}
        >
          <Info className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
          <span>
            Scores are <strong style={{ color: 'var(--text-primary)' }}>illustrative estimates</strong> based on your profile data —
            not formal assessments, certifications, or employer evaluations.
            {report.meta.isSimulated && ' This report uses demo simulation data.'}
          </span>
        </div>

        {/* Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Score Ring */}
          <div className="glass-card p-6 flex flex-col items-center justify-center gap-4">
            <h2 className="font-display text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              Overall Readiness
            </h2>
            <ScoreRing score={report.overallScore} />
            <div className="text-center space-y-1">
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{report.summary}</p>
            </div>
          </div>

          {/* Radar Chart */}
          <div className="lg:col-span-2 glass-card p-6">
            <h2 className="font-display text-base font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
              Dimension Breakdown
            </h2>
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                <PolarGrid stroke="var(--border-color)" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                />
                <Radar
                  name="Readiness"
                  dataKey="score"
                  stroke="var(--accent-primary)"
                  fill="var(--accent-primary)"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 10,
                    color: 'var(--text-primary)',
                    fontSize: 12,
                  }}
                  formatter={(v: number) => [`${v}/100`, 'Score']}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Primary Recommendation */}
        <div
          className="glass-card p-5 flex items-start gap-4"
          style={{ borderColor: 'color-mix(in srgb, var(--accent-primary) 40%, transparent)' }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'var(--accent-soft)' }}
          >
            <BookOpen className="w-5 h-5" style={{ color: 'var(--accent-secondary)' }} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--accent-secondary)' }}>
              Top Recommendation
            </p>
            <p className="text-sm" style={{ color: 'var(--text-primary)' }}>{report.primaryRecommendation}</p>
          </div>
        </div>

        {/* Dimension Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {report.dimensions.map((dim) => {
            const Icon = DIMENSION_ICONS[dim.name] ?? TrendingUp;
            const pct = dim.score;
            const color =
              pct >= 70 ? 'var(--success)' : pct >= 45 ? 'var(--accent-secondary)' : 'var(--accent-primary)';

            return (
              <div key={dim.name} className="glass-card p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{dim.name}</h3>
                  </div>
                  <span className="font-mono text-lg font-bold" style={{ color }}>{pct}</span>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 w-full rounded-full" style={{ background: 'var(--border-color)' }}>
                  <div
                    className="h-full rounded-full progress-bar-fill transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{dim.description}</p>

                <div
                  className="rounded-xl p-3 text-xs space-y-1.5"
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
                >
                  <p className="font-semibold" style={{ color: 'var(--text-muted)' }}>How this is estimated:</p>
                  <p style={{ color: 'var(--text-muted)' }}>{dim.howCalculated}</p>
                </div>

                {dim.tips.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>Improvement tips:</p>
                    {dim.tips.map((tip) => (
                      <p key={tip} className="text-xs flex items-start gap-1.5" style={{ color: 'var(--text-muted)' }}>
                        <span style={{ color: 'var(--accent-secondary)' }}>›</span> {tip}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
