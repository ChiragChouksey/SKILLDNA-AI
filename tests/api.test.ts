import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Force deterministic engine + demo OTP delivery in tests regardless of local .env keys
vi.hoisted(() => {
  process.env.GEMINI_API_KEY = '';
  process.env.AI_PROVIDER = 'mock';
});
import { createApp } from '../server/app.js';
import { demoStore } from '../server/services/demoStore.js';

const app = createApp();

/** Logs in and completes the OTP challenge (Demo Mode returns devOtp). */
async function loginAndGetToken(email: string, password: string): Promise<string> {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ identifier: email, password });
  expect(res.status).toBe(200);
  if (res.body.data.requiresOtp) {
    const code = res.body.data.devOtp as string;
    expect(code).toBeTruthy();
    const verify = await request(app)
      .post('/api/auth/verify-otp')
      .send({ otpId: res.body.data.otpId, code });
    expect(verify.status).toBe(200);
    return verify.body.data.token as string;
  }
  return res.body.data.token as string;
}

/** Registers a new account and completes the OTP challenge to get a token. */
async function registerAndGetToken(payload: Record<string, unknown>): Promise<string> {
  const reg = await request(app).post('/api/auth/register').send(payload);
  expect(reg.status).toBe(201);
  if (reg.body.data.requiresOtp) {
    const verify = await request(app)
      .post('/api/auth/verify-otp')
      .send({ otpId: reg.body.data.otpId, code: reg.body.data.devOtp });
    expect(verify.status).toBe(200);
    return verify.body.data.token as string;
  }
  return reg.body.data.token as string;
}

describe('SkillDNA AI Backend API & Security', () => {
  beforeEach(() => {
    demoStore.reset();
  });

  it('serves health check with demo mode status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.isDemoMode).toBe(true);
  });

  it('rejects unauthenticated access to protected endpoints', async () => {
    const res = await request(app).get('/api/profile');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects invalid password for demo user (does not accept arbitrary passwords)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alex.morgan@demo.skilldna.local', password: 'WrongPassword1' });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('logs in Alex Morgan with valid demo credentials and loads dashboard', async () => {
    const token = await loginAndGetToken('alex.morgan@demo.skilldna.local', 'VeteranDemo!2026');

    const dash = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${token}`);
    expect(dash.status).toBe(200);
    expect(dash.body.data.profile.fullName).toBe('Alex Morgan');
    expect(dash.body.data.summary.identifiedSkillsCount).toBeGreaterThan(0);
  });

  it('enforces admin role on /api/admin/* (ordinary user gets 403, admin gets 200)', async () => {
    const userToken = await loginAndGetToken('alex.morgan@demo.skilldna.local', 'VeteranDemo!2026');

    const forbidden = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${userToken}`);
    expect(forbidden.status).toBe(403);

    const adminToken = await loginAndGetToken('admin@demo.skilldna.local', 'AdminDemo!2026');

    const ok = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(ok.status).toBe(200);
    expect(ok.body.data.stats.totalUsers).toBeGreaterThanOrEqual(2);
  });

  it('enforces resource ownership between different users and blocks sensitive military input', async () => {
    const userBToken = await registerAndGetToken({
      fullName: 'Casey Jordan',
      email: 'casey.jordan@example.com',
      password: 'Password123',
      yearsOfExperience: 5,
      careerInterests: ['Operations Coordinator'],
      consentAccepted: true,
    });

    const sensitive = await request(app)
      .post('/api/ai/analyze-experience')
      .set('Authorization', `Bearer ${userBToken}`)
      .send({
        yearsOfExperience: 5,
        broadCategory: 'Operations & Logistics Management',
        description: 'Handled TOP SECRET deployment location coordinates for unit.',
        careerInterests: ['Operations Coordinator'],
      });
    expect(sensitive.status).toBe(400);

    const hijack = await request(app)
      .post('/api/skills/sk-leadership/verify')
      .set('Authorization', `Bearer ${userBToken}`)
      .send({ status: 'rejected' });
    expect(hijack.status).toBe(403);

    const analyze = await request(app)
      .post('/api/ai/analyze-experience')
      .set('Authorization', `Bearer ${userBToken}`)
      .send({
        yearsOfExperience: 5,
        broadCategory: 'Operations & Logistics Management',
        description: 'Coordinated teams, organized schedules, and managed equipment inventory.',
        existingSkills: ['Scheduling'],
        careerInterests: ['Operations Coordinator'],
      });
    expect(analyze.status).toBe(200);
    expect(analyze.body.data.skills.length).toBeGreaterThanOrEqual(3);
  });

  it('executes full end-to-end transition workflow for a newly registered user', async () => {
    const token = await registerAndGetToken({
      fullName: 'Taylor Reed',
      email: 'taylor.reed@example.com',
      password: 'Password123',
      yearsOfExperience: 7,
      careerInterests: ['Project Coordinator'],
      consentAccepted: true,
    });

    // 1. Experience analysis -> SkillDNA + Career Matches
    const analyze = await request(app)
      .post('/api/ai/analyze-experience')
      .set('Authorization', `Bearer ${token}`)
      .send({
        yearsOfExperience: 7,
        previousRole: 'Operations Supervisor',
        broadCategory: 'Operations & Logistics Management',
        description:
          'Coordinated cross-functional teams, planned schedules, managed resources, and maintained administrative documentation.',
        existingSkills: ['Team Coordination'],
        careerInterests: ['Project Coordinator'],
      });
    expect(analyze.status).toBe(200);
    const firstSkillId = analyze.body.data.skills[0].id as string;
    const firstCareerId = analyze.body.data.careerMatches[0].id as string;

    // 2. Skill verification & editing
    const verify = await request(app)
      .post(`/api/skills/${firstSkillId}/verify`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'approved' });
    expect(verify.status).toBe(200);
    expect(verify.body.data.verificationStatus).toBe('approved');

    const editSkill = await request(app)
      .put(`/api/skills/${firstSkillId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ explanation: 'Edited explanation verified by candidate.' });
    expect(editSkill.status).toBe(200);
    expect(editSkill.body.data.verificationStatus).toBe('edited');

    // 3. Career save & prefer
    const saveCareer = await request(app)
      .post(`/api/careers/${firstCareerId}/save`)
      .set('Authorization', `Bearer ${token}`);
    expect(saveCareer.status).toBe(200);
    expect(saveCareer.body.data.isSaved).toBe(true);

    // 4. Skill gap analysis
    const gap = await request(app)
      .post('/api/ai/skill-gap')
      .set('Authorization', `Bearer ${token}`)
      .send({ careerTitle: 'Project Coordinator' });
    expect(gap.status).toBe(200);
    expect(gap.body.data.report.careerTitle).toBe('Project Coordinator');

    // 5. Learning roadmap create, update & reset incomplete
    const rmCreate = await request(app)
      .post('/api/roadmap')
      .set('Authorization', `Bearer ${token}`)
      .send({ careerTitle: 'Project Coordinator' });
    expect(rmCreate.status).toBe(201);
    const itemId = rmCreate.body.data.items[0].id as string;

    const rmUpdate = await request(app)
      .put(`/api/roadmap/items/${itemId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'completed', progressPercent: 100, notes: 'Done!' });
    expect(rmUpdate.status).toBe(200);
    expect(rmUpdate.body.data.items[0].status).toBe('completed');

    // 6. Resume AI draft + save + update
    const genRes = await request(app)
      .post('/api/ai/generate-resume')
      .set('Authorization', `Bearer ${token}`)
      .send({ targetTitle: 'Project Coordinator' });
    expect(genRes.status).toBe(200);

    const savedRes = await request(app)
      .post('/api/resumes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Project Coordinator Resume',
        template: 'modern-executive',
        content: genRes.body.data.content,
      });
    expect(savedRes.status).toBe(201);

    // 7. Mentorship request & Opportunity save & JSON export
    const mentorReq = await request(app)
      .post('/api/mentorship-requests')
      .set('Authorization', `Bearer ${token}`)
      .send({
        mentorId: 'mentor-1',
        goalSummary: 'Transitioning to Project Coordinator',
        preferredTopics: ['Resume Review'],
        message: 'Hello, I would appreciate feedback on translating my operations experience.',
      });
    expect(mentorReq.status).toBe(201);

    const oppSave = await request(app)
      .post('/api/opportunities/opp-1/save')
      .set('Authorization', `Bearer ${token}`);
    expect(oppSave.status).toBe(200);
    expect(oppSave.body.data.saved).toBe(true);

    const exported = await request(app)
      .get('/api/profile/export')
      .set('Authorization', `Bearer ${token}`);
    expect(exported.status).toBe(200);
    expect(exported.body.data.resumes.length).toBe(1);
  });

  it('supports Skill Translator, Career Readiness, Skill Evidence, and Transition Bridge', async () => {
    const token = await loginAndGetToken('alex.morgan@demo.skilldna.local', 'VeteranDemo!2026');

    // 1. Skill Translator
    const translateRes = await request(app)
      .post('/api/ai/translate-skill')
      .set('Authorization', `Bearer ${token}`)
      .send({
        description: 'Coordinated personnel, schedules, resources, and daily operational activities.',
      });
    expect(translateRes.status).toBe(200);
    expect(translateRes.body.data.translation.civilianTitle).toBeTruthy();
    expect(Array.isArray(translateRes.body.data.translation.industries)).toBe(true);
    expect(translateRes.body.data.meta.isSimulated).toBe(true);

    // Sensitive term rejection
    const sensitiveTranslate = await request(app)
      .post('/api/ai/translate-skill')
      .set('Authorization', `Bearer ${token}`)
      .send({
        description: 'Managed TOP SECRET deployment location operations and classified briefings.',
      });
    expect(sensitiveTranslate.status).toBe(400);

    // 2. Career Readiness
    const readinessRes = await request(app)
      .get('/api/ai/career-readiness')
      .set('Authorization', `Bearer ${token}`);
    expect(readinessRes.status).toBe(200);
    expect(readinessRes.body.data.dimensions).toHaveLength(6);
    expect(readinessRes.body.data.meta.isSimulated).toBe(true);

    // 3. Skill Evidence Builder
    const evidenceRes = await request(app)
      .get('/api/skills/evidence')
      .set('Authorization', `Bearer ${token}`);
    expect(evidenceRes.status).toBe(200);
    expect(evidenceRes.body.data.length).toBeGreaterThan(0);
    expect(evidenceRes.body.data[0].resumeReadyWording).toBeTruthy();

    // 4. Transition Bridge
    const bridgeRes = await request(app)
      .get('/api/transition-bridge')
      .set('Authorization', `Bearer ${token}`);
    expect(bridgeRes.status).toBe(200);
    expect(bridgeRes.body.data.phases).toHaveLength(6);
    expect(bridgeRes.body.data.nextAction.to).toBeTruthy();
  });

  it('requires OTP verification after valid credentials and rejects wrong codes', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'alex.morgan@demo.skilldna.local', password: 'VeteranDemo!2026' });
    expect(login.status).toBe(200);
    expect(login.body.data.requiresOtp).toBe(true);
    expect(login.body.data.channel).toBe('email');
    expect(login.body.data.destination).toContain('*');
    expect(login.body.data.token).toBeUndefined();

    const otpId = login.body.data.otpId as string;
    const wrong = await request(app)
      .post('/api/auth/verify-otp')
      .send({ otpId, code: '000000' });
    // Wrong code is rejected (dev code is random; 000000 could theoretically match, so retry-safe check)
    if (login.body.data.devOtp === '000000') {
      expect([200, 400]).toContain(wrong.status);
    } else {
      expect(wrong.status).toBe(400);
    }

    const right = await request(app)
      .post('/api/auth/verify-otp')
      .send({ otpId, code: login.body.data.devOtp });
    expect(right.status).toBe(200);
    expect(right.body.data.token).toBeTruthy();
    expect(right.body.data.user.email).toBe('alex.morgan@demo.skilldna.local');

    // OTP is single-use
    const reuse = await request(app)
      .post('/api/auth/verify-otp')
      .send({ otpId, code: login.body.data.devOtp });
    expect(reuse.status).toBe(400);
  });

  it('supports phone-number login with SMS OTP channel for registered phone', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      fullName: 'Phone User',
      email: 'phone.user@example.com',
      password: 'Password123',
      phone: '+91 98765 43210',
      yearsOfExperience: 3,
      careerInterests: ['Operations Coordinator'],
      consentAccepted: true,
    });
    expect(reg.status).toBe(201);
    // Register itself now requires OTP too — complete it so the account is verified
    if (reg.body.data.requiresOtp) {
      await request(app)
        .post('/api/auth/verify-otp')
        .send({ otpId: reg.body.data.otpId, code: reg.body.data.devOtp });
    }

    const login = await request(app)
      .post('/api/auth/login')
      .send({ identifier: '+919876543210', password: 'Password123' });
    expect(login.status).toBe(200);
    expect(login.body.data.requiresOtp).toBe(true);
    expect(login.body.data.channel).toBe('sms');

    const verify = await request(app)
      .post('/api/auth/verify-otp')
      .send({ otpId: login.body.data.otpId, code: login.body.data.devOtp });
    expect(verify.status).toBe(200);
    expect(verify.body.data.user.email).toBe('phone.user@example.com');
  });

  it('resets password via forgot-password OTP flow', async () => {
    const forgot = await request(app)
      .post('/api/auth/forgot-password')
      .send({ identifier: 'alex.morgan@demo.skilldna.local' });
    expect(forgot.status).toBe(200);
    expect(forgot.body.data.requiresOtp).toBe(true);
    expect(forgot.body.data.channel).toBe('email');

    // Old password must fail after reset; new password must work
    const reset = await request(app)
      .post('/api/auth/reset-password')
      .send({
        otpId: forgot.body.data.otpId,
        code: forgot.body.data.devOtp,
        newPassword: 'NewPass123',
      });
    expect(reset.status).toBe(200);
    expect(reset.body.data.token).toBeTruthy();

    const oldLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'alex.morgan@demo.skilldna.local', password: 'VeteranDemo!2026' });
    expect(oldLogin.status).toBe(401);

    const newLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'alex.morgan@demo.skilldna.local', password: 'NewPass123' });
    expect(newLogin.status).toBe(200);
    expect(newLogin.body.data.requiresOtp).toBe(true);
  });

  it('accepts valid contact submissions and rejects invalid payloads', async () => {
    const before = demoStore.contactSubmissions.size;

    const ok = await request(app)
      .post('/api/contact')
      .send({
        fullName: 'Test Inquirer',
        email: 'inquirer@example.com',
        subject: 'Partnership question',
        category: 'employer',
        message: 'We would like to discuss hiring transitioning veterans.',
      });
    expect(ok.status).toBe(201);
    expect(ok.body.data.message).toContain('received');
    expect(demoStore.contactSubmissions.size).toBe(before + 1);

    const invalid = await request(app)
      .post('/api/contact')
      .send({ fullName: 'X', email: 'not-an-email', subject: '', category: 'bogus', message: 'hi' });
    expect(invalid.status).toBe(400);

    // Honeypot submissions return success but are not stored
    const honeypot = await request(app)
      .post('/api/contact')
      .send({
        fullName: 'Spam Bot',
        email: 'spam@example.com',
        subject: 'Buy now',
        category: 'general',
        message: 'This is automated spam content.',
        website: 'https://spam.example',
      });
    expect(honeypot.status).toBe(201);
    expect(demoStore.contactSubmissions.size).toBe(before + 1);
  });
});
