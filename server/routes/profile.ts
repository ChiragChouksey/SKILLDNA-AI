import { Router } from 'express';
import { env } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  getProfileById,
  getRoadmapForUser,
  getSavedOpportunityIds,
  listCareerMatches,
  listExperiencesForUser,
  listMentorshipRequestsForUser,
  listNotificationsForUser,
  listOpportunities,
  listResumesForUser,
  listUserSkills,
  updateProfileForUser,
} from '../services/dataService.js';
import { demoStore } from '../services/demoStore.js';
import { profileUpdateSchema } from '../validators/schemas.js';

export const profileRouter = Router();

profileRouter.use(requireAuth);

profileRouter.get('/profile', async (req, res, next) => {
  try {
    const profile = await getProfileById(req.user!.id, req.user!.accessToken);
    if (!profile) throw new AppError(404, 'Profile not found', 'NOT_FOUND');
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
});

profileRouter.put('/profile', async (req, res, next) => {
  try {
    const parsed = profileUpdateSchema.parse(req.body);
    const updated = await updateProfileForUser(req.user!.id, parsed, req.user!.accessToken);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

profileRouter.get('/profile/export', async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const [profile, experiences, skills, careerMatches, roadmap, resumes, mentorshipRequests] =
      await Promise.all([
        getProfileById(userId, req.user!.accessToken),
        listExperiencesForUser(userId, req.user!.accessToken),
        listUserSkills(userId, req.user!.accessToken),
        listCareerMatches(userId),
        getRoadmapForUser(userId),
        listResumesForUser(userId),
        listMentorshipRequestsForUser(userId),
      ]);

    res.json({
      success: true,
      data: {
        exportedAt: new Date().toISOString(),
        isDemoMode: env.isDemoMode,
        profile,
        experiences,
        skills,
        careerMatches,
        roadmap,
        resumes,
        mentorshipRequests,
      },
    });
  } catch (err) {
    next(err);
  }
});

profileRouter.post('/profile/delete-request', async (req, res, next) => {
  try {
    const now = new Date().toISOString();
    const updated = await updateProfileForUser(
      req.user!.id,
      { deletionRequestedAt: now },
      req.user!.accessToken
    );
    demoStore.addAuditLog(
      req.user!.id,
      req.user!.email,
      'ACCOUNT_DELETION_REQUESTED',
      'profile',
      req.user!.id
    );
    res.json({
      success: true,
      data: {
        profile: updated,
        message:
          'Account deletion request recorded. Your profile is marked for removal and no longer discoverable.',
      },
    });
  } catch (err) {
    next(err);
  }
});

profileRouter.get('/dashboard', async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const [profile, experiences, skills, careerMatches, roadmap, resumes, opportunities, savedOppIds, notifications] =
      await Promise.all([
        getProfileById(userId, req.user!.accessToken),
        listExperiencesForUser(userId, req.user!.accessToken),
        listUserSkills(userId, req.user!.accessToken),
        listCareerMatches(userId),
        getRoadmapForUser(userId),
        listResumesForUser(userId),
        listOpportunities(false),
        getSavedOpportunityIds(userId),
        Promise.resolve(listNotificationsForUser(userId)),
      ]);

    const activeSkills = skills.filter((s) => s.verificationStatus !== 'rejected');
    const approvedSkills = skills.filter(
      (s) => s.verificationStatus === 'approved' || s.verificationStatus === 'edited'
    );

    const roadmapItems = roadmap?.items || [];
    const learningProgress =
      roadmapItems.length > 0
        ? Math.round(
            roadmapItems.reduce((acc, item) => acc + item.progressPercent, 0) / roadmapItems.length
          )
        : 0;

    res.json({
      success: true,
      data: {
        isDemoMode: env.isDemoMode,
        profile,
        summary: {
          skillDnaStatus:
            activeSkills.length === 0
              ? 'Not Started'
              : approvedSkills.length === activeSkills.length
                ? 'Verified'
                : 'In Review',
          identifiedSkillsCount: activeSkills.length,
          approvedSkillsCount: approvedSkills.length,
          careerMatchesCount: careerMatches.length,
          learningProgress,
          resumeStatus: resumes.length > 0 ? `${resumes.length} Saved` : 'Not Started',
        },
        topSkills: activeSkills.slice(0, 5),
        recommendedCareers: careerMatches.slice(0, 3),
        roadmapPreview: roadmapItems.slice(0, 3),
        recentActivity: [
          ...experiences.slice(0, 2).map((e) => ({
            id: `act-exp-${e.id}`,
            label: `Experience ${e.status === 'analyzed' ? 'analyzed' : 'saved as draft'} (${e.broadCategory})`,
            timestamp: e.updatedAt,
          })),
          ...resumes.slice(0, 1).map((r) => ({
            id: `act-res-${r.id}`,
            label: `Resume updated: ${r.title}`,
            timestamp: r.updatedAt,
          })),
          ...notifications.slice(0, 2).map((n) => ({
            id: `act-not-${n.id}`,
            label: n.title,
            timestamp: n.createdAt,
          })),
        ].slice(0, 5),
        recommendedOpportunities: opportunities.slice(0, 3).map((o) => ({
          ...o,
          isSaved: savedOppIds.includes(o.id),
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});
