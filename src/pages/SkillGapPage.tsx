import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, CheckCircle2, Info, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { apiFetch } from '@/services/api';
import type { AIResponseMeta, CareerMatch, SkillGapReport } from '@/types';

const CAREER_OPTIONS = [
  'Operations Coordinator',
  'Logistics Coordinator',
  'Project Coordinator',
  'Supply Chain Associate',
  'Administrative Manager',
  'Training Coordinator',
  'IT Operations Analyst',
];

export function SkillGapPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialCareer = searchParams.get('career') || 'Operations Coordinator';
  const [selectedCareer, setSelectedCareer] = useState(initialCareer);
  const [report, setReport] = useState<SkillGapReport | null>(null);
  const [meta, setMeta] = useState<AIResponseMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [creatingRoadmap, setCreatingRoadmap] = useState(false);

  const runGapAnalysis = async (careerTitle: string) => {
    setLoading(true);
    try {
      const res = await apiFetch<{ report: SkillGapReport; meta: AIResponseMeta }>(
        '/api/ai/skill-gap',
        {
          method: 'POST',
          body: JSON.stringify({ careerTitle }),
        }
      );
      setReport(res.report);
      setMeta(res.meta);
    } catch {
      toast.error('Unable to compute skill gap report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    apiFetch<CareerMatch[]>('/api/careers')
      .then((careers) => {
        const preferred = careers.find((c) => c.isPreferred);
        const target = searchParams.get('career') || preferred?.jobTitle || 'Operations Coordinator';
        setSelectedCareer(target);
        runGapAnalysis(target);
      })
      .catch(() => {
        runGapAnalysis(initialCareer);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerateRoadmap = async () => {
    setCreatingRoadmap(true);
    try {
      await apiFetch('/api/roadmap', {
        method: 'POST',
        body: JSON.stringify({ careerTitle: selectedCareer }),
      });
      toast.success('Personalized learning roadmap generated!');
      navigate('/learning-roadmap');
    } catch {
      toast.error('Failed to generate learning roadmap');
    } finally {
      setCreatingRoadmap(false);
    }
  };

  const chartData = report
    ? [...report.matchingSkills, ...report.skillsRequiringImprovement].map((item) => ({
        name: item.skill.length > 18 ? `${item.skill.slice(0, 18)}…` : item.skill,
        Current: item.currentLevel,
        Target: item.targetLevel,
      }))
    : [];

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Skill Gap Analysis</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Compare your verified SkillDNA competencies against a selected civilian career path.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Target career path"
            value={selectedCareer}
            onChange={(e) => {
              setSelectedCareer(e.target.value);
              runGapAnalysis(e.target.value);
            }}
            className="input-field w-auto min-w-[220px]"
          >
            {CAREER_OPTIONS.map((c) => (
              <option key={c} value={c} className="bg-[var(--bg-secondary)]">
                {c}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleGenerateRoadmap}
            disabled={creatingRoadmap || loading}
            className="btn-primary text-xs"
          >
            {creatingRoadmap ? 'Generating...' : 'Build Learning Roadmap'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {meta && (
        <div className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] px-4 py-3 text-xs text-[var(--text-muted)] flex items-center gap-2.5">
          <Info className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
          <span>{meta.disclaimer}</span>
        </div>
      )}

      {loading || !report ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="space-y-6">
          {/* Readiness & Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 glass-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-[var(--accent-secondary)] font-semibold">
                  <Target className="w-4 h-4" />
                  <span>ESTIMATED ALIGNMENT</span>
                </div>
                <h2 className="font-display text-xl font-bold mt-2">{report.careerTitle}</h2>
                <p className="font-display text-5xl font-bold text-[var(--success)] mt-4">
                  {report.readinessEstimate}%
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-2 leading-relaxed">
                  Heuristic alignment based on {report.matchingSkills.length} matching strengths and{' '}
                  {report.skillsRequiringImprovement.length} civilian toolset areas to grow.
                </p>
              </div>

              <div className="mt-6 h-2 rounded-full bg-[var(--bg-hover-strong)] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--success)]"
                  style={{ width: `${report.readinessEstimate}%` }}
                />
              </div>
            </div>

            <div className="lg:col-span-8 glass-card p-6">
              <h3 className="font-display text-base font-semibold mb-4">
                Current Skill Profile vs. Target Role Expectations
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                      interval={0}
                      angle={-10}
                      textAnchor="end"
                    />
                    <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-secondary)',
                        borderColor: 'rgba(255,255,255,0.15)',
                        borderRadius: '12px',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="Current" fill="var(--accent-secondary)" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Target" fill="var(--accent-secondary)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Matching vs Improvement */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="glass-card p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-[var(--success)]">
                Existing Matching Skills
              </h3>
              <div className="space-y-3">
                {report.matchingSkills.map((item) => (
                  <div
                    key={item.skill}
                    className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
                        {item.skill}
                      </span>
                      <span className="text-xs font-mono text-[var(--accent-secondary)]">
                        {item.currentLevel}% / {item.targetLevel}%
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)]">{item.relevance}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass-card p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-[var(--warning)]">
                Skills Requiring Development
              </h3>
              <div className="space-y-3">
                {report.skillsRequiringImprovement.map((item) => (
                  <div
                    key={item.skill}
                    className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[var(--text-primary)]">{item.skill}</span>
                      <span className="text-xs font-mono text-[var(--warning)]">
                        {item.currentLevel}% / {item.targetLevel}%
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)]">{item.relevance}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Suggested Learning vs Qualifications */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="glass-card p-6 space-y-3">
              <h3 className="font-display text-lg font-semibold">Suggested Learning Areas</h3>
              {report.suggestedLearningAreas.map((area) => (
                <div
                  key={area.area}
                  className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">{area.area}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-secondary)]">
                      {area.priority}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">{area.reason}</p>
                </div>
              ))}
            </section>

            <section className="glass-card p-6 space-y-3">
              <h3 className="font-display text-lg font-semibold">
                Optional vs. Mandatory Qualifications
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                We clearly distinguish general learning suggestions from formal mandatory
                requirements.
              </p>
              {report.missingQualifications.map((q) => (
                <div
                  key={q.name}
                  className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">{q.name}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-secondary)]">
                      {q.isMandatory ? 'Mandatory' : 'Optional Learning'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">{q.note}</p>
                </div>
              ))}
            </section>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
