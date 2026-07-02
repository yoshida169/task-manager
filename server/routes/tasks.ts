import { Hono } from 'hono'
import { eq } from 'drizzle-orm'
import { zValidator } from '@hono/zod-validator'
import { db } from '../db/client'
import { tasks } from '../db/schema'
import { createTaskSchema, updateTaskSchema } from '../schemas/validation'

export const taskRoutes = new Hono()
  .get('/', (c) => {
    return c.json(db.select().from(tasks).all())
  })
  .post('/', zValidator('json', createTaskSchema), (c) => {
    const body = c.req.valid('json')
    const task = {
      ...body,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    db.insert(tasks).values(task).run()
    return c.json(task, 201)
  })
  .put('/:id', zValidator('json', updateTaskSchema), (c) => {
    const id = c.req.param('id')
    const updates = c.req.valid('json')
    db.update(tasks).set(updates).where(eq(tasks.id, id)).run()
    const updated = db.select().from(tasks).where(eq(tasks.id, id)).get()
    if (!updated) return c.json({ error: 'not found' }, 404)
    return c.json(updated)
  })
  .delete('/:id', (c) => {
    db.delete(tasks).where(eq(tasks.id, c.req.param('id'))).run()
    return c.body(null, 204)
  })
