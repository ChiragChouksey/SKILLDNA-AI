import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Plus,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { apiFetch, ApiError } from '@/services/api';
import type { AIResponseMeta, ExperienceRecord, UserSkill } from '@/types';

const WORK_CATEGORIES = [
  'Operations & Logistics Management',
  'Administration & Personnel Coordination',
  'Information Technology & Communications',
  'Maintenance, Engineering & Technical Trades',
  'Training, Instruction & Safety',
  'Healthcare Support & Compliance',
  'Supply Chain & Inventory Operations',
];

const CAREER_INTERESTS = [
  'Operations Coordinator',
  'Logistics Coordinator',
  'Project Coordinator',
  'Supply Chain Associate',
  'Administrative Manager',
  'Training Coordinator',
  'IT Operations Analyst',
];

const EXAMPLE_PROMPTS = [
  'Coordinated teams, managed resources, organized schedules and supervised administrative operations.',
  'Planned daily logistics workflows, tracked equipment readiness, and mentored junior team members.',
  'Maintained communications systems, documented troubleshooting procedures, and coordinated cross-team schedules.',
];

export function ExperiencePage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [yearsOfExperience, setYearsOfExperience] = useState(6);
  const [previousRole, setPreviousRole] = useState('');
  const [broadCategory, setBroadCategory] = useState(WORK_CATEGORIES[0]);
  const [qualifications, setQualifications] = useState<string[]>([]);
  const [qualInput, setQualInput] = useState('');
  const [description, setDescription] = useState('');
  const [existingSkills, setExistingSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [editingSkillIdx, setEditingSkillIdx] = useState<number | null>(null);
  const [careerInterests, setCareerInterests] = useState<string[]>(['Operations Coordinator']);
  const [validationError, setValidationError] = useState('');
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    apiFetch<ExperienceRecord[]>('/api/experience')
      .then((records) => {
        if (records.length > 0) {
          const latest = records[0];
          setDraftId(latest.id);
          setYearsOfExperience(latest.yearsOfExperience);
          setPreviousRole(latest.previousRole);
          setBroadCategory(latest.broadCategory || WORK_CATEGORIES[0]);
          setQualifications(latest.qualifications);
          setDescription(latest.description);
          setExistingSkills(latest.existingSkills);
          setCareerInterests(
            latest.careerInterests.length > 0 ? latest.careerInterests : ['Operations Coordinator']
          );
        }
      })
      .catch(() => {});
  }, []);

  const addQualification = () => {
    const val = qualInput.trim();
    if (!val) return;
    if (!qualifications.includes(val)) setQualifications((p) => [...p, val]);
    setQualInput('');
  };

  const addOrUpdateSkill = () => {
    const val = skillInput.trim();
    if (!val) return;
    if (editingSkillIdx !== null) {
      setExistingSkills((prev) => prev.map((s, i) => (i === editingSkillIdx ? val : s)));
      setEditingSkillIdx(null);
    } else if (!existingSkills.includes(val)) {
      setExistingSkills((prev) => [...prev, val]);
    }
    setSkillInput('');
  };

  const toggleInterest = (item: string) => {
    setCareerInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const validateStep = (targetStep: number): boolean => {
    setValidationError('');
    if (targetStep === 1) {
      if (yearsOfExperience < 0 || yearsOfExperience > 60) {
        setValidationError('Years of experience must be between 0 and 60.');
        return false;
      }
      if (!broadCategory.trim()) {
        setValidationError('Please choose a broad work category.');
        return false;
      }
    }
    if (targetStep === 2) {
      if (description.trim().length < 20) {
        setValidationError('Please describe your responsibilities in at least 20 characters.');
        return false;
      }
    }
    if (targetStep === 4) {
      if (careerInterests.length === 0) {
        setValidationError('Please select at least one career interest.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(5, s + 1));
    }
  };

  const buildPayload = (status: 'draft' | 'analyzed') => ({
    yearsOfExperience: Number(yearsOfExperience),
    previousRole: previousRole.trim(),
    broadCategory,
    qualifications,
    description: description.trim(),
    existingSkills,
    careerInterests,
    status,
  });

  const handleSaveDraft = async () => {
    if (description.trim().length < 20) {
      setValidationError('Before saving a draft, enter at least 20 characters in Step 2.');
      setStep(2);
      return;
    }
    setIsSavingDraft(true);
    setValidationError('');
    try {
      if (draftId) {
        await apiFetch(`/api/experience/${draftId}`, {
          method: 'PUT',
          body: JSON.stringify(buildPayload('draft')),
        });
      } else {
        const created = await apiFetch<ExperienceRecord>('/api/experience', {
          method: 'POST',
          body: JSON.stringify(buildPayload('draft')),
        });
        setDraftId(created.id);
      }
      toast.success('Experience draft saved');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to save draft';
      setValidationError(msg);
      toast.error(msg);
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleAnalyze = async () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(4)) return;
    setIsAnalyzing(true);
    setValidationError('');
    try {
      const res = await apiFetch<{
        experience: ExperienceRecord;
        skills: UserSkill[];
        meta: AIResponseMeta;
      }>('/api/ai/analyze-experience', {
        method: 'POST',
        body: JSON.stringify(buildPayload('analyzed')),
      });
      setDraftId(res.experience.id);
      toast.success(
        res.meta.isSimulated
          ? `Demo analysis complete: ${res.skills.length} SkillDNA competencies mapped`
          : `SkillDNA analysis complete: ${res.skills.length} competencies mapped`
      );
      navigate('/skilldna');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Analysis failed';
      setValidationError(msg);
      toast.error(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Experience Intake</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Translate your non-sensitive background into an explainable SkillDNA profile.
          </p>
        </div>

        {/* Privacy Reminder */}
        <div className="rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] px-4 py-3.5 flex items-start gap-3 text-xs sm:text-sm text-[var(--text-secondary)]">
          <ShieldAlert className="w-5 h-5 text-[var(--accent-secondary)] shrink-0 mt-0.5" />
          <div>
            <strong className="text-[var(--accent-secondary)]">Privacy Reminder:</strong> Never enter classified,
            operational, deployment-related, or sensitive military information. Use general,
            non-sensitive descriptions of your work.
          </div>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-5 gap-2">
          {[
            '1. Background',
            '2. Description',
            '3. Skills',
            '4. Interests',
            '5. Review',
          ].map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (num < step || validateStep(step)) setStep(num);
                }}
                className={`py-2.5 px-2 rounded-xl text-xs font-medium border text-center transition ${
                  active
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                    : done
                      ? 'bg-[var(--success-soft)] border-[var(--success-border)] text-[var(--success)]'
                      : 'bg-[var(--bg-secondary)] border-[var(--border-color)] text-[var(--text-muted)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {validationError && (
          <div
            role="alert"
            className="rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-border)] px-4 py-3 text-xs text-[var(--danger)]"
          >
            {validationError}
          </div>
        )}

        <div className="glass-card p-6 sm:p-8 space-y-6">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-semibold">Step 1: Professional Background</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="exp-years" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Years of Experience
                  </label>
                  <input
                    id="exp-years"
                    type="number"
                    min={0}
                    max={60}
                    value={yearsOfExperience}
                    onChange={(e) => setYearsOfExperience(Number(e.target.value))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="exp-role" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Previous Role or Responsibility (Optional)
                  </label>
                  <input
                    id="exp-role"
                    type="text"
                    value={previousRole}
                    onChange={(e) => setPreviousRole(e.target.value)}
                    placeholder="e.g., Operations & Team Supervisor"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="exp-cat" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Broad Work Category
                </label>
                <select
                  id="exp-cat"
                  value={broadCategory}
                  onChange={(e) => setBroadCategory(e.target.value)}
                  className="input-field"
                >
                  {WORK_CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-[var(--bg-secondary)]">
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="exp-qual" className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Existing Professional Qualifications (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    id="exp-qual"
                    type="text"
                    value={qualInput}
                    onChange={(e) => setQualInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addQualification();
                      }
                    }}
                    placeholder="e.g., Team Supervision Training, Safety Compliance"
                    className="input-field"
                  />
                  <button type="button" onClick={addQualification} className="btn-secondary shrink-0">
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {qualifications.map((q) => (
                    <span
                      key={q}
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-xs text-[var(--text-primary)]"
                    >
                      {q}
                      <button
                        type="button"
                        onClick={() => setQualifications((p) => p.filter((x) => x !== q))}
                        className="text-[var(--text-muted)] hover:text-[var(--danger)]"
                        aria-label={`Remove ${q}`}
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-semibold">Step 2: Experience Description</h2>
              <label htmlFor="exp-desc" className="block text-sm text-[var(--text-muted)]">
                Describe your responsibilities and the work you performed using non-sensitive
                information.
              </label>
              <textarea
                id="exp-desc"
                rows={6}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Example: Coordinated teams, managed resources, planned daily operations, organized schedules, and supervised administrative activities."
                className="input-field leading-relaxed"
              />
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>{description.trim().length} characters (minimum 20)</span>
              </div>

              <div className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 space-y-2">
                <p className="text-xs font-semibold text-[var(--accent-secondary)]">
                  Helpful non-sensitive examples (click to use):
                </p>
                <div className="flex flex-col gap-2">
                  {EXAMPLE_PROMPTS.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setDescription(ex)}
                      className="text-left text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] p-2 rounded-lg hover:bg-[var(--bg-hover)] transition"
                    >
                      &ldquo;{ex}&rdquo;
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-semibold">Step 3: Existing Skills</h2>
              <p className="text-sm text-[var(--text-muted)]">
                Add any skills you already recognize so the SkillDNA Engine can integrate them.
              </p>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addOrUpdateSkill();
                    }
                  }}
                  placeholder="e.g., Team Coordination, Inventory Control, Scheduling"
                  className="input-field"
                  aria-label="Skill name"
                />
                <button type="button" onClick={addOrUpdateSkill} className="btn-primary shrink-0">
                  {editingSkillIdx !== null ? 'Update' : 'Add Skill'}
                </button>
              </div>

              {existingSkills.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] py-4">
                  No skills added yet (optional — AI can still discover skills from Step 2).
                </p>
              ) : (
                <div className="space-y-2">
                  {existingSkills.map((sk, idx) => (
                    <div
                      key={`${sk}-${idx}`}
                      className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]"
                    >
                      <span className="text-sm text-[var(--text-primary)]">{sk}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSkillInput(sk);
                            setEditingSkillIdx(idx);
                          }}
                          className="text-xs text-[var(--accent-secondary)] hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExistingSkills((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-[var(--text-muted)] hover:text-[var(--danger)] p-1"
                          aria-label={`Delete ${sk}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-semibold">Step 4: Career Interests</h2>
              <p className="text-sm text-[var(--text-muted)]">
                Select one or more civilian career families you would like to explore.
              </p>
              <div className="flex flex-wrap gap-2.5">
                {CAREER_INTERESTS.map((interest) => {
                  const selected = careerInterests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition ${
                        selected
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                          : 'bg-[var(--bg-secondary)] border-[var(--border-color)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {selected && <Check className="w-4 h-4 text-[var(--accent-secondary)]" />}
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 5 */}
          {step === 5 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-semibold">Step 5: Review & Submit</h2>
              <div className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-5 space-y-3 text-sm">
                <div>
                  <span className="text-xs text-[var(--text-muted)]">Background:</span>
                  <p className="text-[var(--text-primary)] font-medium">
                    {yearsOfExperience} years • {broadCategory}
                    {previousRole ? ` • ${previousRole}` : ''}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[var(--text-muted)]">Experience Summary:</span>
                  <p className="text-[var(--text-secondary)] mt-0.5">{description || 'Not provided'}</p>
                </div>
                <div>
                  <span className="text-xs text-[var(--text-muted)]">Existing Skills:</span>
                  <p className="text-[var(--text-secondary)]">
                    {existingSkills.length > 0 ? existingSkills.join(', ') : 'None listed'}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[var(--text-muted)]">Career Interests:</span>
                  <p className="text-[var(--accent-secondary)]">{careerInterests.join(', ')}</p>
                </div>
              </div>

              {isAnalyzing && (
                <div className="rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] p-4 flex items-center gap-3 text-sm text-[var(--text-primary)]">
                  <Loader2 className="w-5 h-5 text-[var(--accent-secondary)] animate-spin" />
                  <span>
                    SkillDNA Engine is mapping your experience into civilian competencies...
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="pt-4 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="btn-secondary"
                  disabled={isAnalyzing}
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isSavingDraft || isAnalyzing}
                className="btn-ghost border border-[var(--border-color)]"
              >
                <Save className="w-4 h-4" />
                {isSavingDraft ? 'Saving...' : 'Save Draft'}
              </button>
            </div>

            {step < 5 ? (
              <button type="button" onClick={handleNext} className="btn-primary">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="btn-primary"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Analyze Experience
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
