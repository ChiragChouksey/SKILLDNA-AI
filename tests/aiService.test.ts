import { describe, expect, it, vi } from 'vitest';

// Force deterministic engine in tests regardless of local .env keys
vi.hoisted(() => {
  process.env.GEMINI_API_KEY = '';
  process.env.AI_PROVIDER = 'mock';
});

import {
  analyzeExperienceWithAI,
  generateCareerMatchesWithAI,
  generateResumeWithAI,
} from '../server/services/aiService.js';

describe('SkillDNA AI Service (Deterministic Demo Mode)', () => {
  it('extracts relevant civilian skills from non-sensitive operations description', async () => {
    const result = await analyzeExperienceWithAI({
      description: 'Coordinated teams, managed resources, organized schedules and supervised administrative operations.',
      broadCategory: 'Operations & Logistics Management',
      yearsOfExperience: 12,
      existingSkills: ['Team Coordination'],
      qualifications: ['Safety Readiness'],
    });

    expect(result.meta.isSimulated).toBe(true);
    expect(result.skills.length).toBeGreaterThanOrEqual(4);
    const names = result.skills.map((s) => s.skillName);
    expect(names).toContain('Team Leadership');
    expect(names).toContain('Operations Coordination');
    expect(names).toContain('Resource Management');
    expect(names).toContain('Scheduling & Planning');
  });

  it('never fabricates education or certifications when generating a resume draft', async () => {
    const res = await generateResumeWithAI({
      fullName: 'Test Veteran',
      email: 'vet@example.com',
      targetTitle: 'Operations Coordinator',
      previousRole: 'Team Supervisor',
      yearsOfExperience: 6,
      verifiedSkills: [
        {
          id: '1',
          userId: 'u1',
          experienceId: null,
          skillName: 'Team Leadership',
          category: 'Leadership',
          explanation: 'Led teams',
          supportingExperience: 'Supervised daily shifts',
          suggestedCivilianCompetency: 'Team Leadership',
          confidenceLevel: 90,
          verificationStatus: 'approved',
          source: 'ai',
          createdAt: '',
          updatedAt: '',
        },
      ],
      qualifications: ['First Aid'],
      experienceSummary: 'Supervised daily operations and shift schedules.',
    });

    expect(res.content.education).toEqual([]);
    expect(res.content.certifications).toEqual(['First Aid']);
    expect(res.content.transferableSkills).toContain('Team Leadership');
  });

  it('ranks career families relevant to verified skills and interests', async () => {
    const res = await generateCareerMatchesWithAI({
      userId: 'u1',
      skills: [],
      careerInterests: ['Logistics Coordinator'],
      yearsOfExperience: 8,
      qualifications: [],
    });

    expect(res.matches.length).toBeGreaterThanOrEqual(3);
    expect(res.matches[0].matchScore).toBeGreaterThan(0);
  });
});
