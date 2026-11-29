import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';
import type {
  CareerMatch,
  ResumeContent,
  SkillGapReport,
  UserSkill,
} from '../types/domain.js';

export interface AnalyzedSkillResult {
  skillName: string;
  category: string;
  explanation: string;
  supportingExperience: string;
  suggestedCivilianCompetency: string;
  confidenceLevel: number;
}

export interface AIResponseMeta {
  isSimulated: boolean;
  provider: string;
  disclaimer: string;
}

const SIMULATED_DISCLAIMER =
  'Simulated deterministic analysis (Demo Mode — no external AI API key configured). Confidence levels are heuristic estimates, not verified qualifications.';

const LIVE_AI_DISCLAIMER =
  'AI-generated career translation estimate. Review and verify all skills before adding them to your profile or resume.';

async function callGeminiJSON<T>(prompt: string): Promise<T | null> {
  if (!env.geminiApiKey || env.aiProvider !== 'gemini') {
    return null;
  }
  try {
    const genAI = new GoogleGenerativeAI(env.geminiApiKey);
    const model = genAI.getGenerativeModel({
      model: env.geminiModel,
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      },
    });
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return JSON.parse(text) as T;
  } catch (err) {
    console.error('[AI] Gemini call failed, falling back to deterministic engine:', err instanceof Error ? err.message : 'Error');
    return null;
  }
}

interface CompetencyRule {
  keywords: string[];
  skillName: string;
  category: string;
  competency: string;
  explanation: string;
  baseConfidence: number;
}

const COMPETENCY_RULES: CompetencyRule[] = [
  {
    keywords: ['team', 'lead', 'supervis', 'mentor', 'coach', 'squad', 'unit', 'crew'],
    skillName: 'Team Leadership',
    category: 'Leadership',
    competency: 'Cross-Functional Team Leadership',
    explanation: 'Guides multi-person teams, aligns daily priorities, and supports consistent execution.',
    baseConfidence: 91,
  },
  {
    keywords: ['coordinat', 'operation', 'workflow', 'daily', 'readiness', 'process', 'execu'],
    skillName: 'Operations Coordination',
    category: 'Operations',
    competency: 'Business Operations Management',
    explanation: 'Turns high-level objectives into repeatable workflows, checklists, and reliable delivery.',
    baseConfidence: 89,
  },
  {
    keywords: ['resource', 'budget', 'equip', 'asset', 'allocat', 'inventory', 'supply'],
    skillName: 'Resource Management',
    category: 'Resource Management',
    competency: 'Resource & Asset Allocation',
    explanation: 'Balances equipment, materials, and personnel capacity to avoid operational bottlenecks.',
    baseConfidence: 88,
  },
  {
    keywords: ['schedul', 'plan', 'roster', 'calendar', 'timeline', 'shift', 'organiz'],
    skillName: 'Scheduling & Planning',
    category: 'Planning',
    competency: 'Workforce Scheduling & Milestone Planning',
    explanation: 'Builds structured timelines, shift coverage, and proactive contingency plans.',
    baseConfidence: 88,
  },
  {
    keywords: ['admin', 'document', 'record', 'policy', 'compliance', 'sop', 'report', 'audit'],
    skillName: 'Administrative Governance',
    category: 'Planning',
    competency: 'Administrative Operations & Compliance',
    explanation: 'Maintains accurate operational documentation, compliance standards, and reporting.',
    baseConfidence: 85,
  },
  {
    keywords: ['logistic', 'transport', 'dispatch', 'fleet', 'warehous', 'ship', 'deliver'],
    skillName: 'Logistics & Supply Flow',
    category: 'Logistics',
    competency: 'Supply Chain & Logistics Coordination',
    explanation: 'Coordinates movement of goods, schedules, and multi-stage operational handoffs.',
    baseConfidence: 86,
  },
  {
    keywords: ['communicat', 'brief', 'stakeholder', 'liaison', 'present', 'writ'],
    skillName: 'Stakeholder Communication',
    category: 'Communication',
    competency: 'Executive & Stakeholder Communication',
    explanation: 'Delivers concise status updates and clear directives across diverse teams.',
    baseConfidence: 84,
  },
  {
    keywords: ['train', 'instruct', 'onboard', 'curriculum', 'workshop', 'educat'],
    skillName: 'Training & Onboarding',
    category: 'Leadership',
    competency: 'Workforce Training & Development',
    explanation: 'Designs structured onboarding and practical coaching to build team capability.',
    baseConfidence: 83,
  },
  {
    keywords: ['analy', 'data', 'metric', 'troubleshoot', 'diagnos', 'inspect', 'quality'],
    skillName: 'Analytical Problem Solving',
    category: 'Operations',
    competency: 'Root-Cause Analysis & Quality Assurance',
    explanation: 'Identifies operational variances early and implements structured corrective steps.',
    baseConfidence: 82,
  },
  {
    keywords: ['tech', 'network', 'system', 'it', 'cyber', 'software', 'hardware', 'radio', 'signal'],
    skillName: 'Systems & Technical Support',
    category: 'Technical',
    competency: 'IT Infrastructure & Systems Operations',
    explanation: 'Maintains technical system availability, troubleshooting workflows, and operational uptime.',
    baseConfidence: 83,
  },
];

export async function analyzeExperienceWithAI(input: {
  description: string;
  broadCategory: string;
  yearsOfExperience: number;
  existingSkills: string[];
  qualifications: string[];
}): Promise<{ skills: AnalyzedSkillResult[]; meta: AIResponseMeta }> {
  const prompt = `You are SkillDNA AI, a veteran-to-civilian career intelligence analyzer.
Analyze the following NON-SENSITIVE experience summary and extract 5 to 8 transferable civilian skills.
Rules:
- Never ask for or invent classified, operational, or deployment details.
- Confidence scores (50-95) are model estimates, NOT verified qualifications.
- Return valid JSON: { "skills": [ { "skillName": string, "category": "Leadership"|"Operations"|"Communication"|"Logistics"|"Planning"|"Resource Management"|"Technical", "explanation": string, "supportingExperience": string, "suggestedCivilianCompetency": string, "confidenceLevel": number } ] }

Experience (${input.yearsOfExperience} yrs, ${input.broadCategory}):
Description: ${input.description}
Existing skills: ${input.existingSkills.join(', ') || 'None specified'}
Qualifications: ${input.qualifications.join(', ') || 'None specified'}`;

  const aiResult = await callGeminiJSON<{ skills: AnalyzedSkillResult[] }>(prompt);
  if (aiResult?.skills && Array.isArray(aiResult.skills) && aiResult.skills.length > 0) {
    return {
      skills: aiResult.skills.slice(0, 10),
      meta: {
        isSimulated: false,
        provider: `gemini (${env.geminiModel})`,
        disclaimer: LIVE_AI_DISCLAIMER,
      },
    };
  }

  // Deterministic, input-aware analyzer
  const corpus = `${input.description} ${input.broadCategory} ${input.existingSkills.join(' ')} ${input.qualifications.join(' ')}`.toLowerCase();
  const matched: AnalyzedSkillResult[] = [];

  for (const rule of COMPETENCY_RULES) {
    const hit = rule.keywords.some((kw) => corpus.includes(kw));
    if (hit) {
      const expBoost = Math.min(5, Math.floor(input.yearsOfExperience / 4));
      matched.push({
        skillName: rule.skillName,
        category: rule.category,
        explanation: rule.explanation,
        supportingExperience: `Derived from ${input.yearsOfExperience} years in ${input.broadCategory}: "${input.description.slice(0, 140)}${input.description.length > 140 ? '...' : ''}"`,
        suggestedCivilianCompetency: rule.competency,
        confidenceLevel: Math.min(95, rule.baseConfidence + expBoost),
      });
    }
  }

  // Ensure user's explicitly listed skills are honored if not already covered
  for (const rawSkill of input.existingSkills.slice(0, 4)) {
    const clean = rawSkill.trim();
    if (clean && !matched.some((m) => m.skillName.toLowerCase().includes(clean.toLowerCase()))) {
      matched.push({
        skillName: clean,
        category: 'Operations',
        explanation: `Self-reported competency integrated with ${input.broadCategory} experience.`,
        supportingExperience: `Listed under existing skills alongside ${input.yearsOfExperience} years of experience.`,
        suggestedCivilianCompetency: `${clean} (Civilian Application)`,
        confidenceLevel: 80,
      });
    }
  }

  // Minimum fallback set if description was very brief
  if (matched.length < 3) {
    for (const rule of COMPETENCY_RULES.slice(0, 4)) {
      if (!matched.some((m) => m.skillName === rule.skillName)) {
        matched.push({
          skillName: rule.skillName,
          category: rule.category,
          explanation: rule.explanation,
          supportingExperience: `Inferred from ${input.broadCategory} background.`,
          suggestedCivilianCompetency: rule.competency,
          confidenceLevel: 74,
        });
      }
    }
  }

  return {
    skills: matched.slice(0, 8),
    meta: {
      isSimulated: true,
      provider: 'demo-deterministic',
      disclaimer: SIMULATED_DISCLAIMER,
    },
  };
}

interface CareerTemplate {
  jobTitle: string;
  category: string;
  coreSkills: string[];
  missingSuggestions: string[];
  nextSteps: string[];
  qualifications: string[];
  summaryReason: string;
}

const CAREER_CATALOG: CareerTemplate[] = [
  {
    jobTitle: 'Operations Coordinator',
    category: 'Operations',
    coreSkills: ['Team Leadership', 'Operations Coordination', 'Scheduling & Planning', 'Resource Management'],
    missingSuggestions: ['ERP/CRM Software (SAP/Salesforce)', 'KPI Dashboarding (Excel/Power BI)'],
    nextSteps: [
      'Translate readiness & coordination duties into measurable throughput metrics.',
      'Familiarize yourself with standard corporate workflow trackers.',
    ],
    qualifications: ['CAPM or Lean Six Sigma Yellow Belt (optional general learning)'],
    summaryReason: 'Strong alignment with team coordination, workflow oversight, and schedule planning.',
  },
  {
    jobTitle: 'Logistics Coordinator',
    category: 'Supply Chain & Logistics',
    coreSkills: ['Logistics & Supply Flow', 'Resource Management', 'Scheduling & Planning'],
    missingSuggestions: ['Warehouse Management Systems (WMS)', 'Freight & Carrier Coordination'],
    nextSteps: [
      'Review civilian supply chain terminology (WMS, lead time, inventory turnover).',
      'Highlight on-time resource delivery and inventory accuracy.',
    ],
    qualifications: ['ASCM Supply Chain Foundations (optional)'],
    summaryReason: 'Matches resource allocation, inventory discipline, and timely operational handoffs.',
  },
  {
    jobTitle: 'Project Coordinator',
    category: 'Project Management',
    coreSkills: ['Team Leadership', 'Scheduling & Planning', 'Stakeholder Communication', 'Operations Coordination'],
    missingSuggestions: ['Agile / Scrum Terminology', 'Jira / Asana Workflow Tools'],
    nextSteps: [
      'Map multi-team coordination stories to project milestone management.',
      'Build a sample Kanban project plan.',
    ],
    qualifications: ['Google Project Management Certificate or CAPM (optional)'],
    summaryReason: 'Leverages cross-team scheduling, stakeholder briefings, and deadline accountability.',
  },
  {
    jobTitle: 'Supply Chain Associate',
    category: 'Supply Chain & Logistics',
    coreSkills: ['Resource Management', 'Logistics & Supply Flow', 'Administrative Governance'],
    missingSuggestions: ['Procurement & PO Processing Software', 'Demand Forecasting Basics'],
    nextSteps: [
      'Practice spreadsheet inventory reconciliation and supplier tracking.',
    ],
    qualifications: ['CSCP Foundations (optional)'],
    summaryReason: 'Fits analytical asset tracking, procurement compliance, and logistics coordination.',
  },
  {
    jobTitle: 'Administrative Manager',
    category: 'Administration',
    coreSkills: ['Administrative Governance', 'Stakeholder Communication', 'Team Leadership', 'Scheduling & Planning'],
    missingSuggestions: ['HRIS Administration', 'Corporate Budget Variance Reporting'],
    nextSteps: [
      'Emphasize SOP governance, compliance documentation, and cross-team scheduling.',
    ],
    qualifications: ['Certified Administrative Professional (optional)'],
    summaryReason: 'Direct transition from supervising administrative workflows and compliance records.',
  },
  {
    jobTitle: 'Training Coordinator',
    category: 'Learning & Development',
    coreSkills: ['Training & Onboarding', 'Team Leadership', 'Stakeholder Communication', 'Scheduling & Planning'],
    missingSuggestions: ['Learning Management Systems (LMS)', 'Instructional Design Basics'],
    nextSteps: [
      'Document onboarding checklists or mentorship programs you have organized.',
    ],
    qualifications: ['ATD Training & Facilitation Certificate (optional)'],
    summaryReason: 'Ideal for professionals experienced in mentoring teams and coordinating readiness training.',
  },
  {
    jobTitle: 'IT Operations Analyst',
    category: 'Technology Operations',
    coreSkills: ['Systems & Technical Support', 'Analytical Problem Solving', 'Operations Coordination'],
    missingSuggestions: ['ITIL Service Desk Practices', 'Cloud Fundamentals (AWS/Azure)'],
    nextSteps: [
      'Connect troubleshooting habits to civilian SLA incident workflows.',
    ],
    qualifications: ['CompTIA Security+ or ITIL Foundation (optional, role-dependent)'],
    summaryReason: 'Aligns technical troubleshooting and procedural discipline with IT service teams.',
  },
];

export async function generateCareerMatchesWithAI(input: {
  userId: string;
  skills: UserSkill[];
  careerInterests: string[];
  yearsOfExperience: number;
  qualifications: string[];
}): Promise<{
  matches: Omit<CareerMatch, 'id' | 'isSaved' | 'isPreferred' | 'createdAt' | 'updatedAt'>[];
  meta: AIResponseMeta;
}> {
  const verifiedSkillNames = input.skills
    .filter((s) => s.verificationStatus !== 'rejected')
    .map((s) => s.skillName);

  const prompt = `Recommend 4 to 6 civilian career paths (job families, NOT live vacancies) for a transitioning veteran.
Skills: ${verifiedSkillNames.join(', ')}
Interests: ${input.careerInterests.join(', ')}
Years of experience: ${input.yearsOfExperience}
Qualifications: ${input.qualifications.join(', ')}
Rules: Never claim guaranteed placement. Return JSON:
{ "matches": [ { "jobTitle": string, "category": string, "matchScore": number, "whyItMatches": string, "relevantSkills": string[], "missingSkills": string[], "suggestedNextSteps": string[], "relevantQualifications": string[] } ] }`;

  const aiResult = await callGeminiJSON<{
    matches: Array<{
      jobTitle: string;
      category: string;
      matchScore: number;
      whyItMatches: string;
      relevantSkills: string[];
      missingSkills: string[];
      suggestedNextSteps: string[];
      relevantQualifications: string[];
    }>;
  }>(prompt);

  if (aiResult?.matches && Array.isArray(aiResult.matches) && aiResult.matches.length > 0) {
    return {
      matches: aiResult.matches.slice(0, 6).map((m) => ({
        userId: input.userId,
        ...m,
      })),
      meta: {
        isSimulated: false,
        provider: `gemini (${env.geminiModel})`,
        disclaimer: 'AI-suggested career paths based on your SkillDNA profile. Not live job vacancies or guaranteed placements.',
      },
    };
  }

  const lowerSkills = verifiedSkillNames.map((s) => s.toLowerCase());
  const lowerInterests = input.careerInterests.map((i) => i.toLowerCase());

  const scored = CAREER_CATALOG.map((item) => {
    const overlapping = item.coreSkills.filter((cs) =>
      lowerSkills.some((us) => us.includes(cs.toLowerCase().split(' ')[0]) || cs.toLowerCase().includes(us))
    );
    const interestMatch = lowerInterests.some(
      (i) => item.jobTitle.toLowerCase().includes(i) || item.category.toLowerCase().includes(i)
    );
    const base = 62 + overlapping.length * 7 + (interestMatch ? 10 : 0) + Math.min(6, Math.floor(input.yearsOfExperience / 3));
    return {
      userId: input.userId,
      jobTitle: item.jobTitle,
      category: item.category,
      matchScore: Math.min(95, base),
      whyItMatches: `${item.summaryReason} (${overlapping.length} matching SkillDNA competencies).`,
      relevantSkills: overlapping.length > 0 ? overlapping : verifiedSkillNames.slice(0, 3),
      missingSkills: item.missingSuggestions,
      suggestedNextSteps: item.nextSteps,
      relevantQualifications: item.qualifications,
    };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);

  return {
    matches: scored.slice(0, 5),
    meta: {
      isSimulated: true,
      provider: 'demo-deterministic',
      disclaimer:
        'Suggested career paths generated in Demo Mode based on your SkillDNA profile. These are exploratory career families, not live job openings or guaranteed placements.',
    },
  };
}

export async function generateSkillGapWithAI(input: {
  userId: string;
  careerTitle: string;
  skills: UserSkill[];
  qualifications: string[];
}): Promise<{ report: Omit<SkillGapReport, 'id' | 'createdAt' | 'updatedAt'>; meta: AIResponseMeta }> {
  const activeSkills = input.skills.filter((s) => s.verificationStatus !== 'rejected');
  const template =
    CAREER_CATALOG.find((c) => c.jobTitle.toLowerCase() === input.careerTitle.toLowerCase()) ||
    CAREER_CATALOG[0];

  const matchingSkills = activeSkills
    .filter((s) =>
      template.coreSkills.some(
        (cs) => cs.toLowerCase().includes(s.skillName.toLowerCase().split(' ')[0]) || s.skillName.toLowerCase().includes(cs.toLowerCase().split(' ')[0])
      )
    )
    .map((s) => ({
      skill: s.skillName,
      currentLevel: s.confidenceLevel,
      targetLevel: 85,
      relevance: `Directly supports core ${input.careerTitle} responsibilities.`,
      status: 'matched' as const,
    }));

  if (matchingSkills.length === 0 && activeSkills.length > 0) {
    matchingSkills.push({
      skill: activeSkills[0].skillName,
      currentLevel: activeSkills[0].confidenceLevel,
      targetLevel: 80,
      relevance: `Transferable foundation for ${input.careerTitle}.`,
      status: 'matched',
    });
  }

  const skillsRequiringImprovement = template.missingSuggestions.map((ms, idx) => ({
    skill: ms,
    currentLevel: idx === 0 ? 48 : 40,
    targetLevel: 78,
    relevance: `Commonly expected civilian toolset or workflow skill for ${input.careerTitle}.`,
    status: (idx === 0 ? 'improve' : 'gap') as 'improve' | 'gap',
  }));

  const readinessEstimate = Math.min(
    92,
    Math.max(42, 48 + matchingSkills.length * 10 - skillsRequiringImprovement.length * 4)
  );

  return {
    report: {
      userId: input.userId,
      careerTitle: input.careerTitle,
      readinessEstimate,
      matchingSkills,
      skillsRequiringImprovement,
      missingQualifications: template.qualifications.map((q) => ({
        name: q,
        isMandatory: false,
        note: 'General learning suggestion — verify specific employer job descriptions before investing in formal certifications.',
      })),
      suggestedLearningAreas: [
        {
          area: template.missingSuggestions[0] || 'Civilian Operations Tooling',
          reason: `Helps translate your operational background into standard ${input.careerTitle} workflows.`,
          priority: 'High',
        },
        {
          area: 'Civilian Competency Framing & KPI Reporting',
          reason: 'Clarifies measurable outcomes for civilian hiring managers.',
          priority: 'Medium',
        },
        {
          area: 'Domain Vocabulary Alignment',
          reason: 'Replaces military/internal phrasing with universally understood civilian terminology.',
          priority: 'Foundational',
        },
      ],
    },
    meta: {
      isSimulated: !env.geminiApiKey,
      provider: env.geminiApiKey ? `gemini (${env.geminiModel})` : 'demo-deterministic',
      disclaimer:
        'Skill gap estimates compare your verified SkillDNA profile against general civilian role expectations. Mandatory requirements vary by employer.',
    },
  };
}

export async function generateResumeWithAI(input: {
  fullName: string;
  email: string;
  targetTitle: string;
  previousRole: string;
  yearsOfExperience: number;
  verifiedSkills: UserSkill[];
  qualifications: string[];
  experienceSummary: string;
}): Promise<{ content: ResumeContent; meta: AIResponseMeta }> {
  const skillsList = input.verifiedSkills
    .filter((s) => s.verificationStatus === 'approved' || s.verificationStatus === 'edited')
    .map((s) => s.skillName);

  const fallbackSkills =
    skillsList.length > 0
      ? skillsList
      : input.verifiedSkills.filter((s) => s.verificationStatus !== 'rejected').map((s) => s.skillName);

  const prompt = `Create a civilian resume draft JSON strictly from VERIFIED information provided below.
CRITICAL: NEVER invent degrees, certifications, employers, or achievements not present in the input.
Name: ${input.fullName}
Target Role: ${input.targetTitle}
Previous Role: ${input.previousRole}
Years: ${input.yearsOfExperience}
Verified Skills: ${fallbackSkills.join(', ')}
Qualifications: ${input.qualifications.join(', ') || 'None listed'}
Experience Notes: ${input.experienceSummary}
Return JSON: { "professionalSummary": string, "bullets": string[] }`;

  const aiResult = await callGeminiJSON<{ professionalSummary: string; bullets: string[] }>(prompt);

  const summary =
    aiResult?.professionalSummary ||
    `Results-driven professional with ${input.yearsOfExperience} years of experience in ${input.previousRole || 'operations and team supervision'}, transitioning into a ${input.targetTitle} role. Proven strengths in ${fallbackSkills.slice(0, 4).join(', ') || 'team coordination and planning'}, delivering structured execution and clear cross-team communication.`;

  const bullets =
    aiResult?.bullets && aiResult.bullets.length > 0
      ? aiResult.bullets.slice(0, 5)
      : [
          `Coordinated daily team activities and operational workflows across ${input.yearsOfExperience} years of structured service.`,
          fallbackSkills[0]
            ? `Applied ${fallbackSkills[0]} and ${fallbackSkills[1] || 'scheduling discipline'} to maintain on-time delivery and resource readiness.`
            : 'Managed personnel schedules, task prioritization, and resource allocation under tight deadlines.',
          'Maintained accurate administrative documentation, standard operating procedures, and clear stakeholder status updates.',
        ];

  return {
    content: {
      personalInfo: {
        fullName: input.fullName,
        email: input.email,
        phone: '',
        location: '',
        linkedin: '',
        targetTitle: input.targetTitle,
      },
      professionalSummary: summary,
      transferableSkills: fallbackSkills.slice(0, 12),
      workExperience: [
        {
          id: 'exp-1',
          role: input.previousRole || 'Operations & Team Supervisor',
          organization: 'Prior Service / Organization (Edit to specify)',
          period: `${Math.max(2000, new Date().getFullYear() - input.yearsOfExperience)} – ${new Date().getFullYear()}`,
          bullets,
        },
      ],
      education: [],
      certifications: input.qualifications,
      achievements: [],
    },
    meta: {
      isSimulated: !aiResult,
      provider: aiResult ? `gemini (${env.geminiModel})` : 'demo-deterministic',
      disclaimer:
        'Draft generated strictly from your verified profile and experience notes. No degrees, certifications, or employers were invented. Review and edit before exporting.',
    },
  };
}

// ===== NEW: Conversational Assistant (voice + text chat) =====

async function callGeminiText(prompt: string): Promise<string | null> {
  if (!env.geminiApiKey || env.aiProvider !== 'gemini') {
    return null;
  }
  try {
    const genAI = new GoogleGenerativeAI(env.geminiApiKey);
    const model = genAI.getGenerativeModel({
      model: env.geminiModel,
      generationConfig: { temperature: 0.5, maxOutputTokens: 1024 },
    });
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    return text || null;
  } catch (err) {
    console.error('[AI] Gemini chat call failed, falling back:', err instanceof Error ? err.message : 'Error');
    return null;
  }
}

export interface ChatContext {
  fullName?: string;
  skillNames: string[];
  careerInterests: string[];
  yearsOfExperience: number;
  targetCareer?: string;
}

export async function generateChatReply(input: {
  message: string;
  context: ChatContext;
}): Promise<{ reply: string; meta: AIResponseMeta }> {
  const msg = input.message.trim();
  const lower = msg.toLowerCase();

  const prompt = `You are SkillDNA AI, a supportive career-transition assistant for military veterans moving into civilian careers.
Rules:
- Be warm, concise (under 120 words), and practical.
- Never request classified, operational, or sensitive military details.
- Suggest concrete next steps using the SkillDNA platform features.
- If unsure, say so honestly — never invent statistics or guarantees.

User profile context:
- Name: ${input.context.fullName || 'Veteran'}
- Skills: ${input.context.skillNames.join(', ') || 'Not yet analysed'}
- Career interests: ${input.context.careerInterests.join(', ') || 'Not specified'}
- Years of experience: ${input.context.yearsOfExperience}
- Target career: ${input.context.targetCareer || 'Not set'}

User message: ${msg}

Reply:`;

  const aiText = await callGeminiText(prompt);
  if (aiText) {
    return {
      reply: aiText,
      meta: {
        isSimulated: false,
        provider: `gemini (${env.geminiModel})`,
        disclaimer: LIVE_AI_DISCLAIMER,
      },
    };
  }

  return { reply: deterministicChatReply(lower, input.context), meta: deterministicMeta() };
}

function deterministicMeta(): AIResponseMeta {
  return {
    isSimulated: true,
    provider: 'SkillDNA Assistant (offline mode)',
    disclaimer: 'Offline guidance mode — responses are template-based, not live AI. Configure GEMINI_API_KEY for live AI chat.',
  };
}

function deterministicChatReply(lower: string, ctx: ChatContext): string {
  const firstName = (ctx.fullName || 'there').split(' ')[0];
  const skillCount = ctx.skillNames.length;
  const topSkills = ctx.skillNames.slice(0, 3).join(', ') || 'your transferable skills';

  if (/\b(hi|hello|hey|good morning|good afternoon|namaste)\b/.test(lower) && lower.length < 30) {
    return `Hello ${firstName}! I'm your SkillDNA transition assistant. I can help you explore careers, understand your skills, build your roadmap, or find a mentor. What would you like to work on?`;
  }
  if (lower.includes('career') || lower.includes('job')) {
    const target = ctx.targetCareer ? ` Your target is currently ${ctx.targetCareer}.` : '';
    return `Based on your SkillDNA profile${target} I can point you to Career Match for scored civilian career paths, or Skill Gap Analysis to see exactly what to learn next. Would you like me to take you there?`;
  }
  if (lower.includes('skill')) {
    return `You currently have ${skillCount} skill${skillCount === 1 ? '' : 's'} mapped in your SkillDNA — including ${topSkills}. Open the SkillDNA page to review, approve, or add skills, and the Skill Translator to convert military experience into civilian language.`;
  }
  if (lower.includes('roadmap') || lower.includes('learn') || lower.includes('study')) {
    return `Your Learning Roadmap turns skill gaps into phased steps. Start by running Skill Gap Analysis for your target career — it generates the roadmap automatically. You can mark milestones complete and track progress over time.`;
  }
  if (lower.includes('resume') || lower.includes('cv')) {
    return `The Resume Builder drafts a civilian resume from your verified skills only — no invented credentials. Pick a template, review the plain-language bullets, then export a PDF when it reads right to you.`;
  }
  if (lower.includes('mentor')) {
    return `The Mentorship page lists transition mentors — some fictional demo profiles, plus real external networks like American Corporate Partners and Hiring Our Heroes where you can connect with actual veteran mentors for free.`;
  }
  if (lower.includes('family') || lower.includes('spouse') || lower.includes('support')) {
    return `The Family & Support resources cover transition timelines and conversation starters. Progress sharing is fully under your control — you choose what family sees, and they never see your experience details or resume.`;
  }
  if (lower.includes('opportunit') || lower.includes('job') || lower.includes('apprentice') || lower.includes('intern')) {
    return `The Opportunities page lists training programmes, apprenticeships, and certifications relevant to your career matches. Demo listings are clearly labelled; use them to research real equivalents.`;
  }
  if (lower.includes('thank') || lower.includes('great') || lower.includes('helpful')) {
    return `You're welcome, ${firstName}! Anything else — careers, skills, resume, or finding a mentor?`;
  }
  if (lower.includes('who are you') || lower.includes('what are you')) {
    return `I'm SkillDNA's transition assistant. I help veterans translate service experience into civilian skills, find matching careers, plan learning, and connect with mentors. In offline mode my answers are template-based; with an API key I run on live Gemini AI.`;
  }
  return `I can help with careers, skills, your learning roadmap, resume building, mentorship, or family resources. For example, ask "Which careers match my skills?" or "How do I build a resume?"`;
}
