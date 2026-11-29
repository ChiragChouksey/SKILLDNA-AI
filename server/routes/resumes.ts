import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  createResumeForUser,
  deleteResumeForUser,
  listResumesForUser,
  updateResumeForUser,
} from '../services/dataService.js';
import { saveResumeSchema } from '../validators/schemas.js';

export const resumesRouter = Router();

resumesRouter.use(requireAuth);

resumesRouter.get('/', async (req, res, next) => {
  try {
    const resumes = await listResumesForUser(req.user!.id);
    res.json({ success: true, data: resumes });
  } catch (err) {
    next(err);
  }
});

resumesRouter.post('/', async (req, res, next) => {
  try {
    const parsed = saveResumeSchema.parse(req.body);
    const created = await createResumeForUser(req.user!.id, parsed);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

resumesRouter.put('/:id', async (req, res, next) => {
  try {
    const parsed = saveResumeSchema.parse(req.body);
    const updated = await updateResumeForUser(req.user!.id, req.params.id, parsed);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

resumesRouter.delete('/:id', async (req, res, next) => {
  try {
    await deleteResumeForUser(req.user!.id, req.params.id);
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
});
