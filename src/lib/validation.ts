import { z } from "zod";

const localizedTextSchema = z.object({
  fr: z.string().trim(),
  en: z.string().trim(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(1).max(120),
  monogram: z.string().trim().min(1).max(6),
  title: localizedTextSchema,
  availability: localizedTextSchema,
  pitch: localizedTextSchema,
  about: z.array(localizedTextSchema).max(10),
  traits: z.array(localizedTextSchema).max(8),
  location: z.string().trim().max(120),
  email: z.string().trim().email().or(z.literal("")),
  phone: z.string().trim().max(40),
  whatsapp: z.string().trim().max(40),
  linkedin: z.string().trim().max(300),
  github: z.string().trim().max(300),
  cvUrl: z.string().trim().max(500),
  cvUrlEn: z.string().trim().max(500),
  photoUrl: z.string().trim().max(500),
  seoKeywords: z.string().trim().max(300),
});

export const projectSchema = z.object({
  id: z.string().trim().min(1).max(80),
  slug: z.string().trim().min(1).max(120),
  title: localizedTextSchema,
  category: z.enum(["dev", "finance", "management", "social", "data"]),
  period: z.string().trim().max(60),
  summary: localizedTextSchema,
  context: localizedTextSchema,
  role: localizedTextSchema,
  tools: z.array(z.string().trim().min(1).max(60)).max(20),
  highlights: z.array(localizedTextSchema).max(10),
  coverImage: z.string().trim().max(500),
  galleryImages: z.array(z.string().trim().max(500)).max(12),
  liveUrl: z.string().trim().max(500),
  repoUrl: z.string().trim().max(500),
  pdfUrl: z.string().trim().max(500),
  featured: z.boolean(),
});

export const skillGroupSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: localizedTextSchema,
  items: z.array(z.string().trim().min(1).max(80)).max(30),
});

export const timelineItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  type: z.enum(["education", "experience"]),
  period: z.string().trim().max(60),
  title: localizedTextSchema,
  organization: z.string().trim().max(160),
  location: z.string().trim().max(120),
  description: localizedTextSchema,
});

export const certificationSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: localizedTextSchema,
  issuer: z.string().trim().max(160),
  date: z.string().trim().max(60),
  credentialUrl: z.string().trim().max(500),
  description: localizedTextSchema,
});

export const portfolioSchema = z.object({
  profile: profileSchema,
  projects: z.array(projectSchema).max(100),
  skills: z.array(skillGroupSchema).max(12),
  timeline: z.array(timelineItemSchema).max(30),
  certifications: z.array(certificationSchema).max(30),
});

export const contactMessageInputSchema = z.object({
  name: z.string().trim().min(2, "Nom requis").max(120),
  email: z.string().trim().email("Email invalide").max(160),
  subject: z.string().trim().min(2, "Sujet requis").max(200),
  message: z.string().trim().min(10, "Message trop court").max(3000),
});

export const loginSchema = z.object({
  password: z.string().min(1).max(200),
});
