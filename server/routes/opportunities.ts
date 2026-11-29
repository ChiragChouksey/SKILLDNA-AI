import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  createReport,
  getSavedOpportunityIds,
  listOpportunities,
  toggleSavedOpportunity,
} from '../services/dataService.js';
import { reportContentSchema } from '../validators/schemas.js';

export const opportunitiesRouter = Router();

opportunitiesRouter.use(requireAuth);

opportunitiesRouter.get('/opportunities', async (req, res, next) => {
  try {
    const [opportunities, savedIds] = await Promise.all([
      listOpportunities(false),
      getSavedOpportunityIds(req.user!.id),
    ]);
    res.json({
      success: true,
      data: opportunities.map((o) => ({
        ...o,
        isSaved: savedIds.includes(o.id),
      })),
    });
  } catch (err) {
    next(err);
  }
});

opportunitiesRouter.post('/opportunities/:id/save', async (req, res, next) => {
  try {
    const result = await toggleSavedOpportunity(req.user!.id, req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

opportunitiesRouter.post('/reports', async (req, res, next) => {
  try {
    const parsed = reportContentSchema.parse(req.body);
    const created = createReport(req.user!.id, parsed);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});
