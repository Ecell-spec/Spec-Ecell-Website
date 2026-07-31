import { z } from 'zod';

export const createRegistrationSchema = z.object({
  eventId: z.string().min(1, 'Event ID is required'),
  eventTitle: z.string().optional(),
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Please enter a valid email address'),
  studentId: z.string().min(3, 'Student ID is required'),
  phone: z.string().min(5, 'Phone number is required'),
  department: z.string().min(2, 'Department is required'),
  year: z.string().min(1, 'Year of study is required'),
});

export const updateRegistrationSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'ATTENDED', 'CANCELLED']).optional(),
  name: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  department: z.string().optional(),
  year: z.string().optional(),
});

export type CreateRegistrationInput = z.infer<typeof createRegistrationSchema>;
export type UpdateRegistrationInput = z.infer<typeof updateRegistrationSchema>;
