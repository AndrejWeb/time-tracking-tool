import { z } from 'zod';

export const createProjectSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().nullable().optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  status: z.enum(['ACTIVE', 'ARCHIVED', 'COMPLETED']).optional(),
  budgetHours: z.number().min(0).nullable().optional(),
  hourlyRate: z.number().min(0).nullable().optional(),
  startDate: z.string().datetime().nullable().optional(),
  endDate: z.string().datetime().nullable().optional(),
  clientId: z.number().int().positive().nullable().optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export const projectQuerySchema = z.object({
  status: z.enum(['ACTIVE', 'ARCHIVED', 'COMPLETED']).optional(),
  clientId: z.string().regex(/^\d+$/).transform(Number).optional(),
});

export const addMembersSchema = z.object({
  userIds: z.array(z.number().int().positive()).min(1),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
