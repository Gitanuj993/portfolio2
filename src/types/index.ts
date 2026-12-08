export type ProjectStatus = 'Featured' | 'Open Source' | 'In Progress' | 'Archived';

export type EngagementType = 'freelance' | 'consulting' | 'fulltime' | 'advisory' | 'Communication';

export interface Project {
  id: string;
  name: string;
  slug: string;
  description: string;
  problemSolved: string;
  architectureHighlights: string[];
  technologies: string[];
  githubUrl: string;
  liveUrl?: string;
  featured: boolean;
  status: ProjectStatus;
  year: string;
  category: 'Backend & Systems' | 'Machine Learning' | 'Developer Tools' | 'Web & Frontend';
  order: number;
  demoSlug?: string;
}

export interface ServiceOffering {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  detailedScope: string[];
  deliverables: string[];
  technologies: string[];
  idealFor: string;
  typicalTimeline: string;
  startingPriceIndicator?: string;
  featuredDemoSlug?: string;
  order: number;
}

export interface InteractiveDemoConfig {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  serviceId?: string;
  demoType: 'ecommerce-catalog' | 'latency-monitor' | 'consensus-visualizer' | 'custom-sandbox';
  enabled: boolean;
  telemetryPoints: {
    label: string;
    value: string;
    unit?: string;
  }[];
  githubRepoUrl?: string;
  liveUrl?: string;
}

export interface CaseStudy {
  id: string;
  projectId: string;
  clientOrContext: string;
  executiveSummary: string;
  problemStatement: string;
  architectureFlow: {
    stage: string;
    component: string;
    detail: string;
    protocolTag?: string;
  }[];
  architecturalDecisions: {
    decision: string;
    rationale: string;
    alternativeConsidered: string;
  }[];
  metricsAchieved: {
    metric: string;
    before: string;
    after: string;
    percentageImprovement?: string;
  }[];
  testimonial?: {
    quote: string;
    author: string;
    title: string;
    company: string;
  };
}

export interface OpportunityLead {
  id: string;
  createdAt: string;
  engagementType: EngagementType;
  clientName: string;
  clientEmail: string;
  companyOrProjectName?: string;
  serviceInterest?: string;
  estimatedBudgetRange?: string;
  desiredTimeline?: string;
  scheduledSlot?: string;
  projectDescription: string;
  status: 'new' | 'contacted' | 'scoping' | 'won' | 'closed';
  notes?: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  source: string;
  createdAt: string;
}

export interface EmploymentProfile {
  targetRoles: string[];
  workAuthorization: string;
  availability: string;
  locationPreference: string;
  preferredStack: string[];
  valuesAndStyle: string[];
  resumePdfUrl: string;
  atsResumePdfUrl: string;
}

export type PostStatus = 'published' | 'draft';

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  category: 'Engineering' | 'Backend' | 'AI / ML' | 'Computer Science' | 'Architecture' | 'Career';
  tags: string[];
  status: PostStatus;
  publishedAt: string;
  readingTime: string;
  author: {
    name: string;
    role: string;
  };
  seoTitle?: string;
  seoDescription?: string;
  views?: number;
  relatedServiceSlug?: string;
}

export interface Experience {
  id: string;
  organization: string;
  role: string;
  location: string;
  duration: string;
  startDate: string;
  endDate: string;
  description: string;
  responsibilities: string[];
  technologies: string[];
  achievements: string[];
  order: number;
}

export interface SkillCategory {
  category: string;
  description: string;
  items: {
    name: string;
    note?: string;
  }[];
}

export interface SiteSettings {
  name: string;
  headline: string;
  role: string;
  subheadline: string;
  bioShort: string;
  bioFull: string[];
  currentlyBuilding: string;
  currentlyLearning: string;
  currentlyExploring: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  xUrl: string;
  resumeUrl: string;
  location: string;
  seoTitle: string;
  seoDescription: string;
  statusTicker: string;
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin';
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}
