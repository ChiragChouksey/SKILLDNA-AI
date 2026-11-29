export type UserRole = 'user' | 'admin';

export type VerificationStatus = 'pending' | 'approved' | 'rejected' | 'edited';

export type RoadmapItemStatus = 'not_started' | 'in_progress' | 'completed';

export type ResumeTemplate = 'modern-executive' | 'clean-ats' | 'technical-ops';

export type OpportunityCategory =
  | 'Employment'
  | 'Apprenticeships'
  | 'Training'
  | 'Certifications'
  | 'Reskilling';

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  yearsOfExperience: number;
  broadCategory: string;
  careerInterests: string[];
  qualifications: string[];
  preferredCareerId: string | null;
  notificationPreferences: {
    emailUpdates: boolean;
    roadmapReminders: boolean;
    mentorAlerts: boolean;
  };
  privacySettings: {
    profileDiscoverable: boolean;
    shareAnalytics: boolean;
  };
  isDemo: boolean;
  deletionRequestedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ExperienceRecord {
  id: string;
  userId: string;
  yearsOfExperience: number;
  previousRole: string;
  broadCategory: string;
  qualifications: string[];
  description: string;
  existingSkills: string[];
  careerInterests: string[];
  status: 'draft' | 'analyzed';
  analyzedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserSkill {
  id: string;
  userId: string;
  experienceId: string | null;
  skillName: string;
  category: string;
  explanation: string;
  supportingExperience: string;
  suggestedCivilianCompetency: string;
  confidenceLevel: number;
  verificationStatus: VerificationStatus;
  source: 'ai' | 'manual';
  createdAt: string;
  updatedAt: string;
}

export interface CareerMatch {
  id: string;
  userId: string;
  jobTitle: string;
  category: string;
  matchScore: number;
  whyItMatches: string;
  relevantSkills: string[];
  missingSkills: string[];
  suggestedNextSteps: string[];
  relevantQualifications: string[];
  isSaved: boolean;
  isPreferred: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SkillGapItem {
  skill: string;
  currentLevel: number;
  targetLevel: number;
  relevance: string;
  status: 'matched' | 'improve' | 'gap';
}

export interface SkillGapReport {
  id: string;
  userId: string;
  careerTitle: string;
  readinessEstimate: number;
  matchingSkills: SkillGapItem[];
  skillsRequiringImprovement: SkillGapItem[];
  missingQualifications: Array<{
    name: string;
    isMandatory: boolean;
    note: string;
  }>;
  suggestedLearningAreas: Array<{
    area: string;
    reason: string;
    priority: 'High' | 'Medium' | 'Foundational';
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface RoadmapItem {
  id: string;
  roadmapId: string;
  userId: string;
  skillToLearn: string;
  learningObjective: string;
  suggestedActivity: string;
  estimatedDuration: string;
  resourceLabel: string;
  resourceUrl: string;
  status: RoadmapItemStatus;
  progressPercent: number;
  notes: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface LearningRoadmap {
  id: string;
  userId: string;
  careerTitle: string;
  title: string;
  items: RoadmapItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ResumeContent {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    targetTitle: string;
  };
  professionalSummary: string;
  transferableSkills: string[];
  workExperience: Array<{
    id: string;
    role: string;
    organization: string;
    period: string;
    bullets: string[];
  }>;
  education: Array<{
    id: string;
    degree: string;
    institution: string;
    year: string;
  }>;
  certifications: string[];
  achievements: string[];
}

export interface ResumeRecord {
  id: string;
  userId: string;
  title: string;
  template: ResumeTemplate;
  content: ResumeContent;
  createdAt: string;
  updatedAt: string;
}

export interface Mentor {
  id: string;
  fullName: string;
  professionalBackground: string;
  areasOfExpertise: string[];
  transitionExperience: string;
  availabilityStatus: 'available' | 'limited' | 'unavailable';
  verificationStatus: 'pending' | 'verified' | 'rejected';
  isDemo: boolean;
  bio: string;
}

export interface MentorshipRequest {
  id: string;
  userId: string;
  mentorId: string;
  mentorName?: string;
  goalSummary: string;
  preferredTopics: string[];
  message: string;
  status: 'pending' | 'accepted' | 'declined' | 'withdrawn';
  createdAt: string;
}

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  careerRelevance: string[];
  location: string;
  summary: string;
  requirements: string[];
  externalUrl: string;
  sourceName: string;
  lastVerifiedAt: string | null;
  isDemo: boolean;
  isActive: boolean;
  isSaved?: boolean;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  isRead: boolean;
  isDemo: boolean;
  createdAt: string;
}

export interface AIResponseMeta {
  isSimulated: boolean;
  provider: string;
  disclaimer: string;
}

export interface DashboardData {
  isDemoMode: boolean;
  profile: Profile;
  summary: {
    skillDnaStatus: string;
    identifiedSkillsCount: number;
    approvedSkillsCount: number;
    careerMatchesCount: number;
    learningProgress: number;
    resumeStatus: string;
  };
  topSkills: UserSkill[];
  recommendedCareers: CareerMatch[];
  roadmapPreview: RoadmapItem[];
  recentActivity: Array<{ id: string; label: string; timestamp: string }>;
  recommendedOpportunities: Opportunity[];
}
