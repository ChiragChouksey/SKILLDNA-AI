import { Router } from 'express';
import { env } from '../config/env.js';
import { contactRateLimiter } from '../middleware/rateLimiter.js';
import { contactSchema } from '../validators/schemas.js';
import {
  createContactSubmission,
  markContactNotificationSent,
} from '../services/dataService.js';
import { sendEmailMessage } from '../services/otpService.js';

export const contactRouter = Router();

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

contactRouter.post('/', contactRateLimiter, async (req, res, next) => {
  try {
    const parsed = contactSchema.parse(req.body);

    // Honeypot: pretend success for bots without storing or notifying.
    if (parsed.website) {
      res.status(201).json({
        success: true,
        data: { message: 'Thank you — your message has been received.' },
      });
      return;
    }

    const submission = await createContactSubmission({
      fullName: parsed.fullName,
      email: parsed.email,
      subject: parsed.subject,
      category: parsed.category,
      message: parsed.message,
    });

    // Notify the team inbox. Delivery failure must not lose the submission.
    const categoryLabel = parsed.category.replace(/_/g, ' ');
    const result = await sendEmailMessage(
      env.contactNotificationEmail,
      `[SkillDNA AI Contact] ${parsed.subject}`,
      [
        `New contact form submission`,
        ``,
        `Name: ${parsed.fullName}`,
        `Email: ${parsed.email}`,
        `Category: ${categoryLabel}`,
        `Subject: ${parsed.subject}`,
        `Submission ID: ${submission.id}`,
        `Received: ${submission.createdAt}`,
        ``,
        `Message:`,
        parsed.message,
      ].join('\n'),
      `<div style="font-family:system-ui,sans-serif;max-width:560px">` +
        `<h2 style="color:#172d35">New SkillDNA AI contact submission</h2>` +
        `<table style="border-collapse:collapse;font-size:14px">` +
        `<tr><td style="padding:4px 12px 4px 0;color:#67746d">Name</td><td>${escapeHtml(parsed.fullName)}</td></tr>` +
        `<tr><td style="padding:4px 12px 4px 0;color:#67746d">Email</td><td><a href="mailto:${escapeHtml(parsed.email)}">${escapeHtml(parsed.email)}</a></td></tr>` +
        `<tr><td style="padding:4px 12px 4px 0;color:#67746d">Category</td><td>${escapeHtml(categoryLabel)}</td></tr>` +
        `<tr><td style="padding:4px 12px 4px 0;color:#67746d">Subject</td><td>${escapeHtml(parsed.subject)}</td></tr>` +
        `<tr><td style="padding:4px 12px 4px 0;color:#67746d">ID</td><td>${submission.id}</td></tr>` +
        `</table>` +
        `<p style="margin-top:16px;padding:12px;background:#f5f3ed;border-radius:8px;white-space:pre-wrap">${escapeHtml(parsed.message)}</p>` +
        `</div>`
    );

    if (result.ok) {
      await markContactNotificationSent(submission.id);
      submission.notificationSent = true;
    } else {
      console.error(`[Contact] Notification email failed: ${result.error}`);
    }

    res.status(201).json({
      success: true,
      data: {
        message: 'Thank you — your message has been received. We will get back to you soon.',
        notificationSent: result.ok,
      },
    });
  } catch (err) {
    next(err);
  }
});
