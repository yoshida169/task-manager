import { useState, useMemo, useEffect } from 'react'
import { useTaskStore, useMemoStore, type FilterStatus, type FilterPriority } from './store'
import { TaskCard } from './components/TaskCard'
import { TaskForm } from './components/TaskForm'
import { MemoPanel } from './components/MemoPanel'
import type { Priority, Status } from './types'
import { migrateLocalStorageIfNeeded } from './lib/migrateLocalStorage'

type AppTab = 'tasks' | 'memo'

const STATUS_TABS: { value: FilterStatus; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'incomplete', label: '未完了' },
  { value: 'todo', label: '未着手' },
  { value: 'in_progress', label: '進行中' },
  { value: 'done', label: '完了' },
]

const PRIORITY_OPTIONS: { value: FilterPriority; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' },
]

const SORT_OPTIONS = [
  { value: 'createdAt_desc', label: '追加順（新しい）' },
  { value: 'createdAt_asc', label: '追加順（古い）' },
  { value: 'dueDate_asc', label: '期限順' },
  { value: 'priority_desc', label: '優先度順' },
]

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 }
const STATUS_RANK: Record<Status, number> = { todo: 0, in_progress: 1, done: 2 }

export default function App() {
  const { tasks, fetchTasks } = useTaskStore()
  const { fetchMemos } = useMemoStore()
  const [ready, setReady] = useState(false)
  const [activeTab, setActiveTab] = useState<AppTab>('tasks')
  const [showForm, setShowForm] = useState(false)
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [filterPriority, setFilterPriority] = useState<FilterPriority>('all')
  const [sort, setSort] = useState('createdAt_desc')
  const [search, setSearch] = useState('')

  useEffect(() => {
    migrateLocalStorageIfNeeded()
      .then(() => Promise.all([fetchTasks(), fetchMemos()]))
      .then(() => setReady(true))
  }, [fetchTasks, fetchMemos])

  const counts = useMemo(() => ({
    all: tasks.length,
    incomplete: tasks.filter((t) => t.status !== 'done').length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  }), [tasks])

  const filtered = useMemo(() => {
    let result = [...tasks]

    if (filterStatus === 'incomplete') result = result.filter((t) => t.status !== 'done')
    else if (filterStatus !== 'all') result = result.filter((t) => t.status === filterStatus)
    if (filterPriority !== 'all') result = result.filter((t) => t.priority === filterPriority)
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter((t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q))
    }

    const [key, dir] = sort.split('_')
    result.sort((a, b) => {
      if (key === 'createdAt') {
        const diff = a.createdAt.localeCompare(b.createdAt)
        return dir === 'asc' ? diff : -diff
      }
      if (key === 'dueDate') {
        if (!a.dueDate && !b.dueDate) return 0
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return a.dueDate.localeCompare(b.dueDate)
      }
      if (key === 'priority') {
        return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
      }
      return 0
    })

    result.sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status])

    return result
  }, [tasks, filterStatus, filterPriority, search, sort])

  if (!ready) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center text-sm text-gray-400">
        読み込み中...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => setActiveTab('tasks')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'tasks'
                  ? 'bg-white text-gray-800 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              タスク
            </button>
            <button
              onClick={() => setActiveTab('memo')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'memo'
                  ? 'bg-white text-gray-800 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              メモ
            </button>
          </div>

          {activeTab === 'tasks' && (
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-1.5 bg-blue-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              追加
            </button>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-4 space-y-4">
        {activeTab === 'memo' ? (
          <MemoPanel />
        ) : (
          <>
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="タスクを検索..."
                className="w-full pl-9 pr-4 py-2 bg-white border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex bg-white border rounded-lg overflow-hidden text-sm">
                {STATUS_TABS.map((tab) => (
                  <button
                    key={tab.value}
                    onClick={() => setFilterStatus(tab.value)}
                    className={`px-3 py-1.5 transition-colors ${
                      filterStatus === tab.value
                        ? 'bg-blue-600 text-white font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {tab.label}
                    <span className={`ml-1 text-xs ${filterStatus === tab.value ? 'text-blue-100' : 'text-gray-400'}`}>
                      {counts[tab.value as keyof typeof counts] ?? ''}
                    </span>
                  </button>
                ))}
              </div>

              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value as FilterPriority)}
                className="border rounded-lg px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {PRIORITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>優先度: {o.label}</option>
                ))}
              </select>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="border rounded-lg px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p className="text-sm">タスクがありません</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filtered.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {showForm && <TaskForm onClose={() => setShowForm(false)} />}
    </div>
  )
}
