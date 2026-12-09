import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import type {
  AuditLog,
  CareerMatch,
  ContactSubmission,
  ExperienceRecord,
  LearningRoadmap,
  Mentor,
  MentorshipRequest,
  NotificationItem,
  Opportunity,
  Profile,
  ReportedContent,
  ResumeRecord,
  RoadmapItem,
  SkillGapReport,
  UserRole,
  UserSkill,
} from '../types/domain.js';

interface DemoAccount {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string;
}

export interface OtpChallenge {
  id: string;
  accountId: string;
  email: string;
  role: UserRole;
  destination: string;
  channel: 'email' | 'sms';
  purpose: 'login' | 'register' | 'password_reset';
  codeHash: string;
  expiresAt: number;
  attempts: number;
  maxAttempts: number;
  rememberMe: boolean;
  /** Present for Supabase-mode logins: the access token granted after password verification. */
  supabaseAccessToken?: string;
}

interface DemoTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

export const DEMO_USER_ID = '11111111-1111-4111-8111-111111111111';
export const DEMO_ADMIN_ID = '22222222-2222-4222-8222-222222222222';

class DemoStore {
  accounts = new Map<string, DemoAccount>();
  profiles = new Map<string, Profile>();
  experiences = new Map<string, ExperienceRecord>();
  userSkills = new Map<string, UserSkill>();
  careerMatches = new Map<string, CareerMatch>();
  skillGaps = new Map<string, SkillGapReport>();
  roadmaps = new Map<string, LearningRoadmap>();
  resumes = new Map<string, ResumeRecord>();
  mentors = new Map<string, Mentor>();
  mentorshipRequests = new Map<string, MentorshipRequest>();
  opportunities = new Map<string, Opportunity>();
  savedOpportunities = new Map<string, Set<string>>();
  notifications = new Map<string, NotificationItem>();
  reports = new Map<string, ReportedContent>();
  contactSubmissions = new Map<string, ContactSubmission>();
  auditLogs: AuditLog[] = [];
  otpChallenges = new Map<string, OtpChallenge>();
  /** Explicitly logged-out demo tokens (server-side revocation). */
  private revokedTokens = new Set<string>();
  /** Tokens issued at or before this per-user epoch are rejected after a password change. */
  private passwordEpochs = new Map<string, number>();

  constructor() {
    this.seed();
  }

  reset(): void {
    this.accounts.clear();
    this.profiles.clear();
    this.experiences.clear();
    this.userSkills.clear();
    this.careerMatches.clear();
    this.skillGaps.clear();
    this.roadmaps.clear();
    this.resumes.clear();
    this.mentors.clear();
    this.mentorshipRequests.clear();
    this.opportunities.clear();
    this.savedOpportunities.clear();
    this.notifications.clear();
    this.reports.clear();
    this.contactSubmissions.clear();
    this.auditLogs = [];
    this.otpChallenges.clear();
    this.revokedTokens.clear();
    this.passwordEpochs.clear();
    this.seed();
  }

  private seed(): void {
    const now = new Date().toISOString();
    const demoPassHash = bcrypt.hashSync('VeteranDemo!2026', 10);
    const adminPassHash = bcrypt.hashSync('AdminDemo!2026', 10);

    // Demo Veteran User: Alex Morgan
    this.accounts.set('alex.morgan@demo.skilldna.local', {
      id: DEMO_USER_ID,
      email: 'alex.morgan@demo.skilldna.local',
      passwordHash: demoPassHash,
      role: 'user',
    });

    this.profiles.set(DEMO_USER_ID, {
      id: DEMO_USER_ID,
      email: 'alex.morgan@demo.skilldna.local',
      fullName: 'Alex Morgan',
      role: 'user',
      yearsOfExperience: 12,
      broadCategory: 'Operations & Logistics Management',
      careerInterests: [
        'Operations Coordinator',
        'Logistics Coordinator',
        'Project Coordinator',
        'Supply Chain Associate',
      ],
      qualifications: ['Team Supervision Training', 'Safety & Compliance Readiness', 'Inventory Control'],
      preferredCareerId: 'cm-ops-coord',
      notificationPreferences: {
        emailUpdates: true,
        roadmapReminders: true,
        mentorAlerts: true,
      },
      privacySettings: {
        profileDiscoverable: false,
        shareAnalytics: false,
      },
      isDemo: true,
      deletionRequestedAt: null,
      createdAt: now,
      updatedAt: now,
    });

    // Demo Admin User
    this.accounts.set('admin@demo.skilldna.local', {
      id: DEMO_ADMIN_ID,
      email: 'admin@demo.skilldna.local',
      passwordHash: adminPassHash,
      role: 'admin',
    });

    this.profiles.set(DEMO_ADMIN_ID, {
      id: DEMO_ADMIN_ID,
      email: 'admin@demo.skilldna.local',
      fullName: 'Jordan Vance (Admin)',
      role: 'admin',
      yearsOfExperience: 10,
      broadCategory: 'Platform Operations',
      careerInterests: ['Program Management'],
      qualifications: ['Platform Administration'],
      preferredCareerId: null,
      notificationPreferences: {
        emailUpdates: true,
        roadmapReminders: false,
        mentorAlerts: true,
      },
      privacySettings: {
        profileDiscoverable: false,
        shareAnalytics: false,
      },
      isDemo: true,
      deletionRequestedAt: null,
      createdAt: now,
      updatedAt: now,
    });

    // Alex Morgan's Experience
    const expId = 'exp-demo-1';
    this.experiences.set(expId, {
      id: expId,
      userId: DEMO_USER_ID,
      yearsOfExperience: 12,
      previousRole: 'Operations & Administrative Supervisor (Fictional Demo Profile)',
      broadCategory: 'Operations & Logistics Management',
      qualifications: ['Team Supervision Training', 'Safety & Compliance Readiness', 'Inventory Control'],
      description:
        'Coordinated teams, managed resources, organized schedules and supervised administrative operations.',
      existingSkills: ['Team Coordination', 'Scheduling', 'Resource Allocation', 'Record Keeping'],
      careerInterests: [
        'Operations Coordinator',
        'Logistics Coordinator',
        'Project Coordinator',
        'Supply Chain Associate',
      ],
      status: 'analyzed',
      analyzedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    // Alex Morgan's SkillDNA Nodes
    const demoSkills: Array<Omit<UserSkill, 'createdAt' | 'updatedAt'>> = [
      {
        id: 'sk-leadership',
        userId: DEMO_USER_ID,
        experienceId: expId,
        skillName: 'Team Leadership',
        category: 'Leadership',
        explanation:
          'Demonstrated ability to guide multi-person teams, align daily priorities, and maintain high accountability.',
        supportingExperience: 'Coordinated teams across daily operational cycles over 12 years of service.',
        suggestedCivilianCompetency: 'Cross-Functional Team Leadership',
        confidenceLevel: 92,
        verificationStatus: 'approved',
        source: 'ai',
      },
      {
        id: 'sk-operations',
        userId: DEMO_USER_ID,
        experienceId: expId,
        skillName: 'Operations Coordination',
        category: 'Operations',
        explanation:
          'Translates broad operational objectives into structured workflows, checklists, and on-time execution.',
        supportingExperience: 'Supervised administrative and daily operations while balancing shifting priorities.',
        suggestedCivilianCompetency: 'Business Operations Management',
        confidenceLevel: 90,
        verificationStatus: 'approved',
        source: 'ai',
      },
      {
        id: 'sk-resource',
        userId: DEMO_USER_ID,
        experienceId: expId,
        skillName: 'Resource Management',
        category: 'Resource Management',
        explanation:
          'Allocates personnel, equipment, and material budgets efficiently to prevent bottlenecks.',
        supportingExperience: 'Managed resources and maintained inventory readiness across operational units.',
        suggestedCivilianCompetency: 'Resource & Budget Allocation',
        confidenceLevel: 88,
        verificationStatus: 'approved',
        source: 'ai',
      },
      {
        id: 'sk-scheduling',
        userId: DEMO_USER_ID,
        experienceId: expId,
        skillName: 'Scheduling & Planning',
        category: 'Planning',
        explanation:
          'Designs multi-week shift rosters, milestone calendars, and contingency coverage plans.',
        supportingExperience: 'Organized schedules and coordinated timelines for overlapping team tasks.',
        suggestedCivilianCompetency: 'Workforce Scheduling & Milestone Planning',
        confidenceLevel: 89,
        verificationStatus: 'approved',
        source: 'ai',
      },
      {
        id: 'sk-logistics',
        userId: DEMO_USER_ID,
        experienceId: expId,
        skillName: 'Logistics & Supply Flow',
        category: 'Logistics',
        explanation:
          'Ensures materials, documentation, and handoffs arrive accurately and on schedule.',
        supportingExperience: 'Managed resources and coordinated multi-team operational readiness.',
        suggestedCivilianCompetency: 'Supply Chain & Logistics Coordination',
        confidenceLevel: 84,
        verificationStatus: 'pending',
        source: 'ai',
      },
      {
        id: 'sk-communication',
        userId: DEMO_USER_ID,
        experienceId: expId,
        skillName: 'Stakeholder Communication',
        category: 'Communication',
        explanation:
          'Delivers clear briefings, status reports, and actionable instructions across organizational levels.',
        supportingExperience: 'Coordinated teams and supervised administrative reporting.',
        suggestedCivilianCompetency: 'Executive & Team Communication',
        confidenceLevel: 86,
        verificationStatus: 'approved',
        source: 'ai',
      },
      {
        id: 'sk-admin',
        userId: DEMO_USER_ID,
        experienceId: expId,
        skillName: 'Administrative Governance',
        category: 'Planning',
        explanation:
          'Maintains accurate compliance records, standard operating procedures, and audit-ready documentation.',
        supportingExperience: 'Supervised administrative operations and procedural documentation.',
        suggestedCivilianCompetency: 'Administrative Operations & SOP Governance',
        confidenceLevel: 85,
        verificationStatus: 'pending',
        source: 'ai',
      },
    ];

    for (const s of demoSkills) {
      this.userSkills.set(s.id, { ...s, createdAt: now, updatedAt: now });
    }

    // Career Matches (suggested career paths — clearly not guaranteed placements)
    const matches: CareerMatch[] = [
      {
        id: 'cm-ops-coord',
        userId: DEMO_USER_ID,
        jobTitle: 'Operations Coordinator',
        category: 'Operations',
        matchScore: 91,
        whyItMatches:
          'Your 12 years coordinating teams, organizing schedules, and supervising administrative workflows map directly to civilian operations coordination.',
        relevantSkills: ['Team Leadership', 'Operations Coordination', 'Scheduling & Planning', 'Resource Management'],
        missingSkills: ['ERP/CRM Software (e.g., SAP or Salesforce)', 'KPI Dashboarding (Excel/Power BI)'],
        suggestedNextSteps: [
          'Build familiarity with common civilian ERP and project tracking tools.',
          'Translate daily readiness metrics into KPI-oriented resume bullet points.',
        ],
        relevantQualifications: ['CAPM or Lean Six Sigma Yellow Belt (optional general learning)'],
        isSaved: true,
        isPreferred: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'cm-logistics-coord',
        userId: DEMO_USER_ID,
        jobTitle: 'Logistics Coordinator',
        category: 'Supply Chain & Logistics',
        matchScore: 87,
        whyItMatches:
          'Strong alignment in resource allocation, scheduling reliability, and structured administrative tracking.',
        relevantSkills: ['Resource Management', 'Logistics & Supply Flow', 'Scheduling & Planning'],
        missingSkills: ['Freight & Warehouse Management Systems (WMS)', 'Vendor Negotiation Basics'],
        suggestedNextSteps: [
          'Explore introductory supply chain & WMS fundamentals.',
          'Highlight inventory accuracy and on-time coordination outcomes.',
        ],
        relevantQualifications: ['APICS / ASCM Supply Chain Fundamentals (optional)'],
        isSaved: true,
        isPreferred: false,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'cm-project-coord',
        userId: DEMO_USER_ID,
        jobTitle: 'Project Coordinator',
        category: 'Project Management',
        matchScore: 84,
        whyItMatches:
          'Cross-functional coordination, stakeholder communication, and milestone scheduling form the core of project coordination.',
        relevantSkills: ['Team Leadership', 'Stakeholder Communication', 'Scheduling & Planning'],
        missingSkills: ['Agile / Scrum Terminology', 'Asana / Jira Workflow Management'],
        suggestedNextSteps: [
          'Learn standard civilian Agile and Waterfall project terminology.',
          'Complete a structured project coordination practice tracker.',
        ],
        relevantQualifications: ['Google Project Management Certificate or CAPM (optional)'],
        isSaved: false,
        isPreferred: false,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'cm-admin-mgr',
        userId: DEMO_USER_ID,
        jobTitle: 'Administrative Manager',
        category: 'Administration',
        matchScore: 82,
        whyItMatches:
          'Direct match with supervising administrative operations, policy compliance, and team scheduling.',
        relevantSkills: ['Administrative Governance', 'Stakeholder Communication', 'Team Leadership'],
        missingSkills: ['HRIS Platforms', 'Corporate Budget Variance Reporting'],
        suggestedNextSteps: [
          'Review civilian office operations and budget reporting templates.',
        ],
        relevantQualifications: ['Certified Administrative Professional (optional)'],
        isSaved: false,
        isPreferred: false,
        createdAt: now,
        updatedAt: now,
      },
    ];

    for (const m of matches) {
      this.careerMatches.set(m.id, m);
    }

    // Skill Gap Report for Operations Coordinator
    const gapReport: SkillGapReport = {
      id: 'gap-ops-coord',
      userId: DEMO_USER_ID,
      careerTitle: 'Operations Coordinator',
      readinessEstimate: 78,
      matchingSkills: [
        {
          skill: 'Team Leadership',
          currentLevel: 92,
          targetLevel: 85,
          relevance: 'Core requirement for coordinating cross-functional civilian operations teams.',
          status: 'matched',
        },
        {
          skill: 'Operations Coordination',
          currentLevel: 90,
          targetLevel: 85,
          relevance: 'Directly supports daily workflow orchestration and SOP adherence.',
          status: 'matched',
        },
        {
          skill: 'Scheduling & Planning',
          currentLevel: 89,
          targetLevel: 80,
          relevance: 'Essential for shift planning, vendor timelines, and milestone tracking.',
          status: 'matched',
        },
        {
          skill: 'Resource Management',
          currentLevel: 88,
          targetLevel: 85,
          relevance: 'Applies to equipment, staffing, and departmental resource allocation.',
          status: 'matched',
        },
      ],
      skillsRequiringImprovement: [
        {
          skill: 'Commercial Spreadsheet & KPI Reporting',
          currentLevel: 55,
          targetLevel: 80,
          relevance: 'Civilian operations roles frequently track throughput and SLA metrics in Excel or BI dashboards.',
          status: 'improve',
        },
        {
          skill: 'Civilian Project & ERP Tools',
          currentLevel: 45,
          targetLevel: 75,
          relevance: 'Commonly used to log tasks, inventory, and cross-team handoffs.',
          status: 'gap',
        },
      ],
      missingQualifications: [
        {
          name: 'Lean Six Sigma Yellow/Green Belt (Optional)',
          isMandatory: false,
          note: 'General learning suggestion — not universally mandatory, though valued in process-focused operations teams.',
        },
        {
          name: 'OSHA / Workplace Safety Awareness (Role-Dependent)',
          isMandatory: false,
          note: 'Only required if entering warehouse or physical facility operations.',
        },
      ],
      suggestedLearningAreas: [
        {
          area: 'Excel PivotTables & Operational KPI Dashboards',
          reason: 'Translates your existing reporting habits into standard civilian analytics formats.',
          priority: 'High',
        },
        {
          area: 'Process Improvement & Lean Fundamentals',
          reason: 'Gives civilian vocabulary to workflow efficiencies you already practice.',
          priority: 'Medium',
        },
        {
          area: 'Modern Collaboration & Ticketing Suites (Jira / Asana)',
          reason: 'Bridges structured operational checklists to corporate software workflows.',
          priority: 'Foundational',
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    this.skillGaps.set(`${DEMO_USER_ID}:Operations Coordinator`, gapReport);

    // Learning Roadmap
    const roadmapId = 'rm-demo-1';
    const roadmapItems: RoadmapItem[] = [
      {
        id: 'rmi-1',
        roadmapId,
        userId: DEMO_USER_ID,
        skillToLearn: 'Operational KPI & Excel Reporting',
        learningObjective: 'Build PivotTables, VLOOKUP/XLOOKUP sheets, and weekly operations summary dashboards.',
        suggestedActivity: 'Complete a hands-on spreadsheet exercise tracking fictional weekly fulfillment SLAs.',
        estimatedDuration: '2 weeks',
        resourceLabel: 'Microsoft Excel Training Center',
        resourceUrl: 'https://support.microsoft.com/en-us/excel',
        status: 'completed',
        progressPercent: 100,
        notes: 'Completed PivotTable practice template.',
        sortOrder: 1,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'rmi-2',
        roadmapId,
        userId: DEMO_USER_ID,
        skillToLearn: 'Process Mapping & Lean Terminology',
        learningObjective: 'Map end-to-end workflows and identify bottlenecks using civilian Lean concepts.',
        suggestedActivity: 'Document a 5-step process improvement case study from past team coordination work.',
        estimatedDuration: '2 weeks',
        resourceLabel: 'ASQ Lean Overview',
        resourceUrl: 'https://asq.org/quality-resources/lean',
        status: 'in_progress',
        progressPercent: 60,
        notes: 'Drafted workflow diagram for scheduling handoffs.',
        sortOrder: 2,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'rmi-3',
        roadmapId,
        userId: DEMO_USER_ID,
        skillToLearn: 'Civilian Project Tracking Tools',
        learningObjective: 'Configure Kanban boards, sprint milestones, and task dependencies in modern work tools.',
        suggestedActivity: 'Create a sample 4-week onboarding & operations rollout board.',
        estimatedDuration: '1 week',
        resourceLabel: 'Atlassian Agile Coach',
        resourceUrl: 'https://www.atlassian.com/agile',
        status: 'not_started',
        progressPercent: 0,
        notes: '',
        sortOrder: 3,
        createdAt: now,
        updatedAt: now,
      },
    ];

    this.roadmaps.set(roadmapId, {
      id: roadmapId,
      userId: DEMO_USER_ID,
      careerTitle: 'Operations Coordinator',
      title: 'Operations Coordinator Transition Roadmap',
      items: roadmapItems,
      createdAt: now,
      updatedAt: now,
    });

    // Saved Demo Resume
    const resumeId = 'res-demo-1';
    this.resumes.set(resumeId, {
      id: resumeId,
      userId: DEMO_USER_ID,
      title: 'Operations Coordinator — Civilian Resume (Demo)',
      template: 'modern-executive',
      content: {
        personalInfo: {
          fullName: 'Alex Morgan',
          email: 'alex.morgan@demo.skilldna.local',
          phone: '(555) 014-8820',
          location: 'Austin, TX (Fictional Demo)',
          linkedin: 'linkedin.com/in/alex-morgan-demo',
          targetTitle: 'Operations Coordinator',
        },
        professionalSummary:
          'Dedicated Operations & Administrative Supervisor with 12 years of experience coordinating cross-functional teams, managing physical and personnel resources, and streamlining daily operational schedules. Recognized for disciplined execution, clear stakeholder communication, and audit-ready administrative planning.',
        transferableSkills: [
          'Team Leadership',
          'Operations Coordination',
          'Resource Management',
          'Scheduling & Planning',
          'Stakeholder Communication',
          'Administrative Governance',
        ],
        workExperience: [
          {
            id: 'we-1',
            role: 'Operations & Administrative Supervisor',
            organization: 'Public Service Organization (Demo Entry)',
            period: '2014 – 2026',
            bullets: [
              'Coordinated daily workflows across multi-disciplinary teams to ensure consistent, on-time operational readiness.',
              'Managed resource allocation, equipment tracking, and supply scheduling to prevent workflow bottlenecks.',
              'Supervised administrative operations, standard operating procedures, and compliance documentation.',
            ],
          },
        ],
        education: [
          {
            id: 'edu-1',
            degree: 'Associate Studies in Operations & Organizational Leadership (Sample)',
            institution: 'Community Technical Institute (Demo)',
            year: '2018',
          },
        ],
        certifications: ['Team Supervision Training', 'Safety & Compliance Readiness'],
        achievements: [
          'Maintained 100% schedule coverage across continuous team rotations.',
          'Streamlined administrative handoff checklists for faster onboarding.',
        ],
      },
      createdAt: now,
      updatedAt: now,
    });

    // Fictional Demo Mentors (clearly labelled)
    const demoMentors: Mentor[] = [
      {
        id: 'mentor-1',
        fullName: 'Elena Rostova (Demo Mentor)',
        professionalBackground: 'Senior Operations Manager at Meridian Logistics Group (Fictional)',
        areasOfExpertise: ['Operations Coordination', 'Process Improvement', 'Team Leadership'],
        transitionExperience: 'Transitioned from 10 years of military logistics into civilian supply operations.',
        availabilityStatus: 'available',
        verificationStatus: 'verified',
        isDemo: true,
        bio: 'Fictional demo mentor profile. Helps transitioning professionals translate team supervision and resource tracking into corporate operations language.',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'mentor-2',
        fullName: 'Marcus Vance (Demo Mentor)',
        professionalBackground: 'Supply Chain Systems Lead at Harborline Freight (Fictional)',
        areasOfExpertise: ['Supply Chain Associate', 'Logistics Coordinator', 'ERP Onboarding'],
        transitionExperience: '8 years of service before moving into regional distribution management.',
        availabilityStatus: 'limited',
        verificationStatus: 'verified',
        isDemo: true,
        bio: 'Fictional demo mentor profile focused on warehouse workflows, vendor scheduling, and civilian interview prep.',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'mentor-3',
        fullName: 'Priya Nair (Demo Mentor)',
        professionalBackground: 'Program Coordinator at Northstar Civic Tech (Fictional)',
        areasOfExpertise: ['Project Coordinator', 'Agile Delivery', 'Stakeholder Communication'],
        transitionExperience: 'Former communications and scheduling specialist, now leading civilian project teams.',
        availabilityStatus: 'available',
        verificationStatus: 'pending',
        isDemo: true,
        bio: 'Fictional demo mentor profile illustrating pending verification workflow for administrators.',
        createdAt: now,
        updatedAt: now,
      },
    ];
    for (const m of demoMentors) {
      this.mentors.set(m.id, m);
    }

    // Fictional Demo Opportunities
    const demoOpps: Opportunity[] = [
      {
        id: 'opp-1',
        title: 'Operations Coordinator Fellowship (Demo Listing)',
        organization: 'Northbridge Logistics Solutions (Fictional)',
        category: 'Apprenticeships',
        careerRelevance: ['Operations Coordinator', 'Logistics Coordinator'],
        location: 'Austin, TX / Hybrid',
        summary:
          'Structured 16-week civilian operations transition fellowship focusing on workflow coordination, vendor scheduling, and KPI tracking. Fictional sample listing for demonstration.',
        requirements: ['2+ years team or operations coordination experience', 'Strong organizational skills'],
        externalUrl: '',
        sourceName: 'Demo Catalog (Fictional)',
        lastVerifiedAt: null,
        isDemo: true,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'opp-2',
        title: 'Supply Chain & Logistics Fundamentals Track (Demo)',
        organization: 'Open Career Readiness Institute (Fictional)',
        category: 'Training',
        careerRelevance: ['Logistics Coordinator', 'Supply Chain Associate'],
        location: 'Online / Self-Paced',
        summary:
          'Foundational training module introducing civilian inventory systems, procurement terms, and fulfillment metrics. Fictional sample listing.',
        requirements: ['No prior civilian software experience required'],
        externalUrl: '',
        sourceName: 'Demo Catalog (Fictional)',
        lastVerifiedAt: null,
        isDemo: true,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'opp-3',
        title: 'Associate Project Coordinator Pathway (Demo)',
        organization: 'Summit Enterprise Services (Fictional)',
        category: 'Employment',
        careerRelevance: ['Project Coordinator', 'Administrative Manager'],
        location: 'Remote (US)',
        summary:
          'Entry-to-mid level civilian project coordination pathway welcoming transferable scheduling and administrative leadership backgrounds. Fictional sample listing.',
        requirements: ['Experience organizing schedules and cross-functional tasks'],
        externalUrl: '',
        sourceName: 'Demo Catalog (Fictional)',
        lastVerifiedAt: null,
        isDemo: true,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'opp-4',
        title: 'Lean Process & Operations Certificate Prep (Demo)',
        organization: 'Civic Workforce Academy (Fictional)',
        category: 'Certifications',
        careerRelevance: ['Operations Coordinator', 'Project Coordinator'],
        location: 'Online / Cohort',
        summary:
          'Cohort-based preparation for introductory Lean process improvement concepts. Fictional sample listing.',
        requirements: ['Interest in workflow optimization'],
        externalUrl: '',
        sourceName: 'Demo Catalog (Fictional)',
        lastVerifiedAt: null,
        isDemo: true,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'opp-5',
        title: 'Digital Workplace & Spreadsheet Reskilling Lab (Demo)',
        organization: 'Veteran Transition Tech Lab (Fictional)',
        category: 'Reskilling',
        careerRelevance: ['Administrative Manager', 'Operations Coordinator', 'Supply Chain Associate'],
        location: 'Online / Live Labs',
        summary:
          'Hands-on reskilling workshop covering modern cloud suites, Excel reporting, and collaborative project trackers. Fictional sample listing.',
        requirements: ['Open to all transitioning professionals'],
        externalUrl: '',
        sourceName: 'Demo Catalog (Fictional)',
        lastVerifiedAt: null,
        isDemo: true,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ];
    for (const o of demoOpps) {
      this.opportunities.set(o.id, o);
    }

    this.savedOpportunities.set(DEMO_USER_ID, new Set(['opp-1']));

    // Notifications for Demo User
    const notifs: NotificationItem[] = [
      {
        id: 'notif-1',
        userId: DEMO_USER_ID,
        title: 'Demo Mode Active',
        message:
          'You are viewing SkillDNA AI with fictional sample data for Alex Morgan. Skills and career paths can be edited live.',
        type: 'info',
        isRead: false,
        isDemo: true,
        createdAt: now,
      },
      {
        id: 'notif-2',
        userId: DEMO_USER_ID,
        title: '2 SkillDNA Nodes Pending Review',
        message:
          'Logistics & Supply Flow and Administrative Governance are awaiting your verification on the SkillDNA page.',
        type: 'warning',
        isRead: false,
        isDemo: true,
        createdAt: now,
      },
    ];
    for (const n of notifs) {
      this.notifications.set(n.id, n);
    }

    // Sample reported content for Admin Dashboard demo
    this.reports.set('rep-1', {
      id: 'rep-1',
      reporterId: DEMO_USER_ID,
      targetType: 'opportunity',
      targetId: 'opp-2',
      reason: 'Demo report: Verify external link availability before publishing to live catalog.',
      status: 'open',
      resolutionNote: '',
      createdAt: now,
      updatedAt: now,
    });

    this.addAuditLog(DEMO_ADMIN_ID, 'admin@demo.skilldna.local', 'DEMO_STORE_INITIALIZED', 'system', null, {
      mode: 'demo',
    });
  }

  addAuditLog(
    actorId: string | null,
    actorEmail: string | undefined,
    action: string,
    resourceType: string,
    resourceId: string | null,
    metadata: Record<string, unknown> = {}
  ): void {
    this.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId,
      actorEmail,
      action,
      resourceType,
      resourceId,
      metadata,
      createdAt: new Date().toISOString(),
    });
  }

  createSessionToken(account: DemoAccount, rememberMe = false): string {
    const nowSeconds = Math.floor(Date.now() / 1000);
    const ttlSeconds = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24;
    const payload: DemoTokenPayload = {
      sub: account.id,
      email: account.email,
      role: account.role,
      iat: nowSeconds,
      exp: nowSeconds + ttlSeconds,
    };
    const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const sig = crypto
      .createHmac('sha256', env.demoSessionSecret)
      .update(encoded)
      .digest('base64url');
    return `demo.${encoded}.${sig}`;
  }

  verifySessionToken(token: string): DemoTokenPayload | null {
    if (!token.startsWith('demo.')) return null;
    if (this.revokedTokens.has(token)) return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [, encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', env.demoSessionSecret)
      .update(encoded)
      .digest('base64url');
    if (sig.length !== expectedSig.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
      return null;
    }
    try {
      const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as DemoTokenPayload;
      const nowSeconds = Math.floor(Date.now() / 1000);
      if (payload.exp < nowSeconds) return null;
      const passwordEpoch = this.passwordEpochs.get(payload.sub);
      if (passwordEpoch !== undefined && payload.iat < passwordEpoch) return null;
      return payload;
    } catch {
      return null;
    }
  }

  /** Revoke a single session token (used by logout). */
  revokeSessionToken(token: string): void {
    this.revokedTokens.add(token);
  }

  /** Invalidate every previously issued token for a user (used after a password change). */
  revokeSessionsForUser(userId: string): void {
    this.passwordEpochs.set(userId, Math.floor(Date.now() / 1000));
  }
}

export const demoStore = new DemoStore();

// OTP challenge helpers (module-level functions on the shared store)
export function findAccountByPhone(phone: string): DemoAccount | null {
  const digits = phone.replace(/\D/g, '');
  for (const account of demoStore.accounts.values()) {
    if (account.phone && account.phone.replace(/\D/g, '') === digits) {
      return account;
    }
  }
  return null;
}

export function findAccountByEmailOrPhone(identifier: string): DemoAccount | null {
  const trimmed = identifier.trim();
  if (trimmed.includes('@')) {
    return demoStore.accounts.get(trimmed.toLowerCase()) ?? null;
  }
  return findAccountByPhone(trimmed);
}
