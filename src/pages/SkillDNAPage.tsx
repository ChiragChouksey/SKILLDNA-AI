import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Dna,
  Edit3,
  Info,
  LayoutGrid,
  Plus,
  Save,
  Trash2,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import {
  Accessible2DFallback,
  SkillDNANetwork3D,
} from '@/components/skilldna/SkillDNANetwork3D';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch, ApiError } from '@/services/api';
import type { UserSkill, VerificationStatus } from '@/types';

const SKILL_CATEGORIES = [
  'Leadership',
  'Operations',
  'Communication',
  'Logistics',
  'Planning',
  'Resource Management',
  'Technical',
];

export function SkillDNAPage() {
  const { user } = useAuth();
  const [skills, setSkills] = useState<UserSkill[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<UserSkill | null>(null);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('2d');
  const [loading, setLoading] = useState(true);

  // Edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCompetency, setEditCompetency] = useState('');
  const [editExplanation, setEditExplanation] = useState('');

  // Add modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Operations');
  const [newCompetency, setNewCompetency] = useState('');
  const [newExplanation, setNewExplanation] = useState('');
  const [newSupport, setNewSupport] = useState('');

  const loadSkills = async () => {
    try {
      const data = await apiFetch<UserSkill[]>('/api/skills');
      setSkills(data);
      if (data.length > 0) {
        setSelectedSkill((prev) => data.find((s) => s.id === prev?.id) || data[0]);
      } else {
        setSelectedSkill(null);
      }
    } catch {
      toast.error('Failed to load SkillDNA profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkills();
  }, []);

  const handleVerify = async (skillId: string, status: VerificationStatus) => {
    try {
      const updated = await apiFetch<UserSkill>(`/api/skills/${skillId}/verify`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      });
      setSkills((prev) => prev.map((s) => (s.id === skillId ? updated : s)));
      setSelectedSkill(updated);
      toast.success(`Skill marked as ${status}`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Update failed');
    }
  };

  const startEdit = (sk: UserSkill) => {
    setEditName(sk.skillName);
    setEditCompetency(sk.suggestedCivilianCompetency);
    setEditExplanation(sk.explanation);
    setIsEditing(true);
  };

  const saveEdit = async () => {
    if (!selectedSkill) return;
    try {
      const updated = await apiFetch<UserSkill>(`/api/skills/${selectedSkill.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          skillName: editName,
          suggestedCivilianCompetency: editCompetency,
          explanation: editExplanation,
        }),
      });
      setSkills((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      setSelectedSkill(updated);
      setIsEditing(false);
      toast.success('Skill description updated and saved');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to save skill edit');
    }
  };

  const handleAddMissingSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await apiFetch<UserSkill>('/api/skills', {
        method: 'POST',
        body: JSON.stringify({
          skillName: newName,
          category: newCategory,
          suggestedCivilianCompetency: newCompetency || newName,
          explanation: newExplanation,
          supportingExperience: newSupport || 'User-verified professional experience',
          confidenceLevel: 90,
        }),
      });
      setSkills((prev) => [created, ...prev]);
      setSelectedSkill(created);
      setShowAddModal(false);
      setNewName('');
      setNewCompetency('');
      setNewExplanation('');
      setNewSupport('');
      toast.success('Added verified skill to your SkillDNA');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to add skill');
    }
  };

  const handleDeleteSkill = async (id: string) => {
    try {
      await apiFetch(`/api/skills/${id}`, { method: 'DELETE' });
      const remaining = skills.filter((s) => s.id !== id);
      setSkills(remaining);
      setSelectedSkill(remaining[0] || null);
      toast.success('Skill removed');
    } catch {
      toast.error('Failed to remove skill');
    }
  };

  const handleSaveProfileVerification = async () => {
    const pending = skills.filter((s) => s.verificationStatus === 'pending');
    if (pending.length === 0) {
      toast.success('All active skills are already reviewed and saved.');
      return;
    }
    try {
      const updates = await Promise.all(
        pending.map((sk) =>
          apiFetch<UserSkill>(`/api/skills/${sk.id}/verify`, {
            method: 'POST',
            body: JSON.stringify({ status: 'approved' }),
          })
        )
      );
      setSkills((prev) =>
        prev.map((s) => updates.find((u) => u.id === s.id) || s)
      );
      toast.success('Verified SkillDNA profile saved');
    } catch {
      toast.error('Could not approve all pending skills');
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            Interactive SkillDNA Profile
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Inspect, edit, and verify transferable civilian competencies discovered from your
            experience.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setViewMode((v) => (v === '3d' ? '2d' : '3d'))}
            className="btn-secondary px-3.5 py-2 text-xs"
          >
            <LayoutGrid className="w-4 h-4" />
            {viewMode === '3d' ? 'Show 2D view' : 'Show 3D view'}
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="btn-secondary px-3.5 py-2 text-xs"
          >
            <Plus className="w-4 h-4" /> Add Missing Skill
          </button>
          {skills.length > 0 && (
            <button
              type="button"
              onClick={handleSaveProfileVerification}
              className="btn-primary px-4 py-2 text-xs"
            >
              <Save className="w-4 h-4" /> Save Verified Profile
            </button>
          )}
        </div>
      </div>

      {/* Confidence Score Disclaimer */}
      <div className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] px-4 py-3 text-xs text-[var(--text-muted)] flex items-center gap-2.5">
        <Info className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
        <span>
          Confidence percentages represent <strong className="text-[var(--text-primary)]">model estimates</strong>{' '}
          based on your text narrative—not formal certifications or verified qualifications. Review
          and approve each skill below.
        </span>
      </div>

      {skills.length === 0 ? (
        <EmptyState
          icon={Dna}
          title="Your SkillDNA Network Is Empty"
          description="Complete the guided Experience Intake to analyze your background and build your interactive skill map."
          actionLabel="Start Experience Intake"
          actionTo="/experience"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Network Panel */}
          <div className="lg:col-span-7 space-y-4">
            {viewMode === '3d' ? (
              <SkillDNANetwork3D
                skills={skills}
                selectedId={selectedSkill?.id || null}
                onSelect={(sk) => {
                  setSelectedSkill(sk);
                  setIsEditing(false);
                }}
                userName={user?.fullName || 'Veteran'}
              />
            ) : (
              <Accessible2DFallback
                skills={skills}
                selectedId={selectedSkill?.id || null}
                onSelect={(sk) => {
                  setSelectedSkill(sk);
                  setIsEditing(false);
                }}
                userName={user?.fullName || 'Veteran'}
              />
            )}

            {/* All Skills List */}
            <div className="glass-card p-5 space-y-3">
              <h2 className="font-display text-base font-semibold">
                All Discovered & Added Skills ({skills.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {skills.map((sk) => (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => {
                      setSelectedSkill(sk);
                      setIsEditing(false);
                    }}
                    className={`text-left p-3 rounded-xl border transition flex items-center justify-between gap-2 ${
                      selectedSkill?.id === sk.id
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-secondary)] border-[var(--border-color)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">{sk.skillName}</p>
                      <p className="text-[11px] text-[var(--text-muted)] capitalize">
                        {sk.category} • {sk.verificationStatus}
                      </p>
                    </div>
                    <span className="text-xs font-mono text-[var(--accent-secondary)] shrink-0">
                      {sk.confidenceLevel}%
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Detail Inspection Panel */}
          <div className="lg:col-span-5">
            {selectedSkill ? (
              <div className="glass-card p-6 space-y-5 sticky top-20">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                      {selectedSkill.category}
                    </span>
                    <h2 className="font-display text-xl font-bold text-[var(--text-primary)] mt-0.5">
                      {selectedSkill.skillName}
                    </h2>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize ${
                      selectedSkill.verificationStatus === 'approved' ||
                      selectedSkill.verificationStatus === 'edited'
                        ? 'bg-[var(--success-soft)] text-[var(--success)] border border-[var(--success-border)]'
                        : selectedSkill.verificationStatus === 'rejected'
                          ? 'bg-[var(--danger-soft)] text-[var(--danger)] border border-[var(--danger-border)]'
                          : 'bg-[var(--warning-soft)] text-[var(--warning)] border border-[var(--warning-border)]'
                    }`}
                  >
                    {selectedSkill.verificationStatus}
                  </span>
                </div>

                {isEditing ? (
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-[var(--text-muted)] block mb-1">Skill Name</label>
                      <input
                        className="input-field"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[var(--text-muted)] block mb-1">
                        Civilian Competency Mapping
                      </label>
                      <input
                        className="input-field"
                        value={editCompetency}
                        onChange={(e) => setEditCompetency(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[var(--text-muted)] block mb-1">Explanation</label>
                      <textarea
                        rows={3}
                        className="input-field"
                        value={editExplanation}
                        onChange={(e) => setEditExplanation(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={saveEdit} className="btn-primary text-xs">
                        Save Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="btn-secondary text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 space-y-2">
                      <p className="text-xs text-[var(--text-muted)]">Suggested Civilian Competency</p>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {selectedSkill.suggestedCivilianCompetency}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-medium text-[var(--text-muted)]">AI Explanation</p>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {selectedSkill.explanation}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-medium text-[var(--text-muted)]">Supporting Experience</p>
                      <p className="text-xs text-[var(--text-muted)] bg-[var(--bg-secondary)] rounded-xl p-3 border border-[var(--border-color)]">
                        {selectedSkill.supportingExperience}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--text-muted)]">Model Confidence Estimate</span>
                      <span className="font-mono font-semibold text-[var(--accent-secondary)]">
                        {selectedSkill.confidenceLevel}%
                      </span>
                    </div>

                    <div className="pt-3 border-t border-[var(--border-color)] flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleVerify(selectedSkill.id, 'approved')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--success-soft)] border border-[var(--success-border)] text-xs font-semibold text-[var(--success)] hover:bg-[var(--success)]/30 transition"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVerify(selectedSkill.id, 'rejected')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-border)] text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)] transition"
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(selectedSkill)}
                        className="btn-secondary px-3.5 py-2 text-xs"
                      >
                        <Edit3 className="w-4 h-4" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(selectedSkill.id)}
                        className="btn-ghost px-3 py-2 text-xs text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                        aria-label="Delete skill"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Add Missing Skill Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleAddMissingSkill}
            className="glass-card w-full max-w-md p-6 space-y-4 border-[var(--border-color)]"
          >
            <h3 className="font-display text-lg font-semibold">Add Missing Transferable Skill</h3>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Skill Name</label>
              <input
                required
                className="input-field"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Vendor Coordination"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Category</label>
              <select
                className="input-field"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-[var(--bg-secondary)]">
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Civilian Competency</label>
              <input
                className="input-field"
                value={newCompetency}
                onChange={(e) => setNewCompetency(e.target.value)}
                placeholder="e.g., Supplier & Partner Management"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Explanation</label>
              <textarea
                required
                rows={3}
                className="input-field"
                value={newExplanation}
                onChange={(e) => setNewExplanation(e.target.value)}
                placeholder="Briefly describe how you applied this skill."
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">
                Supporting Non-Sensitive Experience
              </label>
              <input
                className="input-field"
                value={newSupport}
                onChange={(e) => setNewSupport(e.target.value)}
                placeholder="e.g., Coordinated equipment maintenance timelines"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="btn-secondary text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary text-xs">
                Add Skill
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
