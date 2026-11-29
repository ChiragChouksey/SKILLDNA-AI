import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { listUserSkills } from '../services/dataService.js';
import { DEMO_USER_ID } from '../services/demoStore.js';

export const transitionBridgeRouter = Router();
transitionBridgeRouter.use(requireAuth);

transitionBridgeRouter.get('/', async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { listExperiencesForUser, getProfileById } = await import('../services/dataService.js');
    const [skills, experiences, profile] = await Promise.all([
      listUserSkills(userId, req.user!.accessToken),
      listExperiencesForUser(userId, req.user!.accessToken),
      getProfileById(userId, req.user!.accessToken),
    ]);

    const hasExperience = experiences.length > 0;
    const hasSkills = skills.length > 0;
    const hasApprovedSkills = skills.some((s) => s.verificationStatus === 'approved' || s.verificationStatus === 'edited');
    const hasPreferred = !!profile?.preferredCareerId;

    // Determine which phase the user is in
    let currentPhase = 1;
    if (hasExperience) currentPhase = 2;
    if (hasSkills) currentPhase = 3;
    if (hasApprovedSkills) currentPhase = 4;
    if (hasPreferred) currentPhase = 5;

    const phases = [
      {
        id: 'phase-1',
        number: 1,
        title: 'Understand Your Existing Skills',
        description: 'Start by describing your non-sensitive professional background. The SkillDNA Engine will identify your transferable civilian competencies.',
        status: hasExperience ? 'completed' : 'active',
        actions: [
          { label: 'Experience Intake', to: '/experience', done: hasExperience },
          { label: 'SkillDNA Profile', to: '/skilldna', done: hasSkills },
        ],
      },
      {
        id: 'phase-2',
        number: 2,
        title: 'Translate Skills to Civilian Language',
        description: 'Use the Skill Translator to convert your military experience descriptions into civilian terminology, resume language, and evidence statements.',
        status: hasSkills ? (hasApprovedSkills ? 'completed' : 'active') : 'pending',
        actions: [
          { label: 'Skill Translator', to: '/skill-translator', done: hasApprovedSkills },
          { label: 'Skill Evidence Builder', to: '/skill-evidence', done: hasApprovedSkills },
        ],
      },
      {
        id: 'phase-3',
        number: 3,
        title: 'Explore Career Options',
        description: 'Discover civilian career families that align with your transferable skills and compare up to three paths side by side.',
        status: hasApprovedSkills ? (hasPreferred ? 'completed' : 'active') : 'pending',
        actions: [
          { label: 'Career Match', to: '/career-match', done: hasApprovedSkills },
          { label: 'Career Readiness', to: '/career-readiness', done: false },
        ],
      },
      {
        id: 'phase-4',
        number: 4,
        title: 'Identify Skill Gaps',
        description: 'Select a target career and run a gap analysis to understand which skills you already have and which you need to develop.',
        status: hasPreferred ? 'active' : 'pending',
        actions: [
          { label: 'Skill Gap Analysis', to: '/skill-gap', done: false },
          { label: 'Learning Roadmap', to: '/learning-roadmap', done: false },
        ],
      },
      {
        id: 'phase-5',
        number: 5,
        title: 'Build Resume & Portfolio',
        description: 'Use the Resume Builder and Skill Evidence Builder to prepare a civilian-ready resume that presents your experience accurately.',
        status: 'pending',
        actions: [
          { label: 'Resume Builder', to: '/resume-builder', done: false },
          { label: 'Skill Evidence', to: '/skill-evidence', done: false },
        ],
      },
      {
        id: 'phase-6',
        number: 6,
        title: 'Connect with Mentors & Opportunities',
        description: 'Explore mentorship from career-transition professionals and browse relevant employment and training opportunities.',
        status: 'pending',
        actions: [
          { label: 'Find a Mentor', to: '/mentorship', done: false },
          { label: 'Opportunities', to: '/opportunities', done: false },
        ],
      },
    ];

    const completedPhases = phases.filter((p) => p.status === 'completed').length;
    const overallProgress = Math.round((completedPhases / phases.length) * 100);

    // Determine next action
    const activePhase = phases.find((p) => p.status === 'active') ?? phases[0];
    const nextIncompleteAction = activePhase.actions.find((a) => !a.done) ?? activePhase.actions[0];

    res.json({
      success: true,
      data: {
        currentPhase,
        overallProgress,
        phases,
        nextAction: { label: nextIncompleteAction.label, to: nextIncompleteAction.to },
        isDemoMode: userId === DEMO_USER_ID,
      },
    });
  } catch (err) {
    next(err);
  }
});
