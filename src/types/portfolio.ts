export type Locale = "fr" | "en";

export interface LocalizedText {
  fr: string;
  en: string;
}

export type ProjectCategory =
  | "dev"
  | "finance"
  | "management"
  | "social"
  | "data";

export interface ProfileData {
  name: string;
  monogram: string;
  title: LocalizedText;
  availability: LocalizedText;
  pitch: LocalizedText;
  about: LocalizedText[];
  traits: LocalizedText[];
  location: string;
  email: string;
  phone: string;
  whatsapp: string;
  linkedin: string;
  github: string;
  cvUrl: string;
  cvUrlEn: string;
  photoUrl: string;
  seoKeywords: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: LocalizedText;
  category: ProjectCategory;
  period: string;
  summary: LocalizedText;
  context: LocalizedText;
  role: LocalizedText;
  tools: string[];
  highlights: LocalizedText[];
  coverImage: string;
  galleryImages: string[];
  liveUrl: string;
  repoUrl: string;
  pdfUrl: string;
  featured: boolean;
}

export interface SkillGroup {
  id: string;
  title: LocalizedText;
  items: string[];
}

export interface TimelineItem {
  id: string;
  type: "education" | "experience";
  period: string;
  title: LocalizedText;
  organization: string;
  location: string;
  description: LocalizedText;
}

export interface CertificationItem {
  id: string;
  title: LocalizedText;
  issuer: string;
  date: string;
  credentialUrl: string;
  description: LocalizedText;
}

export interface PortfolioData {
  profile: ProfileData;
  projects: ProjectItem[];
  skills: SkillGroup[];
  timeline: TimelineItem[];
  certifications: CertificationItem[];
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}
