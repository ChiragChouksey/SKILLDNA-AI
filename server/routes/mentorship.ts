import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  createMentorshipRequest,
  getProfileById,
  listMentorNetworks,
  listMentors,
  listMentorshipRequestsForUser,
  listUserSkills,
} from '../services/dataService.js';
import { mentorshipRequestSchema } from '../validators/schemas.js';
import type { Mentor } from '../types/domain.js';

export const mentorshipRouter = Router();

mentorshipRouter.use(requireAuth);

mentorshipRouter.get('/mentors', async (_req, res, next) => {
  try {
    const mentors = await listMentors();
    res.json({ success: true, data: mentors });
  } catch (err) {
    next(err);
  }
});

mentorshipRouter.get('/mentorship-requests', async (req, res, next) => {
  try {
    const requests = await listMentorshipRequestsForUser(req.user!.id);
    res.json({ success: true, data: requests });
  } catch (err) {
    next(err);
  }
});

mentorshipRouter.post('/mentorship-requests', async (req, res, next) => {
  try {
    const parsed = mentorshipRequestSchema.parse(req.body);
    const created = await createMentorshipRequest(req.user!.id, parsed);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

// ===== Mentor Matching + Real Networks =====
function scoreMentor(mentor: Mentor, userSkills: string[], interests: string[], targetTitle?: string): { score: number; reasons: string[] } {
  const skillSet = userSkills.map((s) => s.toLowerCase());
  const interestSet = interests.map((s) => s.toLowerCase());
  const reasons: string[] = [];
  let score = 20;

  const hits: string[] = [];
  for (const area of mentor.areasOfExpertise) {
    const a = area.toLowerCase();
    const matched = skillSet.some((s) => a.includes(s.split(' ')[0]) || s.includes(a.split(' ')[0]));
    if (matched) hits.push(area);
  }
  if (hits.length > 0) {
    score += Math.min(40, hits.length * 13);
    reasons.push(`Shares expertise with your skills: ${hits.slice(0, 2).join(', ')}`);
  }

  const interestHits = mentor.areasOfExpertise.filter((area) =>
    interestSet.some((i) => area.toLowerCase().includes(i) || i.includes(area.toLowerCase().split(' ')[0]))
  );
  if (interestHits.length > 0) {
    score += Math.min(20, interestHits.length * 10);
    reasons.push('Aligns with your stated career interests');
  }

  if (targetTitle) {
    const t = targetTitle.toLowerCase();
    const mentorText = `${mentor.professionalBackground} ${mentor.areasOfExpertise.join(' ')}`.toLowerCase();
    if (mentorText.includes(t.split(' ')[0]) || t.split(' ').some((w) => w.length > 4 && mentorText.includes(w))) {
      score += 15;
      reasons.push(`Background relates to your target career (${targetTitle})`);
    }
  }

  if (mentor.availabilityStatus === 'available') { score += 5; reasons.push('Currently available'); }
  else if (mentor.availabilityStatus === 'limited') { score += 2; }
  if (mentor.verificationStatus === 'verified') { score += 3; }

  return { score: Math.min(98, score), reasons: reasons.slice(0, 3) };
}

mentorshipRouter.get('/mentors/matches', async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const [mentors, profile, skills] = await Promise.all([
      listMentors(),
      getProfileById(userId, req.user!.accessToken),
      listUserSkills(userId, req.user!.accessToken),
    ]);

    const userSkillNames = skills.filter((s) => s.verificationStatus !== 'rejected').map((s) => s.skillName);
    const interests = profile?.careerInterests || [];

    const matches = mentors
      .map((m) => {
        const { score, reasons } = scoreMentor(m, userSkillNames, interests);
        return { mentor: m, matchScore: score, matchReasons: reasons };
      })
      .sort((a, b) => b.matchScore - a.matchScore);

    res.json({
      success: true,
      data: {
        matches,
        meta: {
          isSimulated: true,
          provider: 'SkillDNA Mentor Matcher',
          disclaimer: 'Match scores are heuristic estimates based on your SkillDNA profile, not a guarantee of mentor fit. Demo mentors are fictional; external networks are independent organisations.',
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

mentorshipRouter.get('/mentor-networks', async (_req, res, next) => {
  try {
    res.json({
      success: true,
      data: {
        networks: listMentorNetworks(),
        meta: {
          isSimulated: false,
          provider: 'curated-directory',
          disclaimer: 'These are real external organisations SkillDNA AI does not operate or endorse. Always verify a programme on the organisation\'s own website before sharing personal information.',
        },
      },
    });
  } catch (err) {
    next(err);
  }
});
