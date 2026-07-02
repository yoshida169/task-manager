export type Priority = 'high' | 'medium' | 'low'
export type Status = 'todo' | 'in_progress' | 'done'

export interface Task {
  id: string
  title: string
  description: string
  priority: Priority
  status: Status
  dueDate: string | null
  createdAt: string
}

export interface Memo {
  id: string
  title: string
  content: string
  createdAt: string
  updatedAt: string
}
