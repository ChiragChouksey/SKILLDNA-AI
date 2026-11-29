import crypto from 'node:crypto';
import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { demoStore } from '../services/demoStore.js';
import {
  adminOpportunitySchema,
  adminResolveReportSchema,
  adminVerifyMentorSchema,
} from '../validators/schemas.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireAdmin);

adminRouter.get('/overview', (_req, res) => {
  const users = Array.from(demoStore.profiles.values()).map((u) => ({
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    role: u.role,
    yearsOfExperience: u.yearsOfExperience,
    deletionRequestedAt: u.deletionRequestedAt,
    createdAt: u.createdAt,
  }));

  res.json({
    success: true,
    data: {
      stats: {
        totalUsers: users.length,
        totalOpportunities: demoStore.opportunities.size,
        pendingMentors: Array.from(demoStore.mentors.values()).filter(
          (m) => m.verificationStatus === 'pending'
        ).length,
        openReports: Array.from(demoStore.reports.values()).filter((r) => r.status === 'open')
          .length,
      },
      users,
      opportunities: Array.from(demoStore.opportunities.values()),
      mentors: Array.from(demoStore.mentors.values()),
      reports: Array.from(demoStore.reports.values()),
      auditLogs: demoStore.auditLogs.slice(0, 40),
    },
  });
});

adminRouter.post('/opportunities', (req, res, next) => {
  try {
    const parsed = adminOpportunitySchema.parse(req.body);
    const now = new Date().toISOString();
    const opp = {
      id: crypto.randomUUID(),
      ...parsed,
      lastVerifiedAt: now,
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    };
    demoStore.opportunities.set(opp.id, opp);
    demoStore.addAuditLog(
      req.user!.id,
      req.user!.email,
      'ADMIN_CREATE_OPPORTUNITY',
      'opportunity',
      opp.id,
      { title: opp.title }
    );
    res.status(201).json({ success: true, data: opp });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/opportunities/:id', (req, res, next) => {
  try {
    const existing = demoStore.opportunities.get(req.params.id);
    if (!existing) throw new AppError(404, 'Opportunity not found', 'NOT_FOUND');
    const parsed = adminOpportunitySchema.partial().parse(req.body);
    const updated = {
      ...existing,
      ...parsed,
      updatedAt: new Date().toISOString(),
    };
    demoStore.opportunities.set(existing.id, updated);
    demoStore.addAuditLog(
      req.user!.id,
      req.user!.email,
      'ADMIN_UPDATE_OPPORTUNITY',
      'opportunity',
      existing.id
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/opportunities/:id', (req, res, next) => {
  try {
    const existing = demoStore.opportunities.get(req.params.id);
    if (!existing) throw new AppError(404, 'Opportunity not found', 'NOT_FOUND');
    demoStore.opportunities.delete(req.params.id);
    demoStore.addAuditLog(
      req.user!.id,
      req.user!.email,
      'ADMIN_DELETE_OPPORTUNITY',
      'opportunity',
      req.params.id
    );
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/mentors/:id/verify', (req, res, next) => {
  try {
    const mentor = demoStore.mentors.get(req.params.id);
    if (!mentor) throw new AppError(404, 'Mentor not found', 'NOT_FOUND');
    const parsed = adminVerifyMentorSchema.parse(req.body);
    const updated = {
      ...mentor,
      verificationStatus: parsed.verificationStatus,
      updatedAt: new Date().toISOString(),
    };
    demoStore.mentors.set(mentor.id, updated);
    demoStore.addAuditLog(
      req.user!.id,
      req.user!.email,
      'ADMIN_VERIFY_MENTOR',
      'mentor',
      mentor.id,
      { verificationStatus: parsed.verificationStatus }
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/reports/:id', (req, res, next) => {
  try {
    const report = demoStore.reports.get(req.params.id);
    if (!report) throw new AppError(404, 'Report not found', 'NOT_FOUND');
    const parsed = adminResolveReportSchema.parse(req.body);
    const updated = {
      ...report,
      status: parsed.status,
      resolutionNote: parsed.resolutionNote,
      updatedAt: new Date().toISOString(),
    };
    demoStore.reports.set(report.id, updated);
    demoStore.addAuditLog(
      req.user!.id,
      req.user!.email,
      'ADMIN_RESOLVE_REPORT',
      'reported_content',
      report.id,
      { status: parsed.status }
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});
