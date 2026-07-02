import { z } from 'zod'

export const prioritySchema = z.enum(['high', 'medium', 'low'])
export const statusSchema = z.enum(['todo', 'in_progress', 'done'])

export const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(''),
  priority: prioritySchema,
  status: statusSchema,
  dueDate: z.string().nullable(),
})

export const updateTaskSchema = createTaskSchema.partial()

export const updateMemoSchema = z.object({
  title: z.string().optional(),
  content: z.string().optional(),
})

export const migratePayloadSchema = z.object({
  tasks: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      description: z.string(),
      priority: prioritySchema,
      status: statusSchema,
      dueDate: z.string().nullable(),
      createdAt: z.string(),
    })
  ),
  memos: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      content: z.string(),
      createdAt: z.string(),
      updatedAt: z.string(),
    })
  ),
})
