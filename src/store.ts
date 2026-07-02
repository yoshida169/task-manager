import { create } from 'zustand'
import type { Task, Priority, Status, Memo } from './types'
import { api } from './lib/api'

interface TaskStore {
  tasks: Task[]
  loading: boolean
  error: string | null
  fetchTasks: () => Promise<void>
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => Promise<void>
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  setStatus: (id: string, status: Status) => Promise<void>
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  loading: false,
  error: null,

  fetchTasks: async () => {
    set({ loading: true, error: null })
    try {
      const tasks = await api.get<Task[]>('/tasks')
      set({ tasks, loading: false })
    } catch (e) {
      set({ error: String(e), loading: false })
    }
  },

  addTask: async (task) => {
    const created = await api.post<Task>('/tasks', task)
    set((state) => ({ tasks: [...state.tasks, created] }))
  },

  updateTask: async (id, updates) => {
    const prev = get().tasks
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }))
    try {
      await api.put<Task>(`/tasks/${id}`, updates)
    } catch (e) {
      set({ tasks: prev, error: String(e) })
    }
  },

  deleteTask: async (id) => {
    const prev = get().tasks
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }))
    try {
      await api.delete(`/tasks/${id}`)
    } catch (e) {
      set({ tasks: prev, error: String(e) })
    }
  },

  setStatus: async (id, status) => {
    return get().updateTask(id, { status })
  },
}))

export type FilterStatus = Status | 'all' | 'incomplete'
export type FilterPriority = Priority | 'all'

interface MemoStore {
  memos: Memo[]
  loading: boolean
  error: string | null
  fetchMemos: () => Promise<void>
  addMemo: () => Promise<string>
  updateMemo: (id: string, updates: Partial<Pick<Memo, 'title' | 'content'>>) => Promise<void>
  deleteMemo: (id: string) => Promise<void>
}

export const useMemoStore = create<MemoStore>((set, get) => ({
  memos: [],
  loading: false,
  error: null,

  fetchMemos: async () => {
    set({ loading: true, error: null })
    try {
      const memos = await api.get<Memo[]>('/memos')
      set({ memos, loading: false })
    } catch (e) {
      set({ error: String(e), loading: false })
    }
  },

  addMemo: async () => {
    const created = await api.post<Memo>('/memos')
    set((state) => ({ memos: [created, ...state.memos] }))
    return created.id
  },

  updateMemo: async (id, updates) => {
    const prev = get().memos
    set((state) => ({
      memos: state.memos.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    }))
    try {
      const updated = await api.put<Memo>(`/memos/${id}`, updates)
      set((state) => ({ memos: state.memos.map((m) => (m.id === id ? updated : m)) }))
    } catch (e) {
      set({ memos: prev, error: String(e) })
    }
  },

  deleteMemo: async (id) => {
    const prev = get().memos
    set((state) => ({ memos: state.memos.filter((m) => m.id !== id) }))
    try {
      await api.delete(`/memos/${id}`)
    } catch (e) {
      set({ memos: prev, error: String(e) })
    }
  },
}))
