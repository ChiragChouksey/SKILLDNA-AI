export type Career = {
  id: string;
  title: string;
  industry: string;
  category: string;
  description: string;
  skills: string[];
  duties: string[];
  progression: string[];
};

export const skillInfo: Record<
  string,
  { description: string; origin: string; application: string }
> = {
  Leadership: {
    description: "Guide people toward a shared objective with clarity and accountability.",
    origin: "May develop through team supervision and responsibility for shared outcomes.",
    application: "Leading cross-functional teams, coaching colleagues, and setting direction.",
  },
  "Team Management": {
    description: "Coordinate people, responsibilities, and team performance.",
    origin: "May develop through managing a team and supporting individual development.",
    application: "People management, workforce planning, and team development.",
  },
  "Strategic Planning": {
    description: "Turn long-term objectives into practical, achievable plans.",
    origin: "May develop through planning activities and anticipating resource needs.",
    application: "Business planning, project scoping, and setting organizational priorities.",
  },
  Communication: {
    description: "Share information clearly and listen to different perspectives.",
    origin: "May develop through briefings, written reports, and collaboration.",
    application: "Stakeholder updates, presentations, and customer communication.",
  },
  Logistics: {
    description: "Coordinate the movement of resources, people, and materials.",
    origin: "May develop through inventory coordination and resource scheduling.",
    application: "Supply chain operations, distribution, and inventory management.",
  },
  "Problem Solving": {
    description: "Break down complex challenges and evaluate practical solutions.",
    origin: "May develop through troubleshooting and adapting plans to constraints.",
    application: "Process improvement, incident resolution, and business analysis.",
  },
  Adaptability: {
    description: "Adjust effectively to changing requirements and environments.",
    origin: "May develop through changing responsibilities and new team settings.",
    application: "Change management, learning new systems, and evolving project needs.",
  },
  "Risk Management": {
    description: "Recognize uncertainty and develop proportionate safeguards.",
    origin: "May develop through safety reviews and contingency planning.",
    application: "Business continuity, compliance, and operational risk assessment.",
  },
  "Data Analysis": {
    description: "Interpret data to support informed decisions.",
    origin: "Can develop through reviewing reports and tracking performance.",
    application: "Reporting, performance measurement, and evidence-based planning.",
  },
  "Project Management": {
    description: "Manage scope, timelines, stakeholders, and delivery.",
    origin: "Can develop through coordinating structured initiatives.",
    application: "Delivering projects on time and within agreed constraints.",
  },
  "Agile Methods": {
    description: "Deliver value iteratively and respond to feedback.",
    origin: "Can develop through collaborative planning and continuous improvement.",
    application: "Sprint planning, retrospectives, and product delivery.",
  },
  "Business Finance": {
    description: "Understand budgets, costs, and financial trade-offs.",
    origin: "Can develop through resource allocation and budget tracking.",
    application: "Budget planning, cost control, and financial reporting.",
  },
  Cybersecurity: {
    description: "Protect digital systems through sound security practices.",
    origin: "Can develop through technical learning and systems responsibilities.",
    application: "Security monitoring, vulnerability review, and access control.",
  },
  "Technical Operations": {
    description: "Maintain reliable systems and diagnose technical problems.",
    origin: "May develop through equipment maintenance and technical support.",
    application: "IT service delivery, systems support, and operational reliability.",
  },
  "Instructional Design": {
    description: "Create effective learning experiences for different audiences.",
    origin: "Can develop through preparing and delivering team training.",
    application: "Employee onboarding, workshops, and learning program design.",
  },
  "Supply Chain Systems": {
    description: "Use digital systems to plan and track supply chains.",
    origin: "Can develop through inventory software and process training.",
    application: "ERP workflows, demand planning, and shipment visibility.",
  },
};

export const careers: Career[] = [
  {
    id: "operations",
    title: "Operations Manager",
    industry: "Business & Operations",
    category: "Management",
    description:
      "Bring people, processes, and resources together to help an organization do its best work.",
    skills: [
      "Leadership",
      "Team Management",
      "Strategic Planning",
      "Communication",
      "Logistics",
      "Problem Solving",
      "Adaptability",
      "Risk Management",
      "Data Analysis",
      "Business Finance",
    ],
    duties: [
      "Coordinate daily operations and team priorities.",
      "Improve processes using performance data and feedback.",
      "Manage resources, budgets, and operational risks.",
    ],
    progression: ["Operations Coordinator", "Operations Manager", "Director of Operations"],
  },
  {
    id: "project",
    title: "Project Manager",
    industry: "Business & Operations",
    category: "Management",
    description: "Turn ambitious goals into clear plans, connected teams, and successful delivery.",
    skills: [
      "Leadership",
      "Team Management",
      "Strategic Planning",
      "Communication",
      "Problem Solving",
      "Adaptability",
      "Risk Management",
      "Project Management",
      "Agile Methods",
    ],
    duties: [
      "Define project scope, milestones, and measures of success.",
      "Coordinate stakeholders and communicate progress.",
      "Identify risks and keep delivery on track.",
    ],
    progression: ["Project Coordinator", "Project Manager", "Program Manager"],
  },
  {
    id: "logistics",
    title: "Logistics Coordinator",
    industry: "Supply Chain",
    category: "Operations",
    description:
      "Keep resources moving efficiently, connecting the right people and materials at the right time.",
    skills: [
      "Logistics",
      "Strategic Planning",
      "Communication",
      "Problem Solving",
      "Adaptability",
      "Risk Management",
      "Supply Chain Systems",
      "Data Analysis",
    ],
    duties: [
      "Coordinate shipments, suppliers, and inventory.",
      "Monitor schedules and resolve delivery issues.",
      "Maintain clear records and improve distribution processes.",
    ],
    progression: ["Logistics Coordinator", "Logistics Manager", "Supply Chain Director"],
  },
  {
    id: "cyber",
    title: "Cybersecurity Analyst",
    industry: "Technology",
    category: "Technical",
    description:
      "Investigate digital risks and help organizations protect their systems and information.",
    skills: [
      "Problem Solving",
      "Risk Management",
      "Communication",
      "Adaptability",
      "Cybersecurity",
      "Technical Operations",
      "Data Analysis",
    ],
    duties: [
      "Review security alerts and investigate vulnerabilities.",
      "Document incidents and recommend safeguards.",
      "Support security awareness and system improvements.",
    ],
    progression: ["Security Support Associate", "Cybersecurity Analyst", "Security Manager"],
  },
  {
    id: "risk",
    title: "Risk Management Specialist",
    industry: "Business & Operations",
    category: "Analysis",
    description:
      "Help organizations anticipate uncertainty and make confident, well-informed decisions.",
    skills: [
      "Risk Management",
      "Strategic Planning",
      "Problem Solving",
      "Communication",
      "Data Analysis",
      "Business Finance",
    ],
    duties: [
      "Identify and assess operational risks.",
      "Develop mitigation and continuity plans.",
      "Communicate findings and track corrective actions.",
    ],
    progression: ["Risk Analyst", "Risk Management Specialist", "Risk Director"],
  },
  {
    id: "training",
    title: "Training & Development Specialist",
    industry: "Education & Training",
    category: "People",
    description:
      "Help people grow through thoughtful training, practical guidance, and better learning experiences.",
    skills: [
      "Leadership",
      "Communication",
      "Team Management",
      "Adaptability",
      "Instructional Design",
    ],
    duties: [
      "Identify learning needs and design training.",
      "Facilitate practical workshops and coaching.",
      "Evaluate feedback and improve learning materials.",
    ],
    progression: ["Training Coordinator", "Learning Specialist", "Learning & Development Manager"],
  },
  {
    id: "analyst",
    title: "Business Operations Analyst",
    industry: "Business & Operations",
    category: "Analysis",
    description:
      "Find the story in operational data and turn it into meaningful business improvements.",
    skills: [
      "Problem Solving",
      "Communication",
      "Strategic Planning",
      "Data Analysis",
      "Business Finance",
    ],
    duties: [
      "Analyze business processes and performance.",
      "Build reports and communicate recommendations.",
      "Work with teams to implement improvements.",
    ],
    progression: ["Junior Analyst", "Business Operations Analyst", "Strategy Lead"],
  },
  {
    id: "supply",
    title: "Supply Chain Manager",
    industry: "Supply Chain",
    category: "Management",
    description: "Connect sourcing, planning, and delivery into a more resilient supply chain.",
    skills: [
      "Logistics",
      "Leadership",
      "Strategic Planning",
      "Risk Management",
      "Supply Chain Systems",
      "Data Analysis",
      "Business Finance",
    ],
    duties: [
      "Align supply planning with business demand.",
      "Manage supplier relationships and distribution.",
      "Improve cost efficiency and supply resilience.",
    ],
    progression: ["Supply Chain Coordinator", "Supply Chain Manager", "Supply Chain Director"],
  },
  {
    id: "support",
    title: "Technical Support Specialist",
    industry: "Technology",
    category: "Technical",
    description:
      "Help people solve technical challenges with patience, clarity, and practical expertise.",
    skills: ["Communication", "Problem Solving", "Adaptability", "Technical Operations"],
    duties: [
      "Diagnose and resolve user-reported issues.",
      "Document clear technical guidance.",
      "Escalate complex issues and track resolution.",
    ],
    progression: ["Support Associate", "Technical Support Specialist", "IT Support Manager"],
  },
];

export const learning = [
  {
    id: "data",
    skill: "Data Analysis",
    title: "Make data part of your toolkit",
    duration: "4–6 hours",
    phase: "Immediate priorities",
    activity: "Practice spreadsheet analysis",
    objective: "Create a simple performance dashboard using a fictional operations dataset.",
    why: "Turn your operational instincts into evidence-based business decisions.",
    priority: "High",
  },
  {
    id: "finance",
    skill: "Business Finance",
    title: "Get comfortable with business finance",
    duration: "3–5 hours",
    phase: "Short-term learning",
    activity: "Build a sample project budget",
    objective: "Create a budget with expected costs, contingency, and a short variance analysis.",
    why: "Budget fluency helps you communicate the business value of your decisions.",
    priority: "High",
  },
  {
    id: "project",
    skill: "Project Management",
    title: "Translate plans into project practice",
    duration: "4–6 hours",
    phase: "Short-term learning",
    activity: "Write a one-page project charter",
    objective: "Define scope, stakeholders, milestones, and risks for a personal project.",
    why: "Make your planning experience recognizable to civilian hiring teams.",
    priority: "Medium",
  },
  {
    id: "agile",
    skill: "Agile Methods",
    title: "Explore a new way of delivering work",
    duration: "2–3 hours",
    phase: "Medium-term development",
    activity: "Run a personal two-week sprint",
    objective: "Create a backlog, plan a short sprint, and write a retrospective.",
    why: "Many civilian teams use iterative planning and regular feedback.",
    priority: "Medium",
  },
  {
    id: "supply",
    skill: "Supply Chain Systems",
    title: "Connect logistics to modern systems",
    duration: "4–8 hours",
    phase: "Medium-term development",
    activity: "Map an inventory workflow",
    objective: "Model how a fictional item moves from ordering to delivery in a spreadsheet.",
    why: "Digital workflows help you demonstrate transferable logistics knowledge.",
    priority: "Medium",
  },
  {
    id: "cyber",
    skill: "Cybersecurity",
    title: "Build a foundation in digital security",
    duration: "6–8 hours",
    phase: "Medium-term development",
    activity: "Complete a personal security review",
    objective: "Document common risks and recommend safeguards for a fictional small business.",
    why: "Security fundamentals open pathways into technology-focused work.",
    priority: "Medium",
  },
  {
    id: "tech",
    skill: "Technical Operations",
    title: "Practice structured troubleshooting",
    duration: "3–4 hours",
    phase: "Medium-term development",
    activity: "Write a troubleshooting guide",
    objective: "Create a repeatable diagnostic checklist for a common computer problem.",
    why: "Clear technical support combines systems thinking with communication.",
    priority: "Medium",
  },
  {
    id: "instruction",
    skill: "Instructional Design",
    title: "Turn your experience into a learning plan",
    duration: "3–5 hours",
    phase: "Medium-term development",
    activity: "Design a short workshop",
    objective: "Create a 20-minute lesson with objectives, an exercise, and a feedback form.",
    why: "Structured learning design helps translate team training into a civilian role.",
    priority: "Medium",
  },
  {
    id: "story",
    skill: "Communication",
    title: "Tell your professional story",
    duration: "1–2 hours",
    phase: "Long-term career preparation",
    activity: "Practice a civilian-friendly introduction",
    objective:
      "Prepare a truthful 90-second introduction and three experience-based interview stories.",
    why: "Help employers understand the value behind your service experience.",
    priority: "Medium",
  },
];

export const mentors = [
  {
    id: "sarah",
    name: "Sarah Mitchell",
    role: "Director of Operations",
    industry: "Business & Operations",
    initials: "SM",
    service: "Army",
    previousRole: "Logistics NCO",
    transitioned: "2021",
    bio: "Former Army logistics NCO who moved into civilian operations leadership. She helps veterans translate resource coordination and team supervision into management language civilian employers recognize.",
    expertise: ["Leadership", "Career storytelling", "Operations"],
    focus: "Translating leadership experience into a civilian management role.",
  },
  {
    id: "james",
    name: "James Rivera",
    role: "Senior Project Manager",
    industry: "Business & Operations",
    initials: "JR",
    service: "Navy",
    previousRole: "Operations Specialist",
    transitioned: "2019",
    bio: "Former Navy operations specialist who completed his own transition into project management. He focuses on helping veterans turn planning discipline into credible project credentials.",
    expertise: ["Project planning", "Interviews", "Agile Methods"],
    focus: "Building a practical pathway into project management.",
  },
  {
    id: "maya",
    name: "Maya Chen",
    role: "Security Team Lead",
    industry: "Technology",
    initials: "MC",
    service: "Air Force",
    previousRole: "Cyber Systems Technician",
    transitioned: "2022",
    bio: "Former Air Force cyber systems technician who retrained into civilian cybersecurity. She mentors veterans exploring technical careers without assuming a technical background.",
    expertise: ["Cybersecurity", "Technical learning", "Career change"],
    focus: "Exploring entry points and foundational skills in cybersecurity.",
  },
  {
    id: "daniel",
    name: "Daniel Brooks",
    role: "Supply Chain Manager",
    industry: "Supply Chain",
    initials: "DB",
    service: "Marine Corps",
    previousRole: "Logistics Officer",
    transitioned: "2020",
    bio: "Former Marine Corps logistics officer now leading supply chain teams. He helps veterans connect inventory and distribution experience with modern supply chain careers.",
    expertise: ["Logistics", "Supply Chain Systems", "Leadership"],
    focus: "Connecting resource coordination experience with supply chain roles.",
  },
];

export const opportunities = [
  {
    id: "o1",
    title: "Associate Operations Manager",
    org: "Fieldstone Collective",
    category: "Jobs",
    location: "Remote",
    level: "Mid-level",
    skills: ["Leadership", "Communication", "Problem Solving"],
    description:
      "Fictional role supporting a growing operations team. Coordinate daily priorities, improve processes, and collaborate with team leads on meaningful projects.",
  },
  {
    id: "o2",
    title: "Project Coordination Internship",
    org: "Northward Works",
    category: "Internships",
    location: "Austin, TX",
    level: "Entry-level",
    skills: ["Communication", "Strategic Planning"],
    description:
      "Fictional internship introducing project planning, stakeholder updates, and practical delivery in a supportive team setting.",
  },
  {
    id: "o3",
    title: "Foundations of Business Analytics",
    org: "New Chapter Learning",
    category: "Training",
    location: "Remote",
    level: "Beginner",
    skills: ["Problem Solving", "Data Analysis"],
    description:
      "Illustrative learning program covering spreadsheet analysis, clear data visualization, and practical business questions. No actual enrollment or certificate is provided.",
  },
  {
    id: "o4",
    title: "Civilian Career Story Workshop",
    org: "Bridgeway Studio",
    category: "Skill development",
    location: "Remote",
    level: "All levels",
    skills: ["Communication"],
    description:
      "Fictional workshop for practicing professional introductions and translating experience into concise, truthful interview examples.",
  },
  {
    id: "o5",
    title: "Veteran Career Exploration Program",
    org: "Pathfinder Community",
    category: "Career programs",
    location: "Chicago, IL",
    level: "All levels",
    skills: ["Adaptability", "Communication"],
    description:
      "Illustrative program to explore industries, build a transition plan, and practice networking. This is a demo listing, not a real organization or partnership.",
  },
  {
    id: "o6",
    title: "Logistics Planning Associate",
    org: "Evergreen Supply Co.",
    category: "Jobs",
    location: "Austin, TX",
    level: "Entry-level",
    skills: ["Logistics", "Strategic Planning", "Communication"],
    description:
      "Fictional role coordinating inventory and distribution plans, maintaining records, and working with suppliers to improve delivery.",
  },
  {
    id: "o7",
    title: "Cybersecurity Apprenticeship",
    org: "Sentinel Pathways",
    category: "Apprenticeships",
    location: "Remote",
    level: "Entry-level",
    skills: ["Problem Solving", "Technical Operations", "Adaptability"],
    description:
      "Fictional earn-while-you-learn apprenticeship pairing structured mentorship with hands-on security support rotations. Illustrative pathway only—no real enrollment exists.",
  },
  {
    id: "o8",
    title: "CompTIA Security+ Certification Prep",
    org: "New Chapter Learning",
    category: "Certifications",
    location: "Remote",
    level: "Beginner",
    skills: ["Cybersecurity", "Technical Operations", "Risk Management"],
    description:
      "Illustrative certification-prep track covering security fundamentals, threat awareness, and exam practice. Demo listing only; no course or credential is actually provided.",
  },
];

export const familyResources = [
  {
    id: "timeline",
    title: "What to expect, week by week",
    category: "Transition timeline",
    description:
      "A realistic first-90-days view of a career transition: paperwork, skill review, applications, and the emotional rhythm of change.",
    items: [
      "Weeks 1–2: Document service experience in civilian language",
      "Weeks 3–6: Review transferable skills and pick a direction",
      "Weeks 7–12: Tailor resume, apply, and start conversations",
    ],
  },
  {
    id: "conversation",
    title: "Conversation starters that help",
    category: "Communication",
    description:
      "Open-ended questions that support a veteran without pressure—focused on listening, not fixing.",
    items: [
      "“What part of the search feels most unclear right now?”",
      "“Would you like help practicing your introduction, or just a sounding board?”",
      "“What would feel like a small win this week?”",
    ],
  },
  {
    id: "support",
    title: "How to support without overstepping",
    category: "Healthy support",
    description:
      "Practical boundaries that respect a veteran’s independence while staying genuinely useful.",
    items: [
      "Offer specific help (resume review, mock interview) instead of generic advice",
      "Celebrate effort and progress, not just offers or outcomes",
      "Let the veteran control what information is shared and with whom",
    ],
  },
  {
    id: "benefits",
    title: "Education and training benefits",
    category: "Resources",
    description:
      "Pointers for exploring GI Bill and credentialing benefits. Always verify eligibility through official channels—this demo does not administer benefits.",
    items: [
      "Compare training programs before committing to a certification",
      "Ask about credentialing partnerships with employers",
      "Keep benefit paperwork organized and deadlines visible",
    ],
  },
];

export type Profile = {
  name: string;
  email: string;
  summary: string;
  years: string;
  service: string;
  period: string;
  experience: string;
  industries: string[];
  interests: string;
  work: string;
  location: string;
  goals: string;
};
export type Resume = {
  summary: string;
  education: string;
  certifications: string;
  projects: string;
  achievements: string;
  template: string;
  experiences: {
    id: string;
    title: string;
    organization: string;
    period: string;
    description: string;
  }[];
};
export type DemoState = {
  profile: Profile;
  skills: string[];
  rejected: string[];
  target: string;
  savedCareers: string[];
  compare: string[];
  completed: string[];
  inProgress: string[];
  notes: Record<string, string>;
  savedMentors: string[];
  requests: string[];
  savedOpportunities: string[];
  applications: string[];
  shareProgress: boolean;
  resume: Resume;
  theme: "light" | "dark" | "system";
  accent: string;
  notifications: boolean;
  showTips: boolean;
  experienceStep: number;
  activity: string[];
};

export const initialState: DemoState = {
  profile: {
    name: "Alex Morgan",
    email: "alex.morgan@demo.skilldna.local",
    summary:
      "People-focused professional with eight years of illustrative service experience coordinating teams, resources, and complex priorities.",
    years: "8",
    service: "Army",
    period: "2016–2024",
    experience:
      "Led a team of 12, coordinated equipment and resource schedules, delivered team briefings, and improved everyday processes. This is a fictional demo profile.",
    industries: ["Business & Operations", "Supply Chain"],
    interests: "Operations and project leadership",
    work: "Hybrid",
    location: "Austin, TX",
    goals: "Find a people-focused operations role where I can keep learning and make an impact.",
  },
  skills: [
    "Leadership",
    "Team Management",
    "Strategic Planning",
    "Communication",
    "Logistics",
    "Problem Solving",
    "Adaptability",
    "Risk Management",
  ],
  rejected: [],
  target: "operations",
  savedCareers: [],
  compare: [],
  completed: [],
  inProgress: [],
  notes: {},
  savedMentors: [],
  requests: [],
  savedOpportunities: [],
  applications: [],
  shareProgress: false,
  resume: {
    summary:
      "People-focused professional with eight years of experience coordinating teams, resources, and complex priorities. Brings a practical approach to leadership, operational planning, and continuous improvement.",
    education: "",
    certifications: "",
    projects: "",
    achievements: "",
    template: "Classic",
    experiences: [
      {
        id: "demo",
        title: "Team Leader · Fictional demo experience",
        organization: "Military service",
        period: "2016–2024",
        description:
          "Coordinated a 12-person team and aligned daily responsibilities with shared objectives.\nManaged resource schedules and communicated priorities through clear team briefings.\nIdentified practical improvements to everyday operational processes.",
      },
    ],
  },
  theme: "light",
  accent: "Military Olive",
  notifications: true,
  showTips: true,
  experienceStep: 0,
  activity: ["Your demo workspace is ready to explore."],
};

export const accentColors: Record<string, string> = {
  "Military Olive": "#343F2B",
  "Sage Green": "#58684B",
  "Muted Copper": "#925832",
  Terracotta: "#9D503C",
  "Forest Green": "#305C47",
  Burgundy: "#793F4C",
};

export function approvedSkills(state: DemoState) {
  return [
    ...new Set([
      ...state.skills,
      ...learning.filter((t) => state.completed.includes(t.id)).map((t) => t.skill),
    ]),
  ];
}
export function matchFor(career: Career, skills: string[]) {
  return Math.round(
    (career.skills.filter((s) => skills.includes(s)).length / career.skills.length) * 100,
  );
}
export function profileCompletion(profile: Profile) {
  const fields = [
    profile.name,
    profile.email,
    profile.summary,
    profile.years,
    profile.service,
    profile.period,
    profile.experience,
    profile.industries.length ? "yes" : "",
    profile.interests,
    profile.work,
    profile.location,
    profile.goals,
  ];
  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
}
export function roadmapFor(career: Career) {
  return learning.filter((t) => career.skills.includes(t.skill) || t.id === "story");
}
export function inferSkills(text: string) {
  const rules: [RegExp, string][] = [
    [/lead|led|supervis|command/i, "Leadership"],
    [/team|people|personnel/i, "Team Management"],
    [/plan|schedul|priorit/i, "Strategic Planning"],
    [/brief|communicat|report|present/i, "Communication"],
    [/resource|equipment|inventor|supply|logistic/i, "Logistics"],
    [/improv|problem|resolv|troubleshoot/i, "Problem Solving"],
    [/adapt|chang|flexib/i, "Adaptability"],
    [/risk|safety|contingen/i, "Risk Management"],
    [/technical|system|maintain/i, "Technical Operations"],
    [/train|teach|instruct/i, "Instructional Design"],
  ];
  return rules.filter(([pattern]) => pattern.test(text)).map(([, skill]) => skill);
}
