import { Hono } from 'hono'
import { eq } from 'drizzle-orm'
import { zValidator } from '@hono/zod-validator'
import { db } from '../db/client'
import { memos } from '../db/schema'
import { updateMemoSchema } from '../schemas/validation'

export const memoRoutes = new Hono()
  .get('/', (c) => {
    return c.json(db.select().from(memos).all())
  })
  .post('/', (c) => {
    const now = new Date().toISOString()
    const memo = { id: crypto.randomUUID(), title: '', content: '', createdAt: now, updatedAt: now }
    db.insert(memos).values(memo).run()
    return c.json(memo, 201)
  })
  .put('/:id', zValidator('json', updateMemoSchema), (c) => {
    const id = c.req.param('id')
    const updates = { ...c.req.valid('json'), updatedAt: new Date().toISOString() }
    db.update(memos).set(updates).where(eq(memos.id, id)).run()
    const updated = db.select().from(memos).where(eq(memos.id, id)).get()
    if (!updated) return c.json({ error: 'not found' }, 404)
    return c.json(updated)
  })
  .delete('/:id', (c) => {
    db.delete(memos).where(eq(memos.id, c.req.param('id'))).run()
    return c.body(null, 204)
  })
