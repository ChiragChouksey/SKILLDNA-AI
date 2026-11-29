import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  listCareerMatches,
  selectPreferredCareer,
  toggleCareerSaved,
} from '../services/dataService.js';

export const careersRouter = Router();

careersRouter.use(requireAuth);

careersRouter.get('/', async (req, res, next) => {
  try {
    const matches = await listCareerMatches(req.user!.id);
    res.json({ success: true, data: matches });
  } catch (err) {
    next(err);
  }
});

careersRouter.post('/:id/save', async (req, res, next) => {
  try {
    const updated = await toggleCareerSaved(req.user!.id, req.params.id);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

careersRouter.post('/:id/prefer', async (req, res, next) => {
  try {
    const updated = await selectPreferredCareer(req.user!.id, req.params.id);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});
