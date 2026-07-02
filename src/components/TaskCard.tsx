import { useState } from 'react'
import { format, isPast, parseISO } from 'date-fns'
import type { Task } from '../types'
import { useTaskStore } from '../store'
import { TaskForm } from './TaskForm'

const PRIORITY_LABEL = { high: '高', medium: '中', low: '低' }
const PRIORITY_COLOR = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-green-100 text-green-700',
}
const STATUS_LABEL = { todo: '未着手', in_progress: '進行中', done: '完了' }
const STATUS_COLOR = {
  todo: 'bg-gray-100 text-gray-600',
  in_progress: 'bg-blue-100 text-blue-700',
  done: 'bg-emerald-100 text-emerald-700',
}

interface Props {
  task: Task
}

export function TaskCard({ task }: Props) {
  const { deleteTask, setStatus } = useTaskStore()
  const [editing, setEditing] = useState(false)

  const isOverdue = task.dueDate && task.status !== 'done' && isPast(parseISO(task.dueDate))

  const cycleStatus = () => {
    const next = { todo: 'in_progress', in_progress: 'done', done: 'todo' } as const
    setStatus(task.id, next[task.status])
  }

  return (
    <>
      <div className={`bg-white rounded-xl border p-4 shadow-sm hover:shadow-md transition-shadow ${task.status === 'done' ? 'opacity-60' : ''}`}>
        <div className="flex items-start gap-3">
          <button
            onClick={cycleStatus}
            className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
              task.status === 'done'
                ? 'bg-emerald-500 border-emerald-500 text-white'
                : task.status === 'in_progress'
                ? 'border-blue-400 bg-blue-50'
                : 'border-gray-300 hover:border-blue-400'
            }`}
            title="ステータスを進める"
          >
            {task.status === 'done' && (
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
            {task.status === 'in_progress' && <span className="w-2 h-2 rounded-full bg-blue-400" />}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className={`font-medium text-gray-800 text-sm leading-snug ${task.status === 'done' ? 'line-through text-gray-400' : ''}`}>
                {task.title}
              </h3>
              <div className="flex gap-1 flex-shrink-0">
                <button
                  onClick={() => setEditing(true)}
                  className="text-gray-400 hover:text-gray-600 p-1 rounded"
                  title="編集"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-gray-400 hover:text-red-500 p-1 rounded"
                  title="削除"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>

            {task.description && (
              <p className="text-xs text-gray-500 mt-1 line-clamp-2">{task.description}</p>
            )}

            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${PRIORITY_COLOR[task.priority]}`}>
                {PRIORITY_LABEL[task.priority]}
              </span>
              <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${STATUS_COLOR[task.status]}`}>
                {STATUS_LABEL[task.status]}
              </span>
              {task.dueDate && (
                <span className={`text-xs ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-400'}`}>
                  {isOverdue ? '期限切れ: ' : '期限: '}
                  {format(parseISO(task.dueDate), 'M/d')}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {editing && <TaskForm task={task} onClose={() => setEditing(false)} />}
    </>
  )
}
