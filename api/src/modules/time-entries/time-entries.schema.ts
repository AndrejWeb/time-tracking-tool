import { z } from 'zod';

export const createTimeEntrySchema = z.object({
  description: z.string().nullable().optional(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime().nullable().optional(),
  duration: z.number().int().min(0).nullable().optional(),
  billable: z.boolean().optional(),
  projectId: z.number().int().positive(),
  tagIds: z.array(z.number().int().positive()).optional(),
});

export const startTimerSchema = z.object({
  description: z.string().nullable().optional(),
  projectId: z.number().int().positive(),
  billable: z.boolean().optional(),
  tagIds: z.array(z.number().int().positive()).optional(),
});

export const updateTimeEntrySchema = z.object({
  description: z.string().nullable().optional(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().nullable().optional(),
  duration: z.number().int().min(0).nullable().optional(),
  billable: z.boolean().optional(),
  projectId: z.number().int().positive().optional(),
  tagIds: z.array(z.number().int().positive()).optional(),
});

export const timeEntryQuerySchema = z.object({
  projectId: z.string().regex(/^\d+$/).transform(Number).optional(),
  userId: z.string().regex(/^\d+$/).transform(Number).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  billable: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
});

export type CreateTimeEntryInput = z.infer<typeof createTimeEntrySchema>;
export type StartTimerInput = z.infer<typeof startTimerSchema>;
export type UpdateTimeEntryInput = z.infer<typeof updateTimeEntrySchema>;
