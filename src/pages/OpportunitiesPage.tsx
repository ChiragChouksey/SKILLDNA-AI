import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, ExternalLink, Flag, Info, MapPin, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { apiFetch } from '@/services/api';
import type { Opportunity, OpportunityCategory } from '@/types';

const CATEGORIES: Array<'All' | OpportunityCategory> = [
  'All',
  'Employment',
  'Apprenticeships',
  'Training',
  'Certifications',
  'Reskilling',
];

export function OpportunitiesPage() {
  const [searchParams] = useSearchParams();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState<'All' | OpportunityCategory>('All');
  const [careerFilter, setCareerFilter] = useState('All');
  const [detailOpp, setDetailOpp] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<Opportunity[]>('/api/opportunities')
      .then(setOpportunities)
      .catch(() => toast.error('Failed to load opportunities'))
      .finally(() => setLoading(false));
  }, []);

  const allCareers = Array.from(
    new Set(opportunities.flatMap((o) => o.careerRelevance))
  ).sort();

  const filtered = opportunities.filter((o) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      o.title.toLowerCase().includes(q) ||
      o.organization.toLowerCase().includes(q) ||
      o.summary.toLowerCase().includes(q);
    const matchCategory = category === 'All' || o.category === category;
    const matchCareer = careerFilter === 'All' || o.careerRelevance.includes(careerFilter);
    return matchSearch && matchCategory && matchCareer;
  });

  const handleToggleSave = async (oppId: string) => {
    try {
      const res = await apiFetch<{ saved: boolean }>(`/api/opportunities/${oppId}/save`, {
        method: 'POST',
      });
      setOpportunities((prev) =>
        prev.map((o) => (o.id === oppId ? { ...o, isSaved: res.saved } : o))
      );
      toast.success(res.saved ? 'Opportunity saved' : 'Removed from saved');
    } catch {
      toast.error('Failed to save opportunity');
    }
  };

  const handleReport = async (oppId: string) => {
    try {
      await apiFetch('/api/reports', {
        method: 'POST',
        body: JSON.stringify({
          targetType: 'opportunity',
          targetId: oppId,
          reason: 'User flagged listing for review or link verification.',
        }),
      });
      toast.success('Listing flagged for admin review');
    } catch {
      toast.error('Could not submit report');
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={3} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">
          Training & Employment Opportunities
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Explore employment pathways, apprenticeships, training tracks, and reskilling programs.
        </p>
      </div>

      <div className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] px-4 py-3 text-xs text-[var(--text-muted)] flex items-center gap-2.5">
        <Info className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
        <span>
          In Demo Mode, listings below are <strong className="text-[var(--text-primary)]">fictional sample opportunities</strong>{' '}
          and do not represent real employer partnerships or verified active openings.
        </span>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search opportunities, skills, or organizations..."
              className="input-field pl-10"
            />
          </div>
          <select
            aria-label="Filter by career relevance"
            value={careerFilter}
            onChange={(e) => setCareerFilter(e.target.value)}
            className="input-field sm:w-60"
          >
            <option value="All" className="bg-[var(--bg-secondary)]">
              All Career Paths
            </option>
            {allCareers.map((c) => (
              <option key={c} value={c} className="bg-[var(--bg-secondary)]">
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition ${
                category === cat
                  ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'bg-[var(--bg-secondary)] border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((opp) => (
          <div key={opp.id} className="glass-card-hover p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                    {opp.category}
                  </span>
                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mt-0.5">
                    {opp.title}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{opp.organization}</p>
                </div>
                {opp.isDemo && (
                  <span className="px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-secondary)] text-[10px] font-semibold shrink-0">
                    Demo Sample
                  </span>
                )}
              </div>

              <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[var(--accent-secondary)]" /> {opp.location}
              </p>

              <p className="text-sm text-[var(--text-secondary)] line-clamp-3">{opp.summary}</p>

              <div className="flex flex-wrap gap-1.5">
                {opp.careerRelevance.map((cr) => (
                  <span
                    key={cr}
                    className="px-2 py-0.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[11px] text-[var(--text-muted)]"
                  >
                    {cr}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDetailOpp(opp)}
                  className="btn-secondary px-3.5 py-1.5 text-xs"
                >
                  View Details
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleSave(opp.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs border inline-flex items-center gap-1.5 ${
                    opp.isSaved
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                      : 'bg-[var(--bg-secondary)] border-[var(--border-color)] text-[var(--text-muted)]'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  {opp.isSaved ? 'Saved' : 'Save'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleReport(opp.id)}
                className="btn-ghost p-1.5 text-[var(--text-muted)] hover:text-[var(--warning)]"
                title="Flag listing for review"
                aria-label="Report listing"
              >
                <Flag className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {detailOpp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-card w-full max-w-lg p-6 space-y-4 border-[var(--border-color)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[var(--accent-secondary)] font-semibold">{detailOpp.category}</p>
                <h3 className="font-display text-xl font-bold">{detailOpp.title}</h3>
                <p className="text-xs text-[var(--text-muted)]">{detailOpp.organization}</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailOpp(null)}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Close opportunity details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[var(--text-secondary)]">{detailOpp.summary}</p>

            <div>
              <h4 className="text-xs font-semibold uppercase text-[var(--text-muted)] mb-1.5">
                Requirements & Notes
              </h4>
              <ul className="list-disc pl-5 text-xs text-[var(--text-muted)] space-y-1">
                {detailOpp.requirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>

            <div className="text-[11px] text-[var(--text-muted)] border-t border-[var(--border-color)] pt-3 space-y-1">
              <p>Source: {detailOpp.sourceName}</p>
              <p>
                Last Verified:{' '}
                {detailOpp.lastVerifiedAt
                  ? new Date(detailOpp.lastVerifiedAt).toLocaleDateString()
                  : 'Demo Sample (Unverified External Source)'}
              </p>
            </div>

            {detailOpp.externalUrl && (
              <a
                href={detailOpp.externalUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary w-full text-xs"
              >
                Open Verified External Link <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
