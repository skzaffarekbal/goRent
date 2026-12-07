import { z } from 'zod';

export const CreateFaqSchema = z.object({
  question: z
    .string({ required_error: 'Question is required' })
    .min(10, { message: 'Question must be at least 10 characters long' })
    .max(255, { message: 'Question must be at most 255 characters long' }),
  answer: z
    .string({ required_error: 'Answer is required' })
    .min(10, { message: 'Answer must be at least 10 characters long' })
    .max(1024, { message: 'Answer must be at most 1024 characters long' }),
  isActive: z.boolean().optional().default(false),
});
