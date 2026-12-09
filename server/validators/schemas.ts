import { z } from 'zod';

const sensitivePattern =
  /\b(top\s*secret|ts\/sci|sci\b|classified|noforn|secret\s*clearance|opord|frago|mission\s*coordinates|deployment\s*location|troop\s*movement)\b/i;

export function assertNonSensitiveText(value: string, fieldName = 'input'): string {
  if (sensitivePattern.test(value)) {
    throw new Error(
      `${fieldName} appears to reference classified, operational, or deployment-sensitive terminology. Please describe responsibilities using general, non-sensitive civilian language.`
    );
  }
  return value;
}

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
    .regex(/[a-z]/, 'Password must include at least one lowercase letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
  yearsOfExperience: z.coerce.number().int().min(0).max(60),
  careerInterests: z.array(z.string().trim().min(1).max(80)).min(1, 'Select at least one career interest').max(15),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Privacy Policy and Terms & Conditions' }),
  }),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9\s\-()]{6,18}$/, 'Enter a valid phone number (e.g. +91 98765 43210)')
    .optional(),
});

export const loginSchema = z
  .object({
    identifier: z.string().trim().min(3, 'Email or phone number is required').max(120).optional(),
    email: z.string().trim().email('Please enter a valid email address').toLowerCase().optional(),
    password: z.string().min(1, 'Password is required').max(128),
    rememberMe: z.boolean().optional().default(false),
  })
  .transform((v) => ({
    ...v,
    identifier: (v.identifier || v.email || '').trim().toLowerCase(),
  }))
  .refine((v) => v.identifier.length > 0, { message: 'Email or phone number is required' });

export const verifyOtpSchema = z.object({
  otpId: z.string().trim().min(10).max(200),
  code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code'),
  rememberMe: z.boolean().optional().default(false),
});

export const resendOtpSchema = z.object({
  otpId: z.string().trim().min(10).max(200),
});

export const forgotPasswordSchema = z
  .object({
    identifier: z.string().trim().min(3, 'Email or phone number is required').max(120).optional(),
    email: z.string().trim().email('Please enter a valid email address').toLowerCase().optional(),
  })
  .transform((v) => ({
    ...v,
    identifier: (v.identifier || v.email || '').trim().toLowerCase(),
  }))
  .refine((v) => v.identifier.length > 0, { message: 'Email or phone number is required' });

export const resetPasswordSchema = z.object({
  otpId: z.string().trim().min(10).max(200),
  code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
    .regex(/[a-z]/, 'Password must include at least one lowercase letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
    .regex(/[a-z]/, 'Password must include at least one lowercase letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  yearsOfExperience: z.coerce.number().int().min(0).max(60).optional(),
  broadCategory: z.string().trim().max(120).optional(),
  careerInterests: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
  qualifications: z.array(z.string().trim().min(1).max(120)).max(25).optional(),
  notificationPreferences: z
    .object({
      emailUpdates: z.boolean(),
      roadmapReminders: z.boolean(),
      mentorAlerts: z.boolean(),
    })
    .optional(),
  privacySettings: z
    .object({
      profileDiscoverable: z.boolean(),
      shareAnalytics: z.boolean(),
    })
    .optional(),
});

export const experienceInputSchema = z.object({
  yearsOfExperience: z.coerce.number().int().min(0).max(60),
  previousRole: z.string().trim().max(140).optional().default(''),
  broadCategory: z.string().trim().min(2, 'Please select a work category').max(120),
  qualifications: z.array(z.string().trim().min(1).max(120)).max(25).default([]),
  description: z
    .string()
    .trim()
    .min(20, 'Please describe your experience in at least 20 characters')
    .max(5000)
    .refine((val) => !sensitivePattern.test(val), {
      message:
        'Please remove any classified, operational, or deployment-sensitive terminology and use general non-sensitive descriptions.',
    }),
  existingSkills: z.array(z.string().trim().min(1).max(80)).max(40).default([]),
  careerInterests: z.array(z.string().trim().min(1).max(80)).min(1, 'Select at least one career interest').max(15),
  status: z.enum(['draft', 'analyzed']).optional().default('draft'),
});

export const createSkillSchema = z.object({
  skillName: z.string().trim().min(2).max(100),
  category: z.string().trim().min(2).max(60),
  explanation: z.string().trim().min(5).max(800),
  supportingExperience: z.string().trim().min(3).max(800),
  suggestedCivilianCompetency: z.string().trim().min(2).max(120),
  confidenceLevel: z.coerce.number().int().min(1).max(100).default(85),
});

export const updateSkillSchema = z.object({
  skillName: z.string().trim().min(2).max(100).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  explanation: z.string().trim().min(5).max(800).optional(),
  supportingExperience: z.string().trim().min(3).max(800).optional(),
  suggestedCivilianCompetency: z.string().trim().min(2).max(120).optional(),
});

export const verifySkillSchema = z.object({
  status: z.enum(['approved', 'rejected', 'edited', 'pending']),
});

export const careerMatchRequestSchema = z.object({
  careerInterests: z.array(z.string().trim().min(1).max(80)).optional(),
});

export const skillGapRequestSchema = z.object({
  careerTitle: z.string().trim().min(2).max(120),
});

export const createRoadmapSchema = z.object({
  careerTitle: z.string().trim().min(2).max(120),
});

export const updateRoadmapItemSchema = z.object({
  status: z.enum(['not_started', 'in_progress', 'completed']).optional(),
  progressPercent: z.coerce.number().int().min(0).max(100).optional(),
  notes: z.string().max(2000).optional(),
});

export const generateResumeSchema = z.object({
  targetTitle: z.string().trim().min(2).max(120),
  previousRole: z.string().trim().max(120).optional().default('Operations & Team Supervisor'),
  experienceSummary: z.string().trim().max(4000).optional(),
});

export const saveResumeSchema = z.object({
  title: z.string().trim().min(2).max(140),
  template: z.enum(['modern-executive', 'clean-ats', 'technical-ops']).default('modern-executive'),
  content: z.object({
    personalInfo: z.object({
      fullName: z.string().trim().min(1).max(120),
      email: z.string().trim().email(),
      phone: z.string().trim().max(40).default(''),
      location: z.string().trim().max(100).default(''),
      linkedin: z.string().trim().max(180).default(''),
      targetTitle: z.string().trim().max(120).default(''),
    }),
    professionalSummary: z.string().trim().max(2500),
    transferableSkills: z.array(z.string().trim().min(1).max(80)).max(35),
    workExperience: z.array(
      z.object({
        id: z.string().min(1),
        role: z.string().trim().min(1).max(120),
        organization: z.string().trim().min(1).max(120),
        period: z.string().trim().min(1).max(80),
        bullets: z.array(z.string().trim().min(1).max(400)).max(15),
      })
    ),
    education: z.array(
      z.object({
        id: z.string().min(1),
        degree: z.string().trim().min(1).max(160),
        institution: z.string().trim().min(1).max(160),
        year: z.string().trim().max(40),
      })
    ),
    certifications: z.array(z.string().trim().min(1).max(160)).max(20),
    achievements: z.array(z.string().trim().min(1).max(300)).max(20),
  }),
});

export const mentorshipRequestSchema = z.object({
  mentorId: z.string().min(1),
  goalSummary: z.string().trim().min(5, 'Please provide a brief goal summary').max(300),
  preferredTopics: z.array(z.string().trim().min(1).max(80)).min(1, 'Select at least one topic').max(8),
  message: z.string().trim().min(15, 'Please include a thoughtful introduction (min 15 chars)').max(1500),
});

export const reportContentSchema = z.object({
  targetType: z.string().trim().min(2).max(60),
  targetId: z.string().trim().min(1).max(120),
  reason: z.string().trim().min(5).max(500),
});

export const adminOpportunitySchema = z.object({
  title: z.string().trim().min(3).max(140),
  organization: z.string().trim().min(2).max(120),
  category: z.enum(['Employment', 'Apprenticeships', 'Training', 'Certifications', 'Reskilling']),
  careerRelevance: z.array(z.string().trim().min(1).max(100)).min(1),
  location: z.string().trim().min(2).max(120),
  summary: z.string().trim().min(10).max(1500),
  requirements: z.array(z.string().trim().min(1).max(200)).default([]),
  externalUrl: z.string().trim().max(300).optional().default(''),
  sourceName: z.string().trim().min(2).max(100).default('Admin Curated'),
  isActive: z.boolean().optional().default(true),
});

export const adminVerifyMentorSchema = z.object({
  verificationStatus: z.enum(['pending', 'verified', 'rejected']),
});

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  subject: z.string().trim().min(3, 'Please enter a subject').max(160),
  category: z.enum(['veteran', 'employer', 'training_provider', 'mentor', 'organization', 'general']),
  message: z.string().trim().min(10, 'Please write a short message (min 10 characters)').max(4000),
  // Honeypot — real users never fill this; bots do.
  website: z.string().max(200).optional().default(''),
});

export const adminResolveReportSchema = z.object({
  status: z.enum(['open', 'reviewed', 'resolved', 'dismissed']),
  resolutionNote: z.string().trim().max(500).default(''),
});
