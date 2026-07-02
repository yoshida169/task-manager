import type { Task, Memo } from '../types'
import { api } from './api'

const MIGRATION_DONE_KEY = 'task-manager-migrated-to-server'
const TASKS_KEY = 'task-manager'
const MEMOS_KEY = 'task-manager-memos'

function readPersistedField<T>(key: string, field: string): T[] {
  const raw = localStorage.getItem(key)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return parsed?.state?.[field] ?? []
  } catch {
    return []
  }
}

export async function migrateLocalStorageIfNeeded(): Promise<void> {
  if (localStorage.getItem(MIGRATION_DONE_KEY) === 'true') return

  const tasks = readPersistedField<Task>(TASKS_KEY, 'tasks')
  const memos = readPersistedField<Memo>(MEMOS_KEY, 'memos')

  if (tasks.length === 0 && memos.length === 0) {
    localStorage.setItem(MIGRATION_DONE_KEY, 'true')
    return
  }

  try {
    await api.post('/migrate', { tasks, memos })
    localStorage.setItem(MIGRATION_DONE_KEY, 'true')
    localStorage.removeItem(TASKS_KEY)
    localStorage.removeItem(MEMOS_KEY)
  } catch (e) {
    console.error('localStorageからの移行に失敗しました。次回起動時に再試行します。', e)
  }
}
