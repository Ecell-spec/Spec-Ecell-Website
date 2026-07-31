import { z } from 'zod';

export const corePillarSchema = z.object({
  id: z.string().optional(),
  title: z.string().optional().or(z.literal('')),
  description: z.string().optional().or(z.literal('')),
  icon: z.string().optional().or(z.literal('')),
});

export const statisticItemSchema = z.object({
  id: z.string().optional(),
  label: z.string().optional().or(z.literal('')),
  value: z.string().optional().or(z.literal('')),
  suffix: z.string().optional().or(z.literal('')),
});

export const milestoneItemSchema = z.object({
  id: z.string().optional(),
  year: z.string().optional().or(z.literal('')),
  title: z.string().optional().or(z.literal('')),
  description: z.string().optional().or(z.literal('')),
});

export const timetableItemSchema = z.object({
  id: z.string().optional(),
  time: z.string().optional().or(z.literal('')),
  title: z.string().optional().or(z.literal('')),
  description: z.string().optional().or(z.literal('')),
  speaker: z.string().optional().or(z.literal('')),
});

export const updateAboutSchema = z.object({
  aboutDescription: z.string().optional().or(z.literal('')),
  vision: z.string().optional().or(z.literal('')),
  mission: z.string().optional().or(z.literal('')),
  corePillars: z.array(corePillarSchema).optional(),
  statistics: z.array(statisticItemSchema).optional(),
  milestones: z.array(milestoneItemSchema).optional(),
  timetable: z.array(timetableItemSchema).optional(),
});

export type UpdateAboutInput = z.infer<typeof updateAboutSchema>;
