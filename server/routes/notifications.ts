import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  listNotificationsForUser,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/dataService.js';

export const notificationsRouter = Router();

notificationsRouter.use(requireAuth);

notificationsRouter.get('/', (req, res) => {
  const list = listNotificationsForUser(req.user!.id);
  res.json({ success: true, data: list });
});

notificationsRouter.put('/:id/read', (req, res, next) => {
  try {
    const updated = markNotificationRead(req.user!.id, req.params.id);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

notificationsRouter.post('/read-all', (req, res) => {
  markAllNotificationsRead(req.user!.id);
  res.json({ success: true, data: { updated: true } });
});
