import { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Save, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch, ApiError } from '@/services/api';
import type { Profile, UserSkill } from '@/types';

export function ProfilePage() {
  const { setUser } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<UserSkill[]>([]);
  const [fullName, setFullName] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState(0);
  const [broadCategory, setBroadCategory] = useState('');
  const [qualInput, setQualInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [qualifications, setQualifications] = useState<string[]>([]);
  const [careerInterests, setCareerInterests] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([apiFetch<Profile>('/api/profile'), apiFetch<UserSkill[]>('/api/skills')])
      .then(([p, sk]) => {
        setProfile(p);
        setFullName(p.fullName);
        setYearsOfExperience(p.yearsOfExperience);
        setBroadCategory(p.broadCategory);
        setQualifications(p.qualifications);
        setCareerInterests(p.careerInterests);
        setSkills(sk);
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !profile) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={2} />
      </DashboardLayout>
    );
  }

  const verifiedSkills = skills.filter(
    (s) => s.verificationStatus === 'approved' || s.verificationStatus === 'edited'
  );

  const completionChecks = [
    Boolean(fullName.trim()),
    yearsOfExperience >= 0,
    Boolean(broadCategory.trim()),
    careerInterests.length > 0,
    verifiedSkills.length > 0,
  ];
  const completionPct = Math.round(
    (completionChecks.filter(Boolean).length / completionChecks.length) * 100
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await apiFetch<Profile>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName,
          yearsOfExperience: Number(yearsOfExperience),
          broadCategory,
          qualifications,
          careerInterests,
        }),
      });
      setProfile(updated);
      setUser(updated);
      toast.success('Profile saved');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">User Profile</h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Manage your career background, interests, and verified skills overview.
            </p>
          </div>
          <div className="glass-card px-4 py-2.5 flex items-center gap-3">
            <User className="w-4 h-4 text-[var(--accent-secondary)]" />
            <div className="text-xs">
              <span className="text-[var(--text-muted)]">Profile Completion: </span>
              <strong className="text-[var(--success)]">{completionPct}%</strong>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="glass-card p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Full Name</label>
              <input
                required
                className="input-field"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Email (Read-Only)</label>
              <input className="input-field opacity-70" value={profile.email} disabled />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Years of Experience</label>
              <input
                type="number"
                min={0}
                max={60}
                className="input-field"
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Primary Work Category</label>
              <input
                className="input-field"
                value={broadCategory}
                onChange={(e) => setBroadCategory(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">Career Interests</label>
            <div className="flex gap-2">
              <input
                className="input-field"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                placeholder="Add career interest"
              />
              <button
                type="button"
                onClick={() => {
                  if (!interestInput.trim()) return;
                  setCareerInterests((p) => [...p, interestInput.trim()]);
                  setInterestInput('');
                }}
                className="btn-secondary text-xs shrink-0"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {careerInterests.map((c, idx) => (
                <span
                  key={`${c}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-xs"
                >
                  {c}
                  <button
                    type="button"
                    onClick={() => setCareerInterests((p) => p.filter((_, i) => i !== idx))}
                    className="text-[var(--text-muted)] hover:text-[var(--danger)]"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">Qualifications</label>
            <div className="flex gap-2">
              <input
                className="input-field"
                value={qualInput}
                onChange={(e) => setQualInput(e.target.value)}
                placeholder="Add training or qualification"
              />
              <button
                type="button"
                onClick={() => {
                  if (!qualInput.trim()) return;
                  setQualifications((p) => [...p, qualInput.trim()]);
                  setQualInput('');
                }}
                className="btn-secondary text-xs shrink-0"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {qualifications.map((q, idx) => (
                <span
                  key={`${q}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-xs"
                >
                  {q}
                  <button
                    type="button"
                    onClick={() => setQualifications((p) => p.filter((_, i) => i !== idx))}
                    className="text-[var(--text-muted)] hover:text-[var(--danger)]"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>

        <section className="glass-card p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold">
            Verified Transferable Skills ({verifiedSkills.length})
          </h2>
          {verifiedSkills.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              Approve skills on the SkillDNA page to feature them here.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {verifiedSkills.map((sk) => (
                <span
                  key={sk.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--success-soft)] border border-[var(--success-border)] text-xs font-medium text-[var(--text-primary)]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)]" />
                  {sk.skillName}
                </span>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
