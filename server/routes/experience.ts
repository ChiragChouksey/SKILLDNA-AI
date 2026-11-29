import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  createExperienceForUser,
  listExperiencesForUser,
  updateExperienceForUser,
  updateProfileForUser,
} from '../services/dataService.js';
import { experienceInputSchema } from '../validators/schemas.js';

export const experienceRouter = Router();

experienceRouter.use(requireAuth);

experienceRouter.get('/', async (req, res, next) => {
  try {
    const list = await listExperiencesForUser(req.user!.id, req.user!.accessToken);
    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
});

experienceRouter.post('/', async (req, res, next) => {
  try {
    const parsed = experienceInputSchema.parse(req.body);
    const created = await createExperienceForUser(
      req.user!.id,
      {
        yearsOfExperience: parsed.yearsOfExperience,
        previousRole: parsed.previousRole,
        broadCategory: parsed.broadCategory,
        qualifications: parsed.qualifications,
        description: parsed.description,
        existingSkills: parsed.existingSkills,
        careerInterests: parsed.careerInterests,
        status: parsed.status,
      },
      req.user!.accessToken
    );

    await updateProfileForUser(
      req.user!.id,
      {
        yearsOfExperience: parsed.yearsOfExperience,
        broadCategory: parsed.broadCategory,
        qualifications: parsed.qualifications,
        careerInterests: parsed.careerInterests,
      },
      req.user!.accessToken
    );

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

experienceRouter.put('/:id', async (req, res, next) => {
  try {
    const parsed = experienceInputSchema.partial().parse(req.body);
    const updated = await updateExperienceForUser(
      req.user!.id,
      req.params.id,
      parsed,
      req.user!.accessToken
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});
