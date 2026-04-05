import { z } from 'zod';

export const updateUserSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  avatar: z.string().nullable().optional(),
  hourlyRate: z.number().min(0).nullable().optional(),
});

export const userIdParamSchema = z.object({
  id: z.string().regex(/^\d+$/).transform(Number),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
