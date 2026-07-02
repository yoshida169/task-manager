import { Hono } from 'hono'
import { eq } from 'drizzle-orm'
import { zValidator } from '@hono/zod-validator'
import { db } from '../db/client'
import { tasks, memos, migrationState } from '../db/schema'
import { migratePayloadSchema } from '../schemas/validation'

const MIGRATION_KEY = 'initial'

export const migrateRoutes = new Hono().post('/', zValidator('json', migratePayloadSchema), (c) => {
  const already = db.select().from(migrationState).where(eq(migrationState.key, MIGRATION_KEY)).get()
  if (already) {
    return c.json({ migrated: false, reason: 'already migrated' })
  }

  const { tasks: incomingTasks, memos: incomingMemos } = c.req.valid('json')

  db.transaction((tx) => {
    for (const task of incomingTasks) {
      tx.insert(tasks).values(task).onConflictDoNothing().run()
    }
    for (const memo of incomingMemos) {
      tx.insert(memos).values(memo).onConflictDoNothing().run()
    }
    tx.insert(migrationState)
      .values({ key: MIGRATION_KEY, migratedAt: new Date().toISOString() })
      .run()
  })

  return c.json({ migrated: true, taskCount: incomingTasks.length, memoCount: incomingMemos.length })
})
