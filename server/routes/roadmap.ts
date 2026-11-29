import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  createOrReplaceRoadmap,
  getRoadmapForUser,
  listUserSkills,
  resetIncompleteRoadmapItems,
  updateRoadmapItemForUser,
} from '../services/dataService.js';
import { generateSkillGapWithAI } from '../services/aiService.js';
import { createRoadmapSchema, updateRoadmapItemSchema } from '../validators/schemas.js';

export const roadmapRouter = Router();

roadmapRouter.use(requireAuth);

roadmapRouter.get('/', async (req, res, next) => {
  try {
    const roadmap = await getRoadmapForUser(req.user!.id);
    res.json({ success: true, data: roadmap });
  } catch (err) {
    next(err);
  }
});

roadmapRouter.post('/', async (req, res, next) => {
  try {
    const parsed = createRoadmapSchema.parse(req.body);
    const skills = await listUserSkills(req.user!.id, req.user!.accessToken);
    const { report } = await generateSkillGapWithAI({
      userId: req.user!.id,
      careerTitle: parsed.careerTitle,
      skills,
      qualifications: [],
    });
    const roadmap = await createOrReplaceRoadmap(
      req.user!.id,
      parsed.careerTitle,
      report.skillsRequiringImprovement.map((s) => ({ skill: s.skill, reason: s.relevance }))
    );
    res.status(201).json({ success: true, data: roadmap });
  } catch (err) {
    next(err);
  }
});

roadmapRouter.put('/items/:id', async (req, res, next) => {
  try {
    const parsed = updateRoadmapItemSchema.parse(req.body);
    const updated = await updateRoadmapItemForUser(req.user!.id, req.params.id, parsed);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

roadmapRouter.post('/reset-incomplete', async (req, res, next) => {
  try {
    const updated = await resetIncompleteRoadmapItems(req.user!.id);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});
