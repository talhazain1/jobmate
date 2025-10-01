import { z } from 'zod'

export const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export const projectSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(500).optional(),
})

export const noteSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  tags: z.array(z.string()).optional(),
})

export const eventSchema = z.object({
  title: z.string().min(1),
  start: z.string(),
  end: z.string().optional(),
  description: z.string().optional(),
}) 