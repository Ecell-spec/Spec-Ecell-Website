import { z } from 'zod';

export const heroSectionSchema = z.object({
  title: z.string().optional().or(z.literal('')),
  subtitle: z.string().optional().or(z.literal('')),
  backgroundImageUrl: z.string().optional().or(z.literal('')),
  ctaText: z.string().optional().or(z.literal('')),
  ctaLink: z.string().optional().or(z.literal('')),
});

export const facultyMemberSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional().or(z.literal('')),
  title: z.string().optional().or(z.literal('')),
  department: z.string().optional().or(z.literal('')),
  bio: z.string().optional().or(z.literal('')),
  photoUrl: z.string().optional().or(z.literal('')),
});

export const leaderMemberSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional().or(z.literal('')),
  role: z.string().optional().or(z.literal('')),
  bio: z.string().optional().or(z.literal('')),
  photoUrl: z.string().optional().or(z.literal('')),
  linkedinUrl: z.string().optional().or(z.literal('')),
});

export const faqItemSchema = z.object({
  id: z.string().optional(),
  question: z.string().optional().or(z.literal('')),
  answer: z.string().optional().or(z.literal('')),
  category: z.string().optional().or(z.literal('')),
});

export const contactInfoSchema = z.object({
  email: z.string().optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
  officeHours: z.string().optional().or(z.literal('')),
  twitterUrl: z.string().optional().or(z.literal('')),
  linkedinUrl: z.string().optional().or(z.literal('')),
  instagramUrl: z.string().optional().or(z.literal('')),
  githubUrl: z.string().optional().or(z.literal('')),
});

export const updateHomepageSchema = z.object({
  hero: heroSectionSchema.optional(),
  faculty: z.array(facultyMemberSchema).optional(),
  leadership: z.array(leaderMemberSchema).optional(),
  faq: z.array(faqItemSchema).optional(),
  contact: contactInfoSchema.optional(),
});

export type UpdateHomepageInput = z.infer<typeof updateHomepageSchema>;
