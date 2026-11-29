import { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  Download,
  FileText,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch, ApiError } from '@/services/api';
import type { AIResponseMeta, ResumeContent, ResumeRecord, ResumeTemplate } from '@/types';

function emptyResumeContent(fullName: string, email: string): ResumeContent {
  return {
    personalInfo: {
      fullName,
      email,
      phone: '',
      location: '',
      linkedin: '',
      targetTitle: 'Operations Coordinator',
    },
    professionalSummary: '',
    transferableSkills: [],
    workExperience: [
      {
        id: 'exp-1',
        role: 'Operations & Team Supervisor',
        organization: 'Prior Service / Organization',
        period: '2018 – 2026',
        bullets: ['Coordinated team operations and daily workflow schedules.'],
      },
    ],
    education: [],
    certifications: [],
    achievements: [],
  };
}

export function ResumeBuilderPage() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [title, setTitle] = useState('Civilian Transition Resume');
  const [template, setTemplate] = useState<ResumeTemplate>('modern-executive');
  const [content, setContent] = useState<ResumeContent>(() =>
    emptyResumeContent(user?.fullName || '', user?.email || '')
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [skillInput, setSkillInput] = useState('');
  const [certInput, setCertInput] = useState('');
  const [achInput, setAchInput] = useState('');

  useEffect(() => {
    apiFetch<ResumeRecord[]>('/api/resumes')
      .then((list) => {
        setResumes(list);
        if (list.length > 0) {
          const first = list[0];
          setActiveId(first.id);
          setTitle(first.title);
          setTemplate(first.template);
          setContent(first.content);
        }
      })
      .catch(() => toast.error('Failed to load saved resumes'))
      .finally(() => setLoading(false));
  }, []);

  const loadResume = (rec: ResumeRecord) => {
    setActiveId(rec.id);
    setTitle(rec.title);
    setTemplate(rec.template);
    setContent(rec.content);
  };

  const handleNewDraft = () => {
    setActiveId(null);
    setTitle(`Resume Draft (${new Date().toLocaleDateString()})`);
    setTemplate('modern-executive');
    setContent(emptyResumeContent(user?.fullName || '', user?.email || ''));
  };

  const handleGenerateWithAI = async () => {
    setGenerating(true);
    try {
      const res = await apiFetch<{ content: ResumeContent; meta: AIResponseMeta }>(
        '/api/ai/generate-resume',
        {
          method: 'POST',
          body: JSON.stringify({
            targetTitle: content.personalInfo.targetTitle || 'Operations Coordinator',
            previousRole: content.workExperience[0]?.role || 'Operations & Team Supervisor',
          }),
        }
      );
      setContent((prev) => ({
        ...res.content,
        personalInfo: {
          ...res.content.personalInfo,
          phone: prev.personalInfo.phone,
          location: prev.personalInfo.location,
          linkedin: prev.personalInfo.linkedin,
        },
        education: prev.education,
        achievements: prev.achievements,
      }));
      toast.success('Draft generated strictly from your verified profile. Review and edit freely.');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to generate resume draft');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const sanitizedContent: ResumeContent = {
      ...content,
      transferableSkills: content.transferableSkills.map((s) => s.trim()).filter(Boolean),
      workExperience: content.workExperience
        .filter((exp) => exp.role.trim() || exp.organization.trim())
        .map((exp) => ({
          ...exp,
          role: exp.role.trim() || 'Role',
          organization: exp.organization.trim() || 'Organization',
          period: exp.period.trim() || 'Present',
          bullets: exp.bullets.map((b) => b.trim()).filter(Boolean),
        })),
      education: content.education.filter((ed) => ed.degree.trim() && ed.institution.trim()),
      certifications: content.certifications.map((c) => c.trim()).filter(Boolean),
      achievements: content.achievements.map((a) => a.trim()).filter(Boolean),
    };
    try {
      if (activeId) {
        const updated = await apiFetch<ResumeRecord>(`/api/resumes/${activeId}`, {
          method: 'PUT',
          body: JSON.stringify({ title, template, content: sanitizedContent }),
        });
        setResumes((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        setContent(updated.content);
        toast.success('Resume updated');
      } else {
        const created = await apiFetch<ResumeRecord>('/api/resumes', {
          method: 'POST',
          body: JSON.stringify({ title, template, content: sanitizedContent }),
        });
        setResumes((prev) => [created, ...prev]);
        setActiveId(created.id);
        setContent(created.content);
        toast.success('Resume saved');
      }
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to save resume');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/api/resumes/${deleteTarget}`, { method: 'DELETE' });
      const remaining = resumes.filter((r) => r.id !== deleteTarget);
      setResumes(remaining);
      if (activeId === deleteTarget) {
        if (remaining.length > 0) loadResume(remaining[0]);
        else handleNewDraft();
      }
      setDeleteTarget(null);
      toast.success('Resume deleted');
    } catch {
      toast.error('Failed to delete resume');
    }
  };

  const handleExportPDF = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'letter' });
    const margin = 48;
    const maxWidth = 516;
    let y = 52;

    const addLine = (text: string, size = 10, bold = false, color: [number, number, number] = [30, 41, 59]) => {
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setFontSize(size);
      doc.setTextColor(...color);
      const lines = doc.splitTextToSize(text, maxWidth) as string[];
      for (const line of lines) {
        if (y > 740) {
          doc.addPage();
          y = 52;
        }
        doc.text(line, margin, y);
        y += size + 5;
      }
    };

    addLine(content.personalInfo.fullName || 'Candidate Name', 20, true, [15, 23, 42]);
    if (content.personalInfo.targetTitle) {
      addLine(content.personalInfo.targetTitle, 12, true, [37, 99, 235]);
    }
    const contactLine = [
      content.personalInfo.email,
      content.personalInfo.phone,
      content.personalInfo.location,
      content.personalInfo.linkedin,
    ]
      .filter(Boolean)
      .join('  |  ');
    if (contactLine) addLine(contactLine, 9, false, [71, 85, 105]);
    y += 8;

    if (content.professionalSummary) {
      addLine('PROFESSIONAL SUMMARY', 11, true, [15, 23, 42]);
      addLine(content.professionalSummary, 10);
      y += 6;
    }

    if (content.transferableSkills.length > 0) {
      addLine('TRANSFERABLE SKILLS', 11, true, [15, 23, 42]);
      addLine(content.transferableSkills.join('  •  '), 10);
      y += 6;
    }

    if (content.workExperience.length > 0) {
      addLine('EXPERIENCE', 11, true, [15, 23, 42]);
      for (const exp of content.workExperience) {
        addLine(`${exp.role} — ${exp.organization} (${exp.period})`, 10, true);
        for (const b of exp.bullets.filter(Boolean)) {
          addLine(`• ${b}`, 10);
        }
        y += 4;
      }
    }

    if (content.education.length > 0) {
      addLine('EDUCATION', 11, true, [15, 23, 42]);
      for (const ed of content.education) {
        addLine(`${ed.degree} — ${ed.institution} (${ed.year})`, 10);
      }
      y += 4;
    }

    if (content.certifications.length > 0) {
      addLine('CERTIFICATIONS & TRAINING', 11, true, [15, 23, 42]);
      addLine(content.certifications.join('  •  '), 10);
      y += 4;
    }

    if (content.achievements.length > 0) {
      addLine('ACHIEVEMENTS', 11, true, [15, 23, 42]);
      for (const a of content.achievements) addLine(`• ${a}`, 10);
    }

    const safeFile = (title || 'skilldna-resume').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    doc.save(`${safeFile}.pdf`);
    toast.success('Resume exported as PDF');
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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Civilian Resume Builder</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Translate verified skills into civilian resumes. AI drafts never invent credentials.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={handleNewDraft} className="btn-secondary text-xs">
            <Plus className="w-4 h-4" /> New Resume
          </button>
          <button
            type="button"
            onClick={handleGenerateWithAI}
            disabled={generating}
            className="btn-secondary text-xs border-[var(--accent-border)] text-[var(--accent-secondary)]"
          >
            <Sparkles className="w-4 h-4" />
            {generating ? 'Generating...' : 'AI Draft from Verified Skills'}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn-primary text-xs"
          >
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Resume'}
          </button>
          <button type="button" onClick={handleExportPDF} className="btn-secondary text-xs">
            <Download className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      {/* Saved Resumes Bar */}
      {resumes.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[var(--text-muted)]">Saved Resumes:</span>
          {resumes.map((r) => (
            <div
              key={r.id}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs border ${
                activeId === r.id
                  ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'bg-[var(--bg-secondary)] border-[var(--border-color)] text-[var(--text-muted)]'
              }`}
            >
              <button type="button" onClick={() => loadResume(r)} className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
                <span>{r.title}</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(r.id)}
                className="hover:text-[var(--danger)]"
                aria-label={`Delete ${r.title}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Editor Pane */}
        <div className="xl:col-span-6 space-y-5">
          <div className="glass-card p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[var(--text-muted)] block mb-1">Resume Title</label>
                <input
                  className="input-field"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-[var(--text-muted)] block mb-1">Template Style</label>
                <select
                  className="input-field"
                  value={template}
                  onChange={(e) => setTemplate(e.target.value as ResumeTemplate)}
                >
                  <option value="modern-executive" className="bg-[var(--bg-secondary)]">
                    Modern Executive
                  </option>
                  <option value="clean-ats" className="bg-[var(--bg-secondary)]">
                    Clean ATS Standard
                  </option>
                  <option value="technical-ops" className="bg-[var(--bg-secondary)]">
                    Technical Operations
                  </option>
                </select>
              </div>
            </div>

            <h3 className="font-display text-sm font-semibold text-[var(--accent-secondary)] pt-2">
              Personal Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                className="input-field"
                placeholder="Full Name"
                value={content.personalInfo.fullName}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    personalInfo: { ...p.personalInfo, fullName: e.target.value },
                  }))
                }
              />
              <input
                className="input-field"
                placeholder="Target Civilian Title"
                value={content.personalInfo.targetTitle}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    personalInfo: { ...p.personalInfo, targetTitle: e.target.value },
                  }))
                }
              />
              <input
                className="input-field"
                placeholder="Email"
                value={content.personalInfo.email}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    personalInfo: { ...p.personalInfo, email: e.target.value },
                  }))
                }
              />
              <input
                className="input-field"
                placeholder="Phone"
                value={content.personalInfo.phone}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    personalInfo: { ...p.personalInfo, phone: e.target.value },
                  }))
                }
              />
              <input
                className="input-field"
                placeholder="City, State"
                value={content.personalInfo.location}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    personalInfo: { ...p.personalInfo, location: e.target.value },
                  }))
                }
              />
              <input
                className="input-field"
                placeholder="LinkedIn URL"
                value={content.personalInfo.linkedin}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    personalInfo: { ...p.personalInfo, linkedin: e.target.value },
                  }))
                }
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[var(--accent-secondary)] block mb-1.5">
                Professional Summary
              </label>
              <textarea
                rows={4}
                className="input-field"
                value={content.professionalSummary}
                onChange={(e) =>
                  setContent((p) => ({ ...p, professionalSummary: e.target.value }))
                }
                placeholder="Civilian-friendly summary of your strengths and transition goal..."
              />
            </div>

            {/* Transferable Skills */}
            <div>
              <label className="text-xs font-semibold text-[var(--accent-secondary)] block mb-1.5">
                Transferable Skills
              </label>
              <div className="flex gap-2">
                <input
                  className="input-field"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  placeholder="Add transferable skill"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!skillInput.trim()) return;
                    setContent((p) => ({
                      ...p,
                      transferableSkills: [...p.transferableSkills, skillInput.trim()],
                    }));
                    setSkillInput('');
                  }}
                  className="btn-secondary text-xs shrink-0"
                >
                  Add
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {content.transferableSkills.map((s, idx) => (
                  <span
                    key={`${s}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-xs"
                  >
                    {s}
                    <button
                      type="button"
                      onClick={() =>
                        setContent((p) => ({
                          ...p,
                          transferableSkills: p.transferableSkills.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-[var(--text-muted)] hover:text-[var(--danger)]"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Work Experience */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--accent-secondary)]">Work Experience</span>
                <button
                  type="button"
                  onClick={() =>
                    setContent((p) => ({
                      ...p,
                      workExperience: [
                        ...p.workExperience,
                        {
                          id: `exp-${Date.now()}`,
                          role: 'Role Title',
                          organization: 'Organization',
                          period: '2020 – 2024',
                          bullets: ['Key operational achievement'],
                        },
                      ],
                    }))
                  }
                  className="text-xs text-[var(--accent-secondary)] hover:underline"
                >
                  + Add Experience
                </button>
              </div>

              {content.workExperience.map((exp, expIdx) => (
                <div
                  key={exp.id}
                  className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      className="input-field py-1.5 text-xs"
                      value={exp.role}
                      placeholder="Role"
                      onChange={(e) =>
                        setContent((p) => ({
                          ...p,
                          workExperience: p.workExperience.map((item, i) =>
                            i === expIdx ? { ...item, role: e.target.value } : item
                          ),
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setContent((p) => ({
                          ...p,
                          workExperience: p.workExperience.filter((_, i) => i !== expIdx),
                        }))
                      }
                      className="text-[var(--danger)] p-1"
                      aria-label="Remove experience entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      className="input-field py-1.5 text-xs"
                      value={exp.organization}
                      placeholder="Organization"
                      onChange={(e) =>
                        setContent((p) => ({
                          ...p,
                          workExperience: p.workExperience.map((item, i) =>
                            i === expIdx ? { ...item, organization: e.target.value } : item
                          ),
                        }))
                      }
                    />
                    <input
                      className="input-field py-1.5 text-xs"
                      value={exp.period}
                      placeholder="Period"
                      onChange={(e) =>
                        setContent((p) => ({
                          ...p,
                          workExperience: p.workExperience.map((item, i) =>
                            i === expIdx ? { ...item, period: e.target.value } : item
                          ),
                        }))
                      }
                    />
                  </div>
                  <label className="block text-[11px] text-[var(--text-muted)]">
                    Bullet Points (one per line)
                  </label>
                  <textarea
                    rows={3}
                    className="input-field py-1.5 text-xs"
                    value={exp.bullets.join('\n')}
                    onChange={(e) =>
                      setContent((p) => ({
                        ...p,
                        workExperience: p.workExperience.map((item, i) =>
                          i === expIdx ? { ...item, bullets: e.target.value.split('\n') } : item
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>

            {/* Education */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--accent-secondary)]">Education</span>
                <button
                  type="button"
                  onClick={() =>
                    setContent((p) => ({
                      ...p,
                      education: [
                        ...p.education,
                        { id: `edu-${Date.now()}`, degree: '', institution: '', year: '' },
                      ],
                    }))
                  }
                  className="text-xs text-[var(--accent-secondary)] hover:underline"
                >
                  + Add Education
                </button>
              </div>
              {content.education.map((ed, idx) => (
                <div key={ed.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    className="input-field py-1.5 text-xs col-span-5"
                    placeholder="Degree / Program"
                    value={ed.degree}
                    onChange={(e) =>
                      setContent((p) => ({
                        ...p,
                        education: p.education.map((x, i) =>
                          i === idx ? { ...x, degree: e.target.value } : x
                        ),
                      }))
                    }
                  />
                  <input
                    className="input-field py-1.5 text-xs col-span-4"
                    placeholder="Institution"
                    value={ed.institution}
                    onChange={(e) =>
                      setContent((p) => ({
                        ...p,
                        education: p.education.map((x, i) =>
                          i === idx ? { ...x, institution: e.target.value } : x
                        ),
                      }))
                    }
                  />
                  <input
                    className="input-field py-1.5 text-xs col-span-2"
                    placeholder="Year"
                    value={ed.year}
                    onChange={(e) =>
                      setContent((p) => ({
                        ...p,
                        education: p.education.map((x, i) =>
                          i === idx ? { ...x, year: e.target.value } : x
                        ),
                      }))
                    }
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setContent((p) => ({
                        ...p,
                        education: p.education.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-[var(--danger)] col-span-1 flex justify-center"
                    aria-label="Remove education"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>

            {/* Certifications & Achievements */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[var(--accent-secondary)] block mb-1">
                  Certifications
                </label>
                <div className="flex gap-1.5">
                  <input
                    className="input-field py-1.5 text-xs"
                    value={certInput}
                    onChange={(e) => setCertInput(e.target.value)}
                    placeholder="Add certification"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!certInput.trim()) return;
                      setContent((p) => ({
                        ...p,
                        certifications: [...p.certifications, certInput.trim()],
                      }));
                      setCertInput('');
                    }}
                    className="btn-secondary px-2.5 py-1.5 text-xs"
                  >
                    +
                  </button>
                </div>
                <ul className="mt-2 space-y-1 text-xs text-[var(--text-muted)]">
                  {content.certifications.map((c, idx) => (
                    <li key={`${c}-${idx}`} className="flex items-center justify-between">
                      <span>{c}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setContent((p) => ({
                            ...p,
                            certifications: p.certifications.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-[var(--danger)]"
                      >
                        &times;
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--accent-secondary)] block mb-1">
                  Achievements
                </label>
                <div className="flex gap-1.5">
                  <input
                    className="input-field py-1.5 text-xs"
                    value={achInput}
                    onChange={(e) => setAchInput(e.target.value)}
                    placeholder="Add achievement"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!achInput.trim()) return;
                      setContent((p) => ({
                        ...p,
                        achievements: [...p.achievements, achInput.trim()],
                      }));
                      setAchInput('');
                    }}
                    className="btn-secondary px-2.5 py-1.5 text-xs"
                  >
                    +
                  </button>
                </div>
                <ul className="mt-2 space-y-1 text-xs text-[var(--text-muted)]">
                  {content.achievements.map((a, idx) => (
                    <li key={`${a}-${idx}`} className="flex items-center justify-between gap-2">
                      <span className="truncate">{a}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setContent((p) => ({
                            ...p,
                            achievements: p.achievements.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-[var(--danger)] shrink-0"
                      >
                        &times;
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Live Preview Pane */}
        <div className="xl:col-span-6">
          <div
            className={`rounded-2xl bg-white text-slate-900 p-8 shadow-2xl space-y-5 sticky top-20 ${
              template === 'clean-ats' ? 'font-sans' : template === 'technical-ops' ? 'border-t-8 border-cyan-500' : 'border-l-8 border-blue-600'
            }`}
          >
            <header className="border-b border-slate-200 pb-4">
              <h2 className="text-2xl font-bold text-slate-900">
                {content.personalInfo.fullName || 'Your Name'}
              </h2>
              <p className="text-sm font-semibold text-blue-700 mt-0.5">
                {content.personalInfo.targetTitle}
              </p>
              <p className="text-xs text-slate-600 mt-1.5">
                {[
                  content.personalInfo.email,
                  content.personalInfo.phone,
                  content.personalInfo.location,
                  content.personalInfo.linkedin,
                ]
                  .filter(Boolean)
                  .join(' • ')}
              </p>
            </header>

            {content.professionalSummary && (
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Professional Summary
                </h3>
                <p className="text-xs leading-relaxed text-slate-700">
                  {content.professionalSummary}
                </p>
              </section>
            )}

            {content.transferableSkills.length > 0 && (
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Core Transferable Skills
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {content.transferableSkills.map((sk, idx) => (
                    <span
                      key={`${sk}-${idx}`}
                      className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 text-[11px] font-medium"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {content.workExperience.length > 0 && (
              <section className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Experience
                </h3>
                {content.workExperience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900">
                        {exp.role} — <span className="font-normal">{exp.organization}</span>
                      </p>
                      <span className="text-[11px] text-slate-500 shrink-0">{exp.period}</span>
                    </div>
                    <ul className="list-disc pl-4 mt-1 space-y-0.5 text-xs text-slate-700">
                      {exp.bullets.filter(Boolean).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>
            )}

            {content.education.length > 0 && (
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Education
                </h3>
                {content.education.map((ed) => (
                  <p key={ed.id} className="text-xs text-slate-700">
                    <strong>{ed.degree}</strong> — {ed.institution} ({ed.year})
                  </p>
                ))}
              </section>
            )}

            {content.certifications.length > 0 && (
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Certifications & Training
                </h3>
                <p className="text-xs text-slate-700">{content.certifications.join(' • ')}</p>
              </section>
            )}

            {content.achievements.length > 0 && (
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Achievements
                </h3>
                <ul className="list-disc pl-4 space-y-0.5 text-xs text-slate-700">
                  {content.achievements.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Saved Resume?"
        description="This action permanently removes the selected resume draft."
        confirmLabel="Delete Resume"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
