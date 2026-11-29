import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  createManualSkill,
  deleteUserSkill,
  listUserSkills,
  updateUserSkill,
} from '../services/dataService.js';
import {
  createSkillSchema,
  updateSkillSchema,
  verifySkillSchema,
} from '../validators/schemas.js';

export const skillsRouter = Router();

skillsRouter.use(requireAuth);

skillsRouter.get('/', async (req, res, next) => {
  try {
    const skills = await listUserSkills(req.user!.id, req.user!.accessToken);
    res.json({ success: true, data: skills });
  } catch (err) {
    next(err);
  }
});

skillsRouter.post('/', async (req, res, next) => {
  try {
    const parsed = createSkillSchema.parse(req.body);
    const created = await createManualSkill(req.user!.id, parsed, req.user!.accessToken);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

skillsRouter.put('/:id', async (req, res, next) => {
  try {
    const parsed = updateSkillSchema.parse(req.body);
    const updated = await updateUserSkill(
      req.user!.id,
      req.params.id,
      { ...parsed, verificationStatus: 'edited' },
      req.user!.accessToken
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

skillsRouter.post('/:id/verify', async (req, res, next) => {
  try {
    const parsed = verifySkillSchema.parse(req.body);
    const updated = await updateUserSkill(
      req.user!.id,
      req.params.id,
      { verificationStatus: parsed.status },
      req.user!.accessToken
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

skillsRouter.delete('/:id', async (req, res, next) => {
  try {
    await deleteUserSkill(req.user!.id, req.params.id, req.user!.accessToken);
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
});

// ===== NEW: Skill Evidence Builder =====
skillsRouter.get('/evidence', async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const skills = await listUserSkills(userId, req.user!.accessToken);

    const evidence = skills.map((sk) => ({
      skillId: sk.id,
      skillName: sk.skillName,
      civilianRelevance: `${sk.skillName} is a valued competency in civilian roles such as ${sk.suggestedCivilianCompetency}. Employers across multiple industries recognise this capability as a key differentiator.`,
      exampleAchievement: buildAchievementStatement(sk.skillName, sk.category),
      evidenceSuggestions: buildEvidenceSuggestions(sk.category),
      resumeReadyWording: buildResumeWording(sk.skillName, sk.suggestedCivilianCompetency, sk.supportingExperience),
    }));

    res.json({ success: true, data: evidence });
  } catch (err) {
    next(err);
  }
});

function buildAchievementStatement(skillName: string, category: string): string {
  const contexts: Record<string, string> = {
    Leadership: `Directed a team of [X] personnel in [relevant context], resulting in consistent on-time delivery of [operational/project] objectives. Applied ${skillName} to mentor junior team members and maintain high performance standards.`,
    Operations: `Coordinated [operational/process] workflows across [X] departments, ensuring reliable delivery of [outcome]. Applied ${skillName} to streamline processes and reduce [delays/errors/downtime] by [X]%.`,
    'Resource Management': `Managed allocation of [equipment/budget/personnel] across [scope], maintaining operational readiness within [constraints]. Applied ${skillName} to optimise resource utilisation and prevent bottlenecks.`,
    Planning: `Developed and executed [planning/scheduling] frameworks for a [X]-person operation, ensuring [X]% on-schedule completion. Applied ${skillName} to anticipate risks and build contingency plans.`,
    Communication: `Prepared and delivered [reports/briefings/documentation] to [stakeholders/team], ensuring clear information flow across [scope]. Applied ${skillName} to support informed decision-making.`,
    Logistics: `Coordinated logistics for [operational scope], tracking [X] assets and maintaining [X]% inventory accuracy. Applied ${skillName} to minimise supply chain disruptions.`,
    Technical: `Maintained [system/equipment] availability at [X]% uptime, performing diagnostics and implementing corrective actions. Applied ${skillName} to reduce downtime and document recurring issues.`,
  };
  return contexts[category] || `Demonstrated ${skillName} in a [context] environment, contributing to [outcome] through [approach]. [Add specific details from your own experience to strengthen this statement.]`;
}

function buildEvidenceSuggestions(category: string): string[] {
  const base = [
    'Any performance appraisals or supervisor evaluations you have received',
    'Records of tasks, projects, or responsibilities you managed',
    'Certificates or completion records from training programmes',
  ];
  const categoryExtras: Record<string, string[]> = {
    Leadership: ['Team rosters or schedules you created or managed', 'Written testimonials from team members or supervisors'],
    Operations: ['Process documentation or standard operating procedures you authored', 'Reports showing operational outcomes or efficiency improvements'],
    'Resource Management': ['Inventory or asset tracking records you maintained', 'Procurement or requisition forms you completed'],
    Planning: ['Project plans, timelines, or Gantt charts you produced', 'Risk registers or contingency plans you authored'],
    Communication: ['Reports, presentations, or briefings you prepared', 'Meeting minutes or communication records you kept'],
    Logistics: ['Shipping, receiving, or movement records you managed', 'Supplier correspondence or vendor coordination logs'],
    Technical: ['Maintenance logs or service records you completed', 'Technical documentation or troubleshooting guides you produced'],
  };
  return [...base, ...(categoryExtras[category] || [])];
}

function buildResumeWording(skillName: string, competency: string, supportingExp: string): string {
  const short = supportingExp.length > 80 ? supportingExp.slice(0, 80) + '...' : supportingExp;
  return `Demonstrated ${skillName} (${competency}) through [context: ${short}]. [Quantify your impact where verifiable — e.g. team size, duration, scope of responsibility.]`;
}
