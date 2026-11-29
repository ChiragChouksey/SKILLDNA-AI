import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Globe, Info, Search, Send, Sparkles, UserCheck, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { apiFetch, ApiError } from '@/services/api';
import type { Mentor, MentorshipRequest } from '@/types';

interface MentorMatch {
  mentor: Mentor;
  matchScore: number;
  matchReasons: string[];
}

interface MentorNetwork {
  id: string;
  name: string;
  url: string;
  description: string;
  focusAreas: string[];
  cost: string;
  veteranSpecific: boolean;
}

export function MentorshipPage() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [matches, setMatches] = useState<MentorMatch[]>([]);
  const [networks, setNetworks] = useState<MentorNetwork[]>([]);
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [search, setSearch] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [requestTarget, setRequestTarget] = useState<Mentor | null>(null);
  const [goalSummary, setGoalSummary] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['Resume Review']);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<Mentor[]>('/api/mentors'),
      apiFetch<MentorshipRequest[]>('/api/mentorship-requests'),
      apiFetch<{ matches: MentorMatch[] }>('/api/mentors/matches').catch(() => null),
      apiFetch<{ networks: MentorNetwork[] }>('/api/mentor-networks').catch(() => null),
    ])
      .then(([mList, rList, matchData, netData]) => {
        setMentors(mList);
        setRequests(rList);
        if (matchData) setMatches(matchData.matches);
        if (netData) setNetworks(netData.networks);
      })
      .catch(() => toast.error('Failed to load mentorship data'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = mentors.filter((m) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      m.fullName.toLowerCase().includes(q) ||
      m.professionalBackground.toLowerCase().includes(q) ||
      m.areasOfExpertise.some((a) => a.toLowerCase().includes(q));
    const matchesAvail =
      availabilityFilter === 'all' || m.availabilityStatus === availabilityFilter;
    return matchesSearch && matchesAvail;
  });

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestTarget) return;
    setSubmitting(true);
    try {
      const created = await apiFetch<MentorshipRequest>('/api/mentorship-requests', {
        method: 'POST',
        body: JSON.stringify({
          mentorId: requestTarget.id,
          goalSummary,
          preferredTopics: selectedTopics,
          message,
        }),
      });
      setRequests((prev) => [created, ...prev]);
      setRequestTarget(null);
      setGoalSummary('');
      setMessage('');
      toast.success('Mentorship request submitted');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to send request');
    } finally {
      setSubmitting(false);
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
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Mentorship Discovery</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Connect with transition mentors who understand translating service into civilian careers.
        </p>
      </div>

      <div className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] px-4 py-3 text-xs text-[var(--text-muted)] flex items-center gap-2.5">
        <Info className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
        <span>
          Demo profiles shown below are <strong className="text-[var(--text-primary)]">fictional mentors</strong>{' '}
          for platform demonstration. Verified badges reflect admin verification status in the
          system rather than external background checks.
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search mentors by name, background, or expertise..."
            className="input-field pl-10"
          />
        </div>
        <select
          aria-label="Filter by availability"
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value)}
          className="input-field sm:w-48"
        >
          <option value="all" className="bg-[var(--bg-secondary)]">
            All Availability
          </option>
          <option value="available" className="bg-[var(--bg-secondary)]">
            Available
          </option>
          <option value="limited" className="bg-[var(--bg-secondary)]">
            Limited
          </option>
        </select>
      </div>

      {/* Recommended Matches */}
      {matches.length > 0 && (
        <section className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--accent-secondary)]" />
            <h2 className="font-display text-lg font-semibold">Recommended for You</h2>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Ranked against your SkillDNA profile — skill overlap, career interests, and availability.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {matches.slice(0, 3).map(({ mentor, matchScore, matchReasons }) => (
              <button
                key={mentor.id}
                type="button"
                onClick={() => setSelectedMentor(mentor)}
                className="text-left rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 hover:border-[var(--accent-border)] transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-[var(--text-primary)]">{mentor.fullName}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)] text-[11px] font-bold">
                    {matchScore}% match
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mb-2">{mentor.professionalBackground}</p>
                <ul className="space-y-1">
                  {matchReasons.map((r) => (
                    <li key={r} className="text-[11px] text-[var(--text-secondary)] flex items-start gap-1.5">
                      <span className="text-[var(--accent-secondary)] mt-0.5">•</span> {r}
                    </li>
                  ))}
                </ul>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Mentor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((mentor) => (
          <div key={mentor.id} className="glass-card-hover p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {mentor.fullName}
                    </h2>
                    {mentor.verificationStatus === 'verified' && (
                      <UserCheck className="w-4 h-4 text-[var(--success)]" aria-label="Verified" />
                    )}
                  </div>
                  <p className="text-xs text-[var(--accent-secondary)] mt-0.5">{mentor.professionalBackground}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${
                    mentor.availabilityStatus === 'available'
                      ? 'bg-[var(--success-soft)] text-[var(--success)]'
                      : 'bg-[var(--warning-soft)] text-[var(--warning)]'
                  }`}
                >
                  {mentor.availabilityStatus}
                </span>
              </div>

              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {mentor.transitionExperience}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {mentor.areasOfExpertise.map((area) => (
                  <span
                    key={area}
                    className="px-2 py-0.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[11px] text-[var(--text-secondary)]"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-color)] flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedMentor(mentor)}
                className="btn-secondary flex-1 py-2 text-xs"
              >
                View Profile
              </button>
              <button
                type="button"
                onClick={() => setRequestTarget(mentor)}
                className="btn-primary flex-1 py-2 text-xs"
              >
                Request Mentorship
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Real Mentor Networks */}
      {networks.length > 0 && (
        <section className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-[var(--accent-secondary)]" />
            <h2 className="font-display text-lg font-semibold">Real-World Mentor Networks</h2>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Independent organisations where veterans can connect with real mentors — mostly free.
            SkillDNA AI does not operate or endorse these; always verify on their official sites.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {networks.map((net) => (
              <a
                key={net.id}
                href={net.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 hover:border-[var(--accent-border)] transition-colors group"
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {net.name}
                  </h3>
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 mt-0.5" />
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed mb-2">{net.description}</p>
                <div className="flex flex-wrap gap-1.5 items-center">
                  {net.focusAreas.map((f) => (
                    <span
                      key={f}
                      className="px-2 py-0.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] text-[10px] text-[var(--text-secondary)]"
                    >
                      {f}
                    </span>
                  ))}
                  <span className="px-2 py-0.5 rounded-lg text-[10px] font-semibold text-[var(--success)]">
                    {net.cost}
                  </span>
                  {net.veteranSpecific && (
                    <span className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                      Veteran-specific
                    </span>
                  )}
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Sent Requests */}
      {requests.length > 0 && (
        <section className="glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2">
            <Users className="w-5 h-5 text-[var(--accent-secondary)]" /> Your Mentorship Requests
          </h2>
          <div className="space-y-3">
            {requests.map((r) => (
              <div
                key={r.id}
                className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{r.mentorName}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{r.goalSummary}</p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-secondary)] text-xs font-semibold capitalize self-start sm:self-center">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {r.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Profile Modal */}
      {selectedMentor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-card w-full max-w-lg p-6 space-y-4 border-[var(--border-color)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold">{selectedMentor.fullName}</h3>
                <p className="text-xs text-[var(--accent-secondary)]">{selectedMentor.professionalBackground}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMentor(null)}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Close mentor profile"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">{selectedMentor.bio}</p>
            <p className="text-xs text-[var(--text-muted)]">
              <strong>Transition Path:</strong> {selectedMentor.transitionExperience}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setRequestTarget(selectedMentor);
                  setSelectedMentor(null);
                }}
                className="btn-primary text-xs"
              >
                Request Mentorship
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Modal */}
      {requestTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleRequestSubmit}
            className="glass-card w-full max-w-lg p-6 space-y-4 border-[var(--border-color)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                Request Mentorship: {requestTarget.fullName}
              </h3>
              <button
                type="button"
                onClick={() => setRequestTarget(null)}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Close mentorship request modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Transition Goal Summary</label>
              <input
                required
                minLength={5}
                className="input-field"
                value={goalSummary}
                onChange={(e) => setGoalSummary(e.target.value)}
                placeholder="e.g., Transitioning into civilian Operations Coordinator roles"
              />
            </div>

            <div>
              <span className="block text-xs text-[var(--text-muted)] mb-1.5">Preferred Topics</span>
              <div className="flex flex-wrap gap-2">
                {['Resume Review', 'Skill Translation', 'Interview Prep', 'Industry Overview'].map(
                  (topic) => {
                    const active = selectedTopics.includes(topic);
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() =>
                          setSelectedTopics((prev) =>
                            prev.includes(topic)
                              ? prev.filter((t) => t !== topic)
                              : [...prev, topic]
                          )
                        }
                        className={`px-3 py-1 rounded-lg text-xs border ${
                          active
                            ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                            : 'bg-[var(--bg-secondary)] border-[var(--border-color)] text-[var(--text-muted)]'
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Introduction Message</label>
              <textarea
                required
                minLength={15}
                rows={4}
                className="input-field"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share a brief non-sensitive introduction and what advice would help most..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRequestTarget(null)}
                className="btn-secondary text-xs"
              >
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn-primary text-xs">
                <Send className="w-3.5 h-3.5" /> {submitting ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
