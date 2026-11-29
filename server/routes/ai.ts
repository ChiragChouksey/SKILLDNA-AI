import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import {
  analyzeExperienceWithAI,
  generateCareerMatchesWithAI,
  generateChatReply,
  generateResumeWithAI,
  generateSkillGapWithAI,
} from '../services/aiService.js';
import {
  addNotificationForUser,
  createExperienceForUser,
  getProfileById,
  listExperiencesForUser,
  listUserSkills,
  replaceOrAddAnalyzedSkills,
  saveGeneratedCareerMatches,
  saveSkillGapReport,
  updateProfileForUser,
} from '../services/dataService.js';
import {
  careerMatchRequestSchema,
  experienceInputSchema,
  generateResumeSchema,
  skillGapRequestSchema,
} from '../validators/schemas.js';
import { z } from 'zod';
import type { UserSkill } from '../types/domain.js';

export const aiRouter = Router();

aiRouter.use(requireAuth);
aiRouter.use(aiRateLimiter);

// ===== Existing: Analyze Experience =====
aiRouter.post('/analyze-experience', async (req, res, next) => {
  try {
    const parsed = experienceInputSchema.parse(req.body);
    const userId = req.user!.id;

    const savedExp = await createExperienceForUser(
      userId,
      {
        yearsOfExperience: parsed.yearsOfExperience,
        previousRole: parsed.previousRole,
        broadCategory: parsed.broadCategory,
        qualifications: parsed.qualifications,
        description: parsed.description,
        existingSkills: parsed.existingSkills,
        careerInterests: parsed.careerInterests,
        status: 'analyzed',
      },
      req.user!.accessToken
    );

    await updateProfileForUser(
      userId,
      {
        yearsOfExperience: parsed.yearsOfExperience,
        broadCategory: parsed.broadCategory,
        qualifications: parsed.qualifications,
        careerInterests: parsed.careerInterests,
      },
      req.user!.accessToken
    );

    const { skills: analyzed, meta } = await analyzeExperienceWithAI({
      description: parsed.description,
      broadCategory: parsed.broadCategory,
      yearsOfExperience: parsed.yearsOfExperience,
      existingSkills: parsed.existingSkills,
      qualifications: parsed.qualifications,
    });

    const userSkills = await replaceOrAddAnalyzedSkills(
      userId,
      savedExp.id,
      analyzed,
      req.user!.accessToken
    );

    const profile = await getProfileById(userId, req.user!.accessToken);
    const { matches } = await generateCareerMatchesWithAI({
      userId,
      skills: userSkills,
      careerInterests: parsed.careerInterests,
      yearsOfExperience: parsed.yearsOfExperience,
      qualifications: profile?.qualifications || parsed.qualifications,
    });
    const savedMatches = await saveGeneratedCareerMatches(userId, matches);

    addNotificationForUser(
      userId,
      'SkillDNA Analysis Complete',
      `Identified ${analyzed.length} transferable competencies and ${savedMatches.length} suggested career paths.`,
      'success'
    );

    res.json({
      success: true,
      data: {
        experience: savedExp,
        skills: userSkills,
        careerMatches: savedMatches,
        meta,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ===== Existing: Career Match =====
aiRouter.post('/career-match', async (req, res, next) => {
  try {
    const parsed = careerMatchRequestSchema.parse(req.body || {});
    const userId = req.user!.id;
    const [profile, skills] = await Promise.all([
      getProfileById(userId, req.user!.accessToken),
      listUserSkills(userId, req.user!.accessToken),
    ]);

    const { matches, meta } = await generateCareerMatchesWithAI({
      userId,
      skills,
      careerInterests: parsed.careerInterests || profile?.careerInterests || [],
      yearsOfExperience: profile?.yearsOfExperience || 0,
      qualifications: profile?.qualifications || [],
    });

    const saved = await saveGeneratedCareerMatches(userId, matches);
    res.json({ success: true, data: { matches: saved, meta } });
  } catch (err) {
    next(err);
  }
});

// ===== Existing: Skill Gap =====
aiRouter.post('/skill-gap', async (req, res, next) => {
  try {
    const parsed = skillGapRequestSchema.parse(req.body);
    const userId = req.user!.id;
    const [profile, skills] = await Promise.all([
      getProfileById(userId, req.user!.accessToken),
      listUserSkills(userId, req.user!.accessToken),
    ]);

    const { report, meta } = await generateSkillGapWithAI({
      userId,
      careerTitle: parsed.careerTitle,
      skills,
      qualifications: profile?.qualifications || [],
    });

    const saved = await saveSkillGapReport(userId, report);
    res.json({ success: true, data: { report: saved, meta } });
  } catch (err) {
    next(err);
  }
});

// ===== Existing: Generate Resume =====
aiRouter.post('/generate-resume', async (req, res, next) => {
  try {
    const parsed = generateResumeSchema.parse(req.body);
    const userId = req.user!.id;
    const [profile, skills, experiences] = await Promise.all([
      getProfileById(userId, req.user!.accessToken),
      listUserSkills(userId, req.user!.accessToken),
      listExperiencesForUser(userId, req.user!.accessToken),
    ]);

    const { content, meta } = await generateResumeWithAI({
      fullName: profile?.fullName || 'Veteran Candidate',
      email: profile?.email || req.user!.email,
      targetTitle: parsed.targetTitle,
      previousRole: experiences[0]?.previousRole || parsed.previousRole,
      yearsOfExperience: profile?.yearsOfExperience || experiences[0]?.yearsOfExperience || 0,
      verifiedSkills: skills,
      qualifications: profile?.qualifications || [],
      experienceSummary: parsed.experienceSummary || experiences[0]?.description || '',
    });

    res.json({ success: true, data: { content, meta } });
  } catch (err) {
    next(err);
  }
});

// ===== NEW: Military-to-Civilian Skill Translator =====
const translateSkillSchema = z.object({
  description: z.string().min(20).max(2000),
});

const SENSITIVE_TERMS = [
  'classified', 'top secret', 'secret', 'sar', 'sci', 'sensitive compartmented',
  'deployment location', 'forward operating', 'combat operation', 'rules of engagement',
  'military intelligence', 'covert', 'clandestine',
];

aiRouter.post('/translate-skill', async (req, res, next) => {
  try {
    const parsed = translateSkillSchema.parse(req.body);
    const lower = parsed.description.toLowerCase();
    if (SENSITIVE_TERMS.some((kw) => lower.includes(kw))) {
      res.status(400).json({
        success: false,
        error: 'Input contains potentially sensitive terms. Describe only non-sensitive professional responsibilities.',
      });
      return;
    }

    const translation = generateTranslation(parsed.description);
    res.json({
      success: true,
      data: {
        translation,
        meta: {
          isSimulated: true,
          provider: 'SkillDNA Deterministic Engine',
          disclaimer: 'Illustrative civilian translation. Review and customise to match your actual experience.',
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

function generateTranslation(description: string): object {
  const lower = description.toLowerCase();
  const hasLeadership = /team|lead|supervis|mentor|coach|personnel/.test(lower);
  const hasLogistics = /logistic|supply|inventory|equip|asset|fleet/.test(lower);
  const hasIT = /techni|system|network|software|data/.test(lower);
  const hasTraining = /train|instruct|teach|develop.*personnel|onboard/.test(lower);

  if (hasLeadership) {
    return {
      civilianTitle: 'Team Operations Manager',
      summary: 'Your experience maps to Team Operations Manager — a role valued for structured leadership, operational coordination, and team development.',
      industries: ['Business Operations', 'Project Management', 'Consulting', 'Public Sector', 'Logistics'],
      civilianResponsibilities: [
        'Lead cross-functional teams toward defined operational goals',
        'Design and implement standard operating procedures (SOPs)',
        'Coach and develop team members through structured feedback',
        'Report operational performance metrics to senior stakeholders',
      ],
      resumeWording: 'Led a [X]-member team across daily operational priorities, designed repeatable SOPs, and delivered consistent performance outcomes in a resource-constrained environment.',
      evidenceSuggestions: [
        'Any team schedules, rosters, or shift patterns you managed',
        'Performance evaluations or reviews you received or gave',
        'Procedures or checklists you created or improved',
        'Training records for sessions you facilitated or attended',
      ],
      relatedCareers: ['Operations Manager', 'Team Lead', 'Project Manager', 'Supervisory Analyst', 'Service Delivery Manager'],
    };
  }
  if (hasLogistics) {
    return {
      civilianTitle: 'Logistics & Supply Chain Coordinator',
      summary: 'Your experience maps to Logistics & Supply Chain Coordinator — a role focused on inventory management, supplier coordination, and operational continuity.',
      industries: ['Supply Chain', 'Warehousing', 'Retail', 'Transport & Freight', 'Manufacturing'],
      civilianResponsibilities: [
        'Manage inventory levels and track asset movements',
        'Coordinate supplier and vendor logistics',
        'Identify supply chain inefficiencies and recommend improvements',
        'Maintain procurement and stock documentation',
      ],
      resumeWording: 'Managed end-to-end inventory and logistics workflows, coordinated equipment maintenance schedules, and maintained accurate asset-tracking records for a [scope] operation.',
      evidenceSuggestions: [
        'Inventory logs, stock records, or asset tracking sheets you maintained',
        'Procurement forms or requisitions you processed',
        'Any supplier or vendor correspondence you managed',
        'Records of cost savings or efficiency improvements you contributed to',
      ],
      relatedCareers: ['Supply Chain Analyst', 'Logistics Coordinator', 'Inventory Specialist', 'Warehouse Manager', 'Procurement Assistant'],
    };
  }
  if (hasIT) {
    return {
      civilianTitle: 'IT Operations & Systems Support Specialist',
      summary: 'Your experience maps to IT Operations Specialist — a role focused on systems reliability, technical documentation, and user support.',
      industries: ['Information Technology', 'Telecommunications', 'Managed Services', 'Defence Technology'],
      civilianResponsibilities: [
        'Maintain and troubleshoot enterprise communication and IT systems',
        'Document technical procedures and system configurations',
        'Train staff on system operation and security best practices',
        'Coordinate hardware and software maintenance schedules',
      ],
      resumeWording: 'Maintained operational readiness of [system type] infrastructure, produced technical documentation, and provided systems support and training to [X] personnel.',
      evidenceSuggestions: [
        'Any system troubleshooting logs or maintenance records you kept',
        'Technical documentation or SOPs you authored',
        'Training materials you used or created',
        'Certificates from technical training programmes you completed',
      ],
      relatedCareers: ['IT Support Specialist', 'Systems Administrator', 'Network Operations Analyst', 'Help Desk Lead', 'Technical Support Coordinator'],
    };
  }
  if (hasTraining) {
    return {
      civilianTitle: 'Training & Development Coordinator',
      summary: 'Your experience maps to Training & Development Coordinator — a role focused on designing, delivering, and evaluating learning programmes.',
      industries: ['Human Resources', 'Education & Training', 'Corporate Learning', 'Non-profit', 'Government'],
      civilianResponsibilities: [
        'Design and deliver structured training programmes',
        'Assess team skill gaps and create targeted learning plans',
        'Facilitate onboarding and mentoring for new team members',
        'Evaluate training effectiveness and document outcomes',
      ],
      resumeWording: 'Designed and delivered structured [subject] training programmes for [X] personnel, assessed learning outcomes, and maintained documentation of completions and certifications.',
      evidenceSuggestions: [
        'Training schedules or attendance registers you managed',
        'Course materials or lesson plans you created',
        'Performance evaluations for people you trained',
        'Any training completion certificates you received or issued',
      ],
      relatedCareers: ['Training Coordinator', 'Learning & Development Specialist', 'HR Coordinator', 'Instructional Designer', 'Programme Facilitator'],
    };
  }
  // Default: Operations Coordinator
  return {
    civilianTitle: 'Operations Coordinator',
    summary: 'Your experience maps to Operations Coordinator — a versatile role valued across industries for structured organisation, process management, and reliable execution.',
    industries: ['Business Operations', 'Project Management', 'Administration', 'Logistics', 'Government'],
    civilianResponsibilities: [
      'Coordinate daily operational activities across departments',
      'Track resource usage and optimise workflows',
      'Prepare progress reports and maintain operational records',
      'Support team scheduling and cross-functional communication',
    ],
    resumeWording: 'Coordinated cross-functional operational workflows, supervised personnel scheduling, and maintained compliance documentation across a [X]-person team, achieving consistent on-time delivery of operational objectives.',
    evidenceSuggestions: [
      'Records of schedules, rosters, or operational plans you maintained',
      'Performance reviews or feedback from supervisors',
      'Reports, documentation, or procedures you produced',
      'Training completions or attendance records you managed',
    ],
    relatedCareers: ['Operations Manager', 'Logistics Coordinator', 'Project Coordinator', 'Administrative Manager', 'Office Manager'],
  };
}

// ===== NEW: Career Readiness (GET + POST) =====
aiRouter.get('/career-readiness', async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const [skills, experiences, profile] = await Promise.all([
      listUserSkills(userId, req.user!.accessToken),
      listExperiencesForUser(userId, req.user!.accessToken),
      getProfileById(userId, req.user!.accessToken),
    ]);
    const report = buildCareerReadinessReport(skills, experiences.length, profile?.qualifications ?? []);
    res.json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
});

aiRouter.post('/career-readiness', async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const [skills, experiences, profile] = await Promise.all([
      listUserSkills(userId, req.user!.accessToken),
      listExperiencesForUser(userId, req.user!.accessToken),
      getProfileById(userId, req.user!.accessToken),
    ]);
    const report = buildCareerReadinessReport(skills, experiences.length, profile?.qualifications ?? []);
    res.json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
});

function buildCareerReadinessReport(skills: UserSkill[], experienceCount: number, qualifications: string[]) {
  const approved = skills.filter((s) => s.verificationStatus === 'approved' || s.verificationStatus === 'edited').length;
  const total = skills.length;

  const transferableScore = Math.min(100, Math.round((approved / Math.max(total, 1)) * 60 + Math.min(total * 4, 40)));
  const techScore = Math.min(100, Math.round(qualifications.length * 15 + (total > 3 ? 30 : total * 7)));
  const commScore = Math.min(100, Math.round(55 + (experienceCount > 0 ? 20 : 0) + (approved > 3 ? 15 : 0)));
  const industryScore = Math.min(100, Math.round(35 + Math.min(total * 5, 45) + (qualifications.length > 0 ? 15 : 0)));
  const resumeScore = Math.min(100, Math.round((experienceCount > 0 ? 50 : 10) + (approved > 0 ? 30 : 0) + (qualifications.length > 0 ? 20 : 0)));
  const learningScore = Math.min(100, Math.round(30 + (total > 0 ? 25 : 0) + (approved > 0 ? 25 : 0) + (qualifications.length > 0 ? 15 : 0)));

  const scores = [transferableScore, techScore, commScore, industryScore, resumeScore, learningScore];
  const overall = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);

  return {
    overallScore: overall,
    dimensions: [
      {
        name: 'Transferable Skills',
        score: transferableScore,
        description: 'Reflects how many identified skills have been reviewed and approved in your SkillDNA profile.',
        howCalculated: 'Ratio of approved to total skills, weighted by skill breadth.',
        tips: ['Review and approve pending skills in SkillDNA', 'Add skills the AI may have missed using the Manual Skill option'],
      },
      {
        name: 'Technical Skills',
        score: techScore,
        description: 'Estimates your technical and vocational skill base from qualifications and IT/technical skills.',
        howCalculated: 'Based on number of listed qualifications and presence of technical skill categories.',
        tips: ['Add relevant qualifications in Experience Intake', 'Include software tools or technical platforms you have used'],
      },
      {
        name: 'Communication',
        score: commScore,
        description: 'Estimates communication readiness based on experience description quality and skill diversity.',
        howCalculated: 'Based on experience record completeness and skill category breadth.',
        tips: ['Ensure your Experience Intake clearly describes your responsibilities', 'Add communication-category skills if relevant'],
      },
      {
        name: 'Industry Knowledge',
        score: industryScore,
        description: 'Estimates familiarity with civilian industry context based on skill volume and qualifications.',
        howCalculated: 'Based on total skill count, breadth of career interests, and qualifications.',
        tips: ['Explore Career Match to understand relevant industries', 'Use the Skill Translator to map your experience to civilian sectors'],
      },
      {
        name: 'Resume Readiness',
        score: resumeScore,
        description: 'Reflects how prepared you are to build a civilian-ready resume from your current profile.',
        howCalculated: 'Based on experience record, approved skills, and qualifications in your profile.',
        tips: ['Complete the Experience Intake if not done yet', 'Use Resume Builder to draft a civilian document from your SkillDNA'],
      },
      {
        name: 'Learning Progress',
        score: learningScore,
        description: 'Estimates upskilling readiness based on your SkillDNA profile engagement.',
        howCalculated: 'Based on skill profile completeness and verification engagement.',
        tips: ['Run Skill Gap Analysis for your target career', 'Mark learning milestones complete in Learning Roadmap'],
      },
    ],
    summary:
      overall >= 70
        ? 'Your profile shows strong transition readiness across most dimensions.'
        : overall >= 45
        ? 'Good progress. Focus on the lower-scoring dimensions to strengthen your readiness.'
        : 'Your readiness profile is in early stages. Complete Experience Intake and SkillDNA analysis first.',
    primaryRecommendation:
      experienceCount === 0
        ? 'Complete the Experience Intake to begin building your transferable skill profile.'
        : approved === 0
        ? 'Review and approve the skills identified in your SkillDNA profile to improve your readiness score.'
        : 'Run a Skill Gap Analysis for your target career to generate a personalised learning roadmap.',
    meta: {
      isSimulated: true,
      provider: 'SkillDNA Readiness Engine',
      disclaimer: 'Illustrative readiness estimates based on profile data — not a formal career or psychological assessment.',
    },
  };
}

// ===== NEW: Conversational Assistant (text + voice chat) =====
const chatMessageSchema = z.object({
  message: z.string().min(1).max(1000),
});

aiRouter.post('/chat', async (req, res, next) => {
  try {
    const parsed = chatMessageSchema.parse(req.body);
    const userId = req.user!.id;
    const [profile, skills, experiences] = await Promise.all([
      getProfileById(userId, req.user!.accessToken),
      listUserSkills(userId, req.user!.accessToken),
      listExperiencesForUser(userId, req.user!.accessToken),
    ]);

    const targetMatch = await generateCareerMatchesWithAI({
      userId,
      skills,
      careerInterests: profile?.careerInterests || [],
      yearsOfExperience: profile?.yearsOfExperience || 0,
      qualifications: profile?.qualifications || [],
    }).catch(() => null);

    const { reply, meta } = await generateChatReply({
      message: parsed.message,
      context: {
        fullName: profile?.fullName,
        skillNames: skills
          .filter((s) => s.verificationStatus !== 'rejected')
          .map((s) => s.skillName)
          .slice(0, 10),
        careerInterests: profile?.careerInterests || [],
        yearsOfExperience: profile?.yearsOfExperience || experiences[0]?.yearsOfExperience || 0,
        targetCareer: targetMatch?.matches?.[0]?.jobTitle,
      },
    });

    res.json({ success: true, data: { reply, meta } });
  } catch (err) {
    next(err);
  }
});
