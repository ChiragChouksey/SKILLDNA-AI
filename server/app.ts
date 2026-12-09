import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { adminRouter } from './routes/admin.js';
import { aiRouter } from './routes/ai.js';
import { authRouter } from './routes/auth.js';
import { careersRouter } from './routes/careers.js';
import { contactRouter } from './routes/contact.js';
import { experienceRouter } from './routes/experience.js';
import { mentorshipRouter } from './routes/mentorship.js';
import { notificationsRouter } from './routes/notifications.js';
import { opportunitiesRouter } from './routes/opportunities.js';
import { profileRouter } from './routes/profile.js';
import { resumesRouter } from './routes/resumes.js';
import { roadmapRouter } from './routes/roadmap.js';
import { skillsRouter } from './routes/skills.js';
import { transitionBridgeRouter } from './routes/transitionBridge.js';

export function createApp() {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        const vercelPreview =
          env.isDemoMode && !!origin && /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.vercel\.app$/.test(origin);
        if (!origin || env.corsOrigins.includes(origin) || vercelPreview) {
          callback(null, true);
        } else {
          callback(new Error('Origin not allowed by CORS'));
        }
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        service: 'SkillDNA AI API',
        isDemoMode: env.isDemoMode,
        timestamp: new Date().toISOString(),
      },
    });
  });

  app.use('/api/contact', contactRouter);
  app.use('/api/auth', authRouter);
  app.use('/api', profileRouter);
  app.use('/api/experience', experienceRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/skills', skillsRouter);
  app.use('/api/careers', careersRouter);
  app.use('/api/roadmap', roadmapRouter);
  app.use('/api/resumes', resumesRouter);
  app.use('/api', mentorshipRouter);
  app.use('/api', opportunitiesRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/transition-bridge', transitionBridgeRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
