import dotenv from 'dotenv';

dotenv.config();

const hasSupabase = Boolean(
  process.env.SUPABASE_URL?.trim() &&
    process.env.SUPABASE_ANON_KEY?.trim() &&
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
);

const explicitDemo = process.env.DEMO_MODE === 'true';

export const env = {
  port: Number(process.env.PORT || 3001),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  isDemoMode: explicitDemo || !hasSupabase,
  hasSupabase,
  demoSessionSecret:
    process.env.DEMO_SESSION_SECRET || 'skilldna-demo-ephemeral-signing-key-change-in-prod',
  supabaseUrl: process.env.SUPABASE_URL?.trim() || '',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY?.trim() || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '',
  aiProvider: (process.env.AI_PROVIDER || 'gemini').toLowerCase(),
  geminiApiKey: process.env.GEMINI_API_KEY?.trim() || '',
  geminiModel: process.env.GEMINI_MODEL?.trim() || 'gemini-2.0-flash',
  otpEnabled: process.env.OTP_ENABLED !== 'false',
  resendApiKey: process.env.RESEND_API_KEY?.trim() || '',
  otpFromEmail:
    process.env.OTP_FROM_EMAIL?.trim() || 'SkillDNA AI <onboarding@resend.dev>',
  msg91AuthKey: process.env.MSG91_AUTHKEY?.trim() || '',
  msg91TemplateId: process.env.MSG91_TEMPLATE_ID?.trim() || '',
  contactNotificationEmail:
    process.env.CONTACT_NOTIFICATION_EMAIL?.trim() || 'chiragchouksey0809@gmail.com',
  contactFromEmail: process.env.CONTACT_FROM_EMAIL?.trim() || '',
};
