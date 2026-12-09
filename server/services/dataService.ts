import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { getSupabaseAdmin, getSupabaseForUser } from '../config/supabase.js';
import { demoStore } from './demoStore.js';
import type {
  CareerMatch,
  ContactSubmission,
  ExperienceRecord,
  LearningRoadmap,
  Mentor,
  MentorshipRequest,
  NotificationItem,
  Opportunity,
  Profile,
  ReportedContent,
  ResumeRecord,
  RoadmapItem,
  SkillGapReport,
  UserSkill,
} from '../types/domain.js';
import { AppError } from '../middleware/errorHandler.js';

function nowIso(): string {
  return new Date().toISOString();
}

export async function getProfileById(userId: string, accessToken?: string): Promise<Profile | null> {
  if (env.isDemoMode) {
    return demoStore.profiles.get(userId) || null;
  }
  const sb = accessToken ? getSupabaseForUser(accessToken) : getSupabaseAdmin();
  if (!sb) return null;
  const { data, error } = await sb.from('profiles').select('*').eq('id', userId).single();
  if (error || !data) return null;
  return mapProfileRow(data);
}

function mapProfileRow(row: Record<string, unknown>): Profile {
  return {
    id: String(row.id),
    email: String(row.email),
    fullName: String(row.full_name),
    role: (row.role as 'user' | 'admin') || 'user',
    yearsOfExperience: Number(row.years_of_experience || 0),
    broadCategory: String(row.broad_category || ''),
    careerInterests: (row.career_interests as string[]) || [],
    qualifications: (row.qualifications as string[]) || [],
    preferredCareerId: (row.preferred_career_id as string) || null,
    notificationPreferences: (row.notification_preferences as Profile['notificationPreferences']) || {
      emailUpdates: true,
      roadmapReminders: true,
      mentorAlerts: true,
    },
    privacySettings: (row.privacy_settings as Profile['privacySettings']) || {
      profileDiscoverable: false,
      shareAnalytics: false,
    },
    isDemo: Boolean(row.is_demo),
    deletionRequestedAt: (row.deletion_requested_at as string) || null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function updateProfileForUser(
  userId: string,
  updates: Partial<Profile>,
  accessToken?: string
): Promise<Profile> {
  if (env.isDemoMode) {
    const existing = demoStore.profiles.get(userId);
    if (!existing) throw new AppError(404, 'Profile not found', 'NOT_FOUND');
    const updated: Profile = {
      ...existing,
      ...updates,
      role: existing.role, // never allow self-escalation
      updatedAt: nowIso(),
    };
    demoStore.profiles.set(userId, updated);
    return updated;
  }
  const sb = accessToken ? getSupabaseForUser(accessToken) : getSupabaseAdmin();
  if (!sb) throw new AppError(500, 'Database unavailable', 'DB_ERROR');
  const payload: Record<string, unknown> = {};
  if (updates.fullName !== undefined) payload.full_name = updates.fullName;
  if (updates.yearsOfExperience !== undefined) payload.years_of_experience = updates.yearsOfExperience;
  if (updates.broadCategory !== undefined) payload.broad_category = updates.broadCategory;
  if (updates.careerInterests !== undefined) payload.career_interests = updates.careerInterests;
  if (updates.qualifications !== undefined) payload.qualifications = updates.qualifications;
  if (updates.preferredCareerId !== undefined) payload.preferred_career_id = updates.preferredCareerId;
  if (updates.notificationPreferences !== undefined) payload.notification_preferences = updates.notificationPreferences;
  if (updates.privacySettings !== undefined) payload.privacy_settings = updates.privacySettings;
  if (updates.deletionRequestedAt !== undefined) payload.deletion_requested_at = updates.deletionRequestedAt;

  const { data, error } = await sb.from('profiles').update(payload).eq('id', userId).select('*').single();
  if (error || !data) throw new AppError(400, error?.message || 'Failed to update profile', 'DB_ERROR');
  return mapProfileRow(data);
}

export async function listExperiencesForUser(userId: string, accessToken?: string): Promise<ExperienceRecord[]> {
  if (env.isDemoMode) {
    return Array.from(demoStore.experiences.values())
      .filter((e) => e.userId === userId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  const sb = accessToken ? getSupabaseForUser(accessToken) : getSupabaseAdmin();
  if (!sb) return [];
  const { data } = await sb.from('experiences').select('*').eq('user_id', userId).order('updated_at', { ascending: false });
  return (data || []).map((r) => ({
    id: r.id,
    userId: r.user_id,
    yearsOfExperience: r.years_of_experience,
    previousRole: r.previous_role || '',
    broadCategory: r.broad_category,
    qualifications: r.qualifications || [],
    description: r.description,
    existingSkills: r.existing_skills || [],
    careerInterests: r.career_interests || [],
    status: r.status,
    analyzedAt: r.analyzed_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export async function createExperienceForUser(
  userId: string,
  input: Omit<ExperienceRecord, 'id' | 'userId' | 'analyzedAt' | 'createdAt' | 'updatedAt'>,
  accessToken?: string
): Promise<ExperienceRecord> {
  const now = nowIso();
  if (env.isDemoMode) {
    const rec: ExperienceRecord = {
      id: crypto.randomUUID(),
      userId,
      ...input,
      analyzedAt: input.status === 'analyzed' ? now : null,
      createdAt: now,
      updatedAt: now,
    };
    demoStore.experiences.set(rec.id, rec);
    return rec;
  }
  const sb = accessToken ? getSupabaseForUser(accessToken) : getSupabaseAdmin();
  if (!sb) throw new AppError(500, 'Database unavailable', 'DB_ERROR');
  const { data, error } = await sb
    .from('experiences')
    .insert({
      user_id: userId,
      years_of_experience: input.yearsOfExperience,
      previous_role: input.previousRole,
      broad_category: input.broadCategory,
      qualifications: input.qualifications,
      description: input.description,
      existing_skills: input.existingSkills,
      career_interests: input.careerInterests,
      status: input.status,
      analyzed_at: input.status === 'analyzed' ? now : null,
    })
    .select('*')
    .single();
  if (error || !data) throw new AppError(400, error?.message || 'Failed to save experience', 'DB_ERROR');
  return {
    id: data.id,
    userId: data.user_id,
    yearsOfExperience: data.years_of_experience,
    previousRole: data.previous_role || '',
    broadCategory: data.broad_category,
    qualifications: data.qualifications || [],
    description: data.description,
    existingSkills: data.existing_skills || [],
    careerInterests: data.career_interests || [],
    status: data.status,
    analyzedAt: data.analyzed_at,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function updateExperienceForUser(
  userId: string,
  expId: string,
  updates: Partial<ExperienceRecord>,
  accessToken?: string
): Promise<ExperienceRecord> {
  if (env.isDemoMode) {
    const existing = demoStore.experiences.get(expId);
    if (!existing) throw new AppError(404, 'Experience record not found', 'NOT_FOUND');
    if (existing.userId !== userId) throw new AppError(403, 'You do not have permission to edit this record', 'FORBIDDEN');
    const updated: ExperienceRecord = {
      ...existing,
      ...updates,
      userId: existing.userId,
      updatedAt: nowIso(),
    };
    demoStore.experiences.set(expId, updated);
    return updated;
  }
  const sb = accessToken ? getSupabaseForUser(accessToken) : getSupabaseAdmin();
  if (!sb) throw new AppError(500, 'Database unavailable', 'DB_ERROR');
  const { data: existing } = await sb.from('experiences').select('user_id').eq('id', expId).single();
  if (!existing) throw new AppError(404, 'Experience record not found', 'NOT_FOUND');
  if (existing.user_id !== userId) throw new AppError(403, 'Forbidden', 'FORBIDDEN');

  const payload: Record<string, unknown> = {};
  if (updates.yearsOfExperience !== undefined) payload.years_of_experience = updates.yearsOfExperience;
  if (updates.previousRole !== undefined) payload.previous_role = updates.previousRole;
  if (updates.broadCategory !== undefined) payload.broad_category = updates.broadCategory;
  if (updates.qualifications !== undefined) payload.qualifications = updates.qualifications;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.existingSkills !== undefined) payload.existing_skills = updates.existingSkills;
  if (updates.careerInterests !== undefined) payload.career_interests = updates.careerInterests;
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.analyzedAt !== undefined) payload.analyzed_at = updates.analyzedAt;

  const { data, error } = await sb.from('experiences').update(payload).eq('id', expId).select('*').single();
  if (error || !data) throw new AppError(400, error?.message || 'Update failed', 'DB_ERROR');
  return {
    id: data.id,
    userId: data.user_id,
    yearsOfExperience: data.years_of_experience,
    previousRole: data.previous_role || '',
    broadCategory: data.broad_category,
    qualifications: data.qualifications || [],
    description: data.description,
    existingSkills: data.existing_skills || [],
    careerInterests: data.career_interests || [],
    status: data.status,
    analyzedAt: data.analyzed_at,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function listUserSkills(userId: string, accessToken?: string): Promise<UserSkill[]> {
  if (env.isDemoMode) {
    return Array.from(demoStore.userSkills.values())
      .filter((s) => s.userId === userId)
      .sort((a, b) => b.confidenceLevel - a.confidenceLevel);
  }
  const sb = accessToken ? getSupabaseForUser(accessToken) : getSupabaseAdmin();
  if (!sb) return [];
  const { data } = await sb
    .from('user_skills')
    .select('*')
    .eq('user_id', userId)
    .order('confidence_level', { ascending: false });
  return (data || []).map((r) => ({
    id: r.id,
    userId: r.user_id,
    experienceId: r.experience_id,
    skillName: r.skill_name,
    category: r.category,
    explanation: r.explanation,
    supportingExperience: r.supporting_experience,
    suggestedCivilianCompetency: r.suggested_civilian_competency,
    confidenceLevel: r.confidence_level,
    verificationStatus: r.verification_status,
    source: r.source,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export async function replaceOrAddAnalyzedSkills(
  userId: string,
  experienceId: string | null,
  skills: Array<Omit<UserSkill, 'id' | 'userId' | 'experienceId' | 'verificationStatus' | 'source' | 'createdAt' | 'updatedAt'>>,
  accessToken?: string
): Promise<UserSkill[]> {
  const now = nowIso();
  if (env.isDemoMode) {
    // Keep manually added or already approved skills, replace pending AI ones with same name or add new
    const existingByName = new Map<string, UserSkill>();
    for (const sk of demoStore.userSkills.values()) {
      if (sk.userId === userId) {
        existingByName.set(sk.skillName.toLowerCase(), sk);
      }
    }
    for (const s of skills) {
      const prev = existingByName.get(s.skillName.toLowerCase());
      if (prev) {
        demoStore.userSkills.set(prev.id, {
          ...prev,
          experienceId,
          explanation: s.explanation,
          supportingExperience: s.supportingExperience,
          suggestedCivilianCompetency: s.suggestedCivilianCompetency,
          confidenceLevel: s.confidenceLevel,
          updatedAt: now,
        });
      } else {
        const id = crypto.randomUUID();
        demoStore.userSkills.set(id, {
          id,
          userId,
          experienceId,
          ...s,
          verificationStatus: 'pending',
          source: 'ai',
          createdAt: now,
          updatedAt: now,
        });
      }
    }
    return listUserSkills(userId);
  }

  const sb = accessToken ? getSupabaseForUser(accessToken) : getSupabaseAdmin();
  if (!sb) throw new AppError(500, 'Database unavailable', 'DB_ERROR');
  for (const s of skills) {
    await sb.from('user_skills').upsert(
      {
        user_id: userId,
        experience_id: experienceId,
        skill_name: s.skillName,
        category: s.category,
        explanation: s.explanation,
        supporting_experience: s.supportingExperience,
        suggested_civilian_competency: s.suggestedCivilianCompetency,
        confidence_level: s.confidenceLevel,
        verification_status: 'pending',
        source: 'ai',
      },
      { onConflict: 'user_id,skill_name' }
    );
  }
  return listUserSkills(userId, accessToken);
}

export async function createManualSkill(
  userId: string,
  input: Omit<UserSkill, 'id' | 'userId' | 'experienceId' | 'verificationStatus' | 'source' | 'createdAt' | 'updatedAt'>,
  accessToken?: string
): Promise<UserSkill> {
  const now = nowIso();
  if (env.isDemoMode) {
    const id = crypto.randomUUID();
    const record: UserSkill = {
      id,
      userId,
      experienceId: null,
      ...input,
      verificationStatus: 'approved',
      source: 'manual',
      createdAt: now,
      updatedAt: now,
    };
    demoStore.userSkills.set(id, record);
    return record;
  }
  const sb = accessToken ? getSupabaseForUser(accessToken) : getSupabaseAdmin();
  if (!sb) throw new AppError(500, 'Database unavailable', 'DB_ERROR');
  const { data, error } = await sb
    .from('user_skills')
    .insert({
      user_id: userId,
      skill_name: input.skillName,
      category: input.category,
      explanation: input.explanation,
      supporting_experience: input.supportingExperience,
      suggested_civilian_competency: input.suggestedCivilianCompetency,
      confidence_level: input.confidenceLevel,
      verification_status: 'approved',
      source: 'manual',
    })
    .select('*')
    .single();
  if (error || !data) throw new AppError(400, error?.message || 'Failed to add skill', 'DB_ERROR');
  return {
    id: data.id,
    userId: data.user_id,
    experienceId: data.experience_id,
    skillName: data.skill_name,
    category: data.category,
    explanation: data.explanation,
    supportingExperience: data.supporting_experience,
    suggestedCivilianCompetency: data.suggested_civilian_competency,
    confidenceLevel: data.confidence_level,
    verificationStatus: data.verification_status,
    source: data.source,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function updateUserSkill(
  userId: string,
  skillId: string,
  updates: Partial<UserSkill>,
  accessToken?: string
): Promise<UserSkill> {
  if (env.isDemoMode) {
    const existing = demoStore.userSkills.get(skillId);
    if (!existing) throw new AppError(404, 'Skill not found', 'NOT_FOUND');
    if (existing.userId !== userId) throw new AppError(403, 'You do not own this skill record', 'FORBIDDEN');
    const updated: UserSkill = {
      ...existing,
      ...updates,
      userId: existing.userId,
      updatedAt: nowIso(),
    };
    demoStore.userSkills.set(skillId, updated);
    return updated;
  }
  const sb = accessToken ? getSupabaseForUser(accessToken) : getSupabaseAdmin();
  if (!sb) throw new AppError(500, 'Database unavailable', 'DB_ERROR');
  const { data: existing } = await sb.from('user_skills').select('user_id').eq('id', skillId).single();
  if (!existing) throw new AppError(404, 'Skill not found', 'NOT_FOUND');
  if (existing.user_id !== userId) throw new AppError(403, 'Forbidden', 'FORBIDDEN');

  const payload: Record<string, unknown> = {};
  if (updates.skillName !== undefined) payload.skill_name = updates.skillName;
  if (updates.category !== undefined) payload.category = updates.category;
  if (updates.explanation !== undefined) payload.explanation = updates.explanation;
  if (updates.supportingExperience !== undefined) payload.supporting_experience = updates.supportingExperience;
  if (updates.suggestedCivilianCompetency !== undefined)
    payload.suggested_civilian_competency = updates.suggestedCivilianCompetency;
  if (updates.verificationStatus !== undefined) payload.verification_status = updates.verificationStatus;

  const { data, error } = await sb.from('user_skills').update(payload).eq('id', skillId).select('*').single();
  if (error || !data) throw new AppError(400, error?.message || 'Failed to update skill', 'DB_ERROR');
  return {
    id: data.id,
    userId: data.user_id,
    experienceId: data.experience_id,
    skillName: data.skill_name,
    category: data.category,
    explanation: data.explanation,
    supportingExperience: data.supporting_experience,
    suggestedCivilianCompetency: data.suggested_civilian_competency,
    confidenceLevel: data.confidence_level,
    verificationStatus: data.verification_status,
    source: data.source,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function deleteUserSkill(userId: string, skillId: string, accessToken?: string): Promise<void> {
  if (env.isDemoMode) {
    const existing = demoStore.userSkills.get(skillId);
    if (!existing) throw new AppError(404, 'Skill not found', 'NOT_FOUND');
    if (existing.userId !== userId) throw new AppError(403, 'Forbidden', 'FORBIDDEN');
    demoStore.userSkills.delete(skillId);
    return;
  }
  const sb = accessToken ? getSupabaseForUser(accessToken) : getSupabaseAdmin();
  if (!sb) throw new AppError(500, 'Database unavailable', 'DB_ERROR');
  const { data: existing } = await sb.from('user_skills').select('user_id').eq('id', skillId).single();
  if (!existing) throw new AppError(404, 'Skill not found', 'NOT_FOUND');
  if (existing.user_id !== userId) throw new AppError(403, 'Forbidden', 'FORBIDDEN');
  await sb.from('user_skills').delete().eq('id', skillId);
}

export async function listCareerMatches(userId: string): Promise<CareerMatch[]> {
  return Array.from(demoStore.careerMatches.values())
    .filter((c) => c.userId === userId)
    .sort((a, b) => b.matchScore - a.matchScore);
}

export async function saveGeneratedCareerMatches(
  userId: string,
  matches: Array<Omit<CareerMatch, 'id' | 'isSaved' | 'isPreferred' | 'createdAt' | 'updatedAt'>>
): Promise<CareerMatch[]> {
  const now = nowIso();
  const existingSaved = new Set<string>();
  let existingPreferred: string | null = null;
  for (const [id, m] of demoStore.careerMatches.entries()) {
    if (m.userId === userId) {
      if (m.isSaved) existingSaved.add(m.jobTitle);
      if (m.isPreferred) existingPreferred = m.jobTitle;
      demoStore.careerMatches.delete(id);
    }
  }
  const saved: CareerMatch[] = matches.map((m, idx) => {
    const id = crypto.randomUUID();
    const rec: CareerMatch = {
      id,
      ...m,
      isSaved: existingSaved.has(m.jobTitle),
      isPreferred: existingPreferred ? existingPreferred === m.jobTitle : idx === 0,
      createdAt: now,
      updatedAt: now,
    };
    demoStore.careerMatches.set(id, rec);
    return rec;
  });
  return saved;
}

export async function toggleCareerSaved(userId: string, matchId: string): Promise<CareerMatch> {
  const rec = demoStore.careerMatches.get(matchId);
  if (!rec) throw new AppError(404, 'Career path not found', 'NOT_FOUND');
  if (rec.userId !== userId) throw new AppError(403, 'Forbidden', 'FORBIDDEN');
  const updated = { ...rec, isSaved: !rec.isSaved, updatedAt: nowIso() };
  demoStore.careerMatches.set(matchId, updated);
  return updated;
}

export async function selectPreferredCareer(userId: string, matchId: string): Promise<CareerMatch> {
  const target = demoStore.careerMatches.get(matchId);
  if (!target) throw new AppError(404, 'Career path not found', 'NOT_FOUND');
  if (target.userId !== userId) throw new AppError(403, 'Forbidden', 'FORBIDDEN');
  const now = nowIso();
  for (const [id, m] of demoStore.careerMatches.entries()) {
    if (m.userId === userId) {
      demoStore.careerMatches.set(id, { ...m, isPreferred: id === matchId, updatedAt: now });
    }
  }
  const profile = demoStore.profiles.get(userId);
  if (profile) {
    demoStore.profiles.set(userId, { ...profile, preferredCareerId: matchId, updatedAt: now });
  }
  return demoStore.careerMatches.get(matchId)!;
}

export async function saveSkillGapReport(
  userId: string,
  report: Omit<SkillGapReport, 'id' | 'createdAt' | 'updatedAt'>
): Promise<SkillGapReport> {
  const now = nowIso();
  const key = `${userId}:${report.careerTitle}`;
  const existing = demoStore.skillGaps.get(key);
  const full: SkillGapReport = {
    id: existing?.id || crypto.randomUUID(),
    ...report,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  demoStore.skillGaps.set(key, full);
  return full;
}

export async function getRoadmapForUser(userId: string): Promise<LearningRoadmap | null> {
  for (const rm of demoStore.roadmaps.values()) {
    if (rm.userId === userId) return rm;
  }
  return null;
}

export async function createOrReplaceRoadmap(
  userId: string,
  careerTitle: string,
  gapItems: Array<{ skill: string; reason: string }>
): Promise<LearningRoadmap> {
  const now = nowIso();
  for (const [id, rm] of demoStore.roadmaps.entries()) {
    if (rm.userId === userId) demoStore.roadmaps.delete(id);
  }
  const roadmapId = crypto.randomUUID();
  const items: RoadmapItem[] = [
    {
      id: crypto.randomUUID(),
      roadmapId,
      userId,
      skillToLearn: gapItems[0]?.skill || `${careerTitle} Core Tooling`,
      learningObjective: `Build practical familiarity with everyday software and metrics used by a ${careerTitle}.`,
      suggestedActivity: `Complete a structured practice exercise translating your past workflows into ${careerTitle} templates.`,
      estimatedDuration: '2 weeks',
      resourceLabel: 'O*NET Career Exploration',
      resourceUrl: 'https://www.onetonline.org/',
      status: 'not_started',
      progressPercent: 0,
      notes: '',
      sortOrder: 1,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      roadmapId,
      userId,
      skillToLearn: gapItems[1]?.skill || 'Civilian Competency & KPI Framing',
      learningObjective: 'Articulate operational achievements using measurable civilian outcomes.',
      suggestedActivity: 'Draft 5 STAR-format examples highlighting scheduling, teamwork, and efficiency.',
      estimatedDuration: '1 week',
      resourceLabel: 'CareerOneStop Veteran Portal',
      resourceUrl: 'https://www.careeronestop.org/Veterans/',
      status: 'not_started',
      progressPercent: 0,
      notes: '',
      sortOrder: 2,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      roadmapId,
      userId,
      skillToLearn: `${careerTitle} Workflow & Process Simulation`,
      learningObjective: 'Demonstrate end-to-end planning, communication, and follow-through in a civilian scenario.',
      suggestedActivity: 'Create a portfolio checklist or mock project schedule for an interview walkthrough.',
      estimatedDuration: '2 weeks',
      resourceLabel: '',
      resourceUrl: '',
      status: 'not_started',
      progressPercent: 0,
      notes: '',
      sortOrder: 3,
      createdAt: now,
      updatedAt: now,
    },
  ];
  const rm: LearningRoadmap = {
    id: roadmapId,
    userId,
    careerTitle,
    title: `${careerTitle} Transition Roadmap`,
    items,
    createdAt: now,
    updatedAt: now,
  };
  demoStore.roadmaps.set(roadmapId, rm);
  return rm;
}

export async function updateRoadmapItemForUser(
  userId: string,
  itemId: string,
  updates: Partial<Pick<RoadmapItem, 'status' | 'progressPercent' | 'notes'>>
): Promise<LearningRoadmap> {
  for (const [rmId, rm] of demoStore.roadmaps.entries()) {
    const idx = rm.items.findIndex((i) => i.id === itemId);
    if (idx !== -1) {
      if (rm.userId !== userId) throw new AppError(403, 'Forbidden', 'FORBIDDEN');
      const current = rm.items[idx];
      const nextStatus = updates.status ?? current.status;
      let nextProgress = updates.progressPercent ?? current.progressPercent;
      if (updates.status === 'completed') nextProgress = 100;
      if (updates.status === 'not_started' && updates.progressPercent === undefined) nextProgress = 0;
      if (updates.status === 'in_progress' && nextProgress === 0) nextProgress = 50;

      const updatedItem: RoadmapItem = {
        ...current,
        status: nextStatus,
        progressPercent: nextProgress,
        notes: updates.notes !== undefined ? updates.notes : current.notes,
        updatedAt: nowIso(),
      };
      const items = [...rm.items];
      items[idx] = updatedItem;
      const updatedRm = { ...rm, items, updatedAt: nowIso() };
      demoStore.roadmaps.set(rmId, updatedRm);
      return updatedRm;
    }
  }
  throw new AppError(404, 'Roadmap item not found', 'NOT_FOUND');
}

export async function resetIncompleteRoadmapItems(userId: string): Promise<LearningRoadmap> {
  const rm = await getRoadmapForUser(userId);
  if (!rm) throw new AppError(404, 'No roadmap found', 'NOT_FOUND');
  const now = nowIso();
  const items = rm.items.map((item) =>
    item.status === 'completed'
      ? item
      : { ...item, status: 'not_started' as const, progressPercent: 0, notes: '', updatedAt: now }
  );
  const updated = { ...rm, items, updatedAt: now };
  demoStore.roadmaps.set(rm.id, updated);
  return updated;
}

export async function listResumesForUser(userId: string): Promise<ResumeRecord[]> {
  return Array.from(demoStore.resumes.values())
    .filter((r) => r.userId === userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function createResumeForUser(
  userId: string,
  input: Pick<ResumeRecord, 'title' | 'template' | 'content'>
): Promise<ResumeRecord> {
  const now = nowIso();
  const rec: ResumeRecord = {
    id: crypto.randomUUID(),
    userId,
    ...input,
    createdAt: now,
    updatedAt: now,
  };
  demoStore.resumes.set(rec.id, rec);
  return rec;
}

export async function updateResumeForUser(
  userId: string,
  resumeId: string,
  input: Partial<Pick<ResumeRecord, 'title' | 'template' | 'content'>>
): Promise<ResumeRecord> {
  const existing = demoStore.resumes.get(resumeId);
  if (!existing) throw new AppError(404, 'Resume not found', 'NOT_FOUND');
  if (existing.userId !== userId) throw new AppError(403, 'Forbidden', 'FORBIDDEN');
  const updated: ResumeRecord = {
    ...existing,
    ...input,
    updatedAt: nowIso(),
  };
  demoStore.resumes.set(resumeId, updated);
  return updated;
}

export async function deleteResumeForUser(userId: string, resumeId: string): Promise<void> {
  const existing = demoStore.resumes.get(resumeId);
  if (!existing) throw new AppError(404, 'Resume not found', 'NOT_FOUND');
  if (existing.userId !== userId) throw new AppError(403, 'Forbidden', 'FORBIDDEN');
  demoStore.resumes.delete(resumeId);
}

export async function listMentors(): Promise<Mentor[]> {
  return Array.from(demoStore.mentors.values());
}

export async function listMentorshipRequestsForUser(userId: string): Promise<MentorshipRequest[]> {
  return Array.from(demoStore.mentorshipRequests.values())
    .filter((r) => r.userId === userId)
    .map((r) => ({
      ...r,
      mentorName: demoStore.mentors.get(r.mentorId)?.fullName || 'Mentor',
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createMentorshipRequest(
  userId: string,
  input: { mentorId: string; goalSummary: string; preferredTopics: string[]; message: string }
): Promise<MentorshipRequest> {
  const mentor = demoStore.mentors.get(input.mentorId);
  if (!mentor) throw new AppError(404, 'Selected mentor not found', 'NOT_FOUND');
  const now = nowIso();
  const req: MentorshipRequest = {
    id: crypto.randomUUID(),
    userId,
    mentorId: input.mentorId,
    mentorName: mentor.fullName,
    goalSummary: input.goalSummary,
    preferredTopics: input.preferredTopics,
    message: input.message,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };
  demoStore.mentorshipRequests.set(req.id, req);
  addNotificationForUser(
    userId,
    'Mentorship Request Sent',
    `Your mentorship request to ${mentor.fullName} has been recorded.`,
    'success'
  );
  return req;
}

export async function listOpportunities(includeInactive = false): Promise<Opportunity[]> {
  return Array.from(demoStore.opportunities.values()).filter((o) => includeInactive || o.isActive);
}

export async function getSavedOpportunityIds(userId: string): Promise<string[]> {
  return Array.from(demoStore.savedOpportunities.get(userId) || []);
}

export async function toggleSavedOpportunity(userId: string, oppId: string): Promise<{ saved: boolean }> {
  if (!demoStore.opportunities.has(oppId)) {
    throw new AppError(404, 'Opportunity not found', 'NOT_FOUND');
  }
  const set = demoStore.savedOpportunities.get(userId) || new Set<string>();
  let saved: boolean;
  if (set.has(oppId)) {
    set.delete(oppId);
    saved = false;
  } else {
    set.add(oppId);
    saved = true;
  }
  demoStore.savedOpportunities.set(userId, set);
  return { saved };
}

export function addNotificationForUser(
  userId: string,
  title: string,
  message: string,
  type: 'info' | 'success' | 'warning' = 'info'
): NotificationItem {
  const item: NotificationItem = {
    id: crypto.randomUUID(),
    userId,
    title,
    message,
    type,
    isRead: false,
    isDemo: env.isDemoMode,
    createdAt: nowIso(),
  };
  demoStore.notifications.set(item.id, item);
  return item;
}

export function listNotificationsForUser(userId: string): NotificationItem[] {
  return Array.from(demoStore.notifications.values())
    .filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function markNotificationRead(userId: string, notifId: string): NotificationItem {
  const n = demoStore.notifications.get(notifId);
  if (!n) throw new AppError(404, 'Notification not found', 'NOT_FOUND');
  if (n.userId !== userId) throw new AppError(403, 'Forbidden', 'FORBIDDEN');
  const updated = { ...n, isRead: true };
  demoStore.notifications.set(notifId, updated);
  return updated;
}

export function markAllNotificationsRead(userId: string): void {
  for (const [id, n] of demoStore.notifications.entries()) {
    if (n.userId === userId && !n.isRead) {
      demoStore.notifications.set(id, { ...n, isRead: true });
    }
  }
}

export function createReport(
  reporterId: string,
  input: { targetType: string; targetId: string; reason: string }
): ReportedContent {
  const now = nowIso();
  const report: ReportedContent = {
    id: crypto.randomUUID(),
    reporterId,
    ...input,
    status: 'open',
    resolutionNote: '',
    createdAt: now,
    updatedAt: now,
  };
  demoStore.reports.set(report.id, report);
  return report;
}

// ===== Real-World Mentor Networks (external, vetted organisations) =====
export interface MentorNetwork {
  id: string;
  name: string;
  url: string;
  description: string;
  focusAreas: string[];
  cost: string;
  veteranSpecific: boolean;
}

export function listMentorNetworks(): MentorNetwork[] {
  return [
    {
      id: 'net-acp',
      name: 'American Corporate Partners (ACP)',
      url: 'https://www.acp.org',
      description: 'One of the largest mentoring networks for transitioning service members — free 1:1 mentoring from corporate professionals, plus career coaching and hiring events.',
      focusAreas: ['Corporate Careers', 'Executive Mentoring', 'Hiring Events'],
      cost: 'Free',
      veteranSpecific: true,
    },
    {
      id: 'net-hiring-our-heroes',
      name: 'Hiring Our Heroes',
      url: 'https://www.hiringourheroes.org',
      description: 'Connects veterans and military spouses with employers through hiring events, career fairs, and employer partnerships.',
      focusAreas: ['Employer Connections', 'Career Fairs', 'Spouse Support'],
      cost: 'Free',
      veteranSpecific: true,
    },
    {
      id: 'net-legion',
      name: 'The American Legion',
      url: 'https://www.legion.org',
      description: 'Offers a free career center, skills translation help, and local posts where veterans can find peer mentors and community support.',
      focusAreas: ['Career Center', 'Peer Mentors', 'Local Community'],
      cost: 'Free',
      veteranSpecific: true,
    },
    {
      id: 'net-student-vets',
      name: 'Student Veterans of America',
      url: 'https://studentvets.org',
      description: 'Supports veterans pursuing education and certification pathways, with chapters on many campuses and online resources.',
      focusAreas: ['Education', 'Certifications', 'Campus Chapters'],
      cost: 'Free',
      veteranSpecific: true,
    },
    {
      id: 'net-sabre',
      name: 'Team Rubicon',
      url: 'https://teamrubiconusa.org',
      description: 'Not only disaster-response volunteering but also structured fellowship programmes that build civilian leadership experience.',
      focusAreas: ['Fellowships', 'Leadership Experience', 'Volunteering'],
      cost: 'Free',
      veteranSpecific: true,
    },
    {
      id: 'net-score',
      name: 'SCORE',
      url: 'https://www.score.org',
      description: 'Free business mentoring from retired executives — useful if your transition target is entrepreneurship or small business.',
      focusAreas: ['Entrepreneurship', 'Business Planning', 'Executive Mentors'],
      cost: 'Free',
      veteranSpecific: false,
    },
    {
      id: 'net-linkedin',
      name: 'LinkedIn Veterans Community',
      url: 'https://www.linkedin.com',
      description: 'Veterans can join LinkedIn groups and use the Military Veteran filter to find and message mentors in their target industry.',
      focusAreas: ['Industry Networking', 'Informational Interviews', 'Profile Building'],
      cost: 'Free',
      veteranSpecific: false,
    },
  ];
}

export async function createContactSubmission(input: {
  fullName: string;
  email: string;
  subject: string;
  category: ContactSubmission['category'];
  message: string;
}): Promise<ContactSubmission> {
  const now = nowIso();
  const submission: ContactSubmission = {
    id: crypto.randomUUID(),
    fullName: input.fullName,
    email: input.email,
    subject: input.subject,
    category: input.category,
    message: input.message,
    status: 'new',
    notificationSent: false,
    createdAt: now,
  };

  if (env.isDemoMode) {
    demoStore.contactSubmissions.set(submission.id, submission);
    return submission;
  }

  const sb = getSupabaseAdmin();
  if (!sb) throw new AppError(500, 'Database is not configured.', 'DB_CONFIG_ERROR');
  const { error } = await sb.from('contact_submissions').insert({
    id: submission.id,
    full_name: submission.fullName,
    email: submission.email,
    subject: submission.subject,
    category: submission.category,
    message: submission.message,
    status: submission.status,
    notification_sent: submission.notificationSent,
    created_at: submission.createdAt,
  });
  if (error) throw new AppError(500, 'Could not save your message. Please try again.', 'DB_ERROR');
  return submission;
}

export async function markContactNotificationSent(id: string): Promise<void> {
  if (env.isDemoMode) {
    const existing = demoStore.contactSubmissions.get(id);
    if (existing) {
      demoStore.contactSubmissions.set(id, { ...existing, notificationSent: true });
    }
    return;
  }
  const sb = getSupabaseAdmin();
  if (!sb) return;
  await sb.from('contact_submissions').update({ notification_sent: true }).eq('id', id);
}
