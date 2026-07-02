import { useState, useRef, useEffect } from 'react'
import { useMemoStore } from '../store'
import type { Memo } from '../types'

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function MemoEditor({ memo, onDelete }: { memo: Memo; onDelete: () => void }) {
  const { updateMemo } = useMemoStore()
  const [title, setTitle] = useState(memo.title)
  const [content, setContent] = useState(memo.content)
  const contentRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setTitle(memo.title)
    setContent(memo.content)
  }, [memo.id])

  const handleTitleBlur = () => {
    if (title !== memo.title) updateMemo(memo.id, { title })
  }

  const handleContentBlur = () => {
    if (content !== memo.content) updateMemo(memo.id, { content })
  }

  const autoResize = () => {
    const el = contentRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight}px`
    }
  }

  useEffect(() => {
    autoResize()
  }, [content])

  return (
    <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
      <div className="flex items-center gap-2 px-4 pt-3 pb-2 border-b">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleTitleBlur}
          placeholder="タイトル（任意）"
          className="flex-1 text-sm font-medium text-gray-800 placeholder-gray-300 focus:outline-none bg-transparent"
        />
        <span className="text-xs text-gray-300 shrink-0">{formatDate(memo.updatedAt)}</span>
        <button
          onClick={onDelete}
          className="text-gray-300 hover:text-red-400 transition-colors shrink-0"
          aria-label="削除"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
      <textarea
        ref={contentRef}
        value={content}
        onChange={(e) => { setContent(e.target.value); autoResize() }}
        onBlur={handleContentBlur}
        placeholder="メモを入力..."
        rows={4}
        className="w-full px-4 py-3 text-sm text-gray-700 placeholder-gray-300 focus:outline-none resize-none bg-transparent leading-relaxed"
      />
    </div>
  )
}

export function MemoPanel() {
  const { memos, addMemo, deleteMemo } = useMemoStore()

  const handleAdd = () => {
    addMemo()
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          onClick={handleAdd}
          className="flex items-center gap-1.5 bg-blue-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          新規メモ
        </button>
      </div>

      {memos.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          <p className="text-sm">メモがありません</p>
        </div>
      ) : (
        <div className="space-y-3">
          {memos.map((memo) => (
            <MemoEditor key={memo.id} memo={memo} onDelete={() => deleteMemo(memo.id)} />
          ))}
        </div>
      )}
    </div>
  )
}
