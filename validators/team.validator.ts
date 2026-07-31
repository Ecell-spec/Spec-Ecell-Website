import { z } from 'zod';

export const teamDepartmentEnum = z.enum(['Leadership', 'Core', 'Creative', 'Support', 'Outreach']);

export const createTeamMemberSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  position: z.string().min(1, 'Position title is required'),
  department: teamDepartmentEnum,
  photoUrl: z.string().optional().or(z.literal('')),
  linkedin: z.string().optional().or(z.literal('')),
  email: z.string().optional().or(z.literal('')),
  displayOrder: z.number().int().default(0),
  active: z.boolean().default(true),
});

export const updateTeamMemberSchema = createTeamMemberSchema.partial();

export const reorderTeamSchema = z.object({
  items: z.array(
    z.object({
      id: z.string().min(1),
      displayOrder: z.number().int(),
    })
  ),
});

export type CreateTeamMemberInput = z.infer<typeof createTeamMemberSchema>;
export type UpdateTeamMemberInput = z.infer<typeof updateTeamMemberSchema>;
export type ReorderTeamInput = z.infer<typeof reorderTeamSchema>;
