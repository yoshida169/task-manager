import { sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const tasks = sqliteTable('tasks', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  priority: text('priority', { enum: ['high', 'medium', 'low'] }).notNull(),
  status: text('status', { enum: ['todo', 'in_progress', 'done'] }).notNull(),
  dueDate: text('due_date'),
  createdAt: text('created_at').notNull(),
})

export const memos = sqliteTable('memos', {
  id: text('id').primaryKey(),
  title: text('title').notNull().default(''),
  content: text('content').notNull().default(''),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
})

export const migrationState = sqliteTable('migration_state', {
  key: text('key').primaryKey(),
  migratedAt: text('migrated_at').notNull(),
})
