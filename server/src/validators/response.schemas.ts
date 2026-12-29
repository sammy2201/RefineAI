import { EvaluationRating } from '@prisma/client';
import { z } from 'zod';

export const generateSchema = z.object({
  prompt: z.string().trim().min(3, 'Prompt must contain at least 3 characters.').max(20_000),
});

export const evaluateSchema = z
  .object({
    rating: z.nativeEnum(EvaluationRating),
    feedback: z.string().trim().min(3, 'Feedback must contain at least 3 characters.').max(10_000),
    correctedContent: z.string().trim().max(100_000).optional(),
  })
  .transform((value) => ({
    ...value,
    correctedContent: value.correctedContent || undefined,
  }));

export const listQuerySchema = z.object({
  search: z.string().trim().max(500).optional().default(''),
  status: z
    .enum(['ALL', 'PENDING', 'CORRECT', 'PARTIALLY_CORRECT', 'INCORRECT', 'INCOMPLETE', 'MISLEADING'])
    .optional()
    .default('ALL'),
  sort: z.enum(['newest', 'oldest']).optional().default('newest'),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});
