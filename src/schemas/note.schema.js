import { z } from 'zod';

export const createNoteSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title cannot exceed 200 characters'),
  content: z.string().max(50_000, 'Content cannot exceed 50000 characters').default('')
}).strict();

export const updateNoteSchema = z.object({
  title: z.string().trim().min(1, 'Title cannot be empty').max(200, 'Title cannot exceed 200 characters').optional(),
  content: z.string().max(50_000, 'Content cannot exceed 50000 characters').optional()
}).strict().refine((value) => Object.keys(value).length > 0, {
  message: 'Provide at least one field to update'
});

export const listNotesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
  search: z.string().trim().max(200).default('')
});

export const noteIdSchema = z.string().regex(/^[1-9]\d*$/, 'Note ID must be a positive integer');
