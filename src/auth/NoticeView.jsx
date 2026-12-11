import { useEffect, useState } from 'react'
import { supabase } from '../storage/supabase'
import { Button, Modal, WindowPanel } from '../ui'

function todayIso() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function toRocDate(iso) {
  if (!iso || !iso.includes('-')) return iso || ''
  const [y, m, d] = iso.split('-')
  return `${Number(y) - 1911}/${m}/${d}`
}

export function NoticeView() {
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [activeNotice, setActiveNotice] = useState(null)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }
    supabase
      .from('notices')
      .select('*')
      .order('notice_date', { ascending: false })
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setNotices(data)
        setLoading(false)
      })
  }, [])

  async function handleAdd(e) {
    e.preventDefault()
    const cleanTitle = title.trim()
    const cleanBody = body.trim()
    if (!cleanTitle || !cleanBody) return setError('請輸入標題與內容')

    const newItem = {
      id: `n-${Date.now()}`,
      notice_date: todayIso(),
      title: cleanTitle,
      body: cleanBody,
    }

    setNotices((prev) => [newItem, ...prev])
    setTitle('')
    setBody('')
    setError('')
    setFormOpen(false)

    if (supabase) {
      const { error: err } = await supabase.from('notices').insert(newItem)
      if (err) alert('公告儲存失敗：' + err.message)
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    const targetId = deleteTarget.id
    setNotices((prev) => prev.filter((n) => n.id !== targetId))
    if (activeNotice?.id === targetId) setActiveNotice(null)
    setDeleteTarget(null)

    if (supabase) {
      await supabase.from('notices').delete().eq('id', targetId)
    }
  }

  return (
    <WindowPanel
      title="店內公告"
      right={
        <Button
          type="button"
          variant={formOpen ? 'primary' : 'secondary'}
          onClick={() => {
            setFormOpen((v) => !v)
            setError('')
          }}
          className="px-2.5"
        >
          新增公告
        </Button>
      }
    >
      {formOpen ? (
        <form onSubmit={handleAdd} className="space-y-2.5 pb-1">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="公告標題"
            className="min-h-11 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-3 text-base text-[#1f2b40]"
          />
          <textarea
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="公告內容"
            className="w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] p-3 text-base text-[#1f2b40]"
          />
          {error ? (
            <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="secondary" onClick={() => setFormOpen(false)}>
              取消
            </Button>
            <Button type="submit">發布</Button>
          </div>
        </form>
      ) : loading ? (
        <p className="text-sm text-stone-500">載入公告中...</p>
      ) : notices.length === 0 ? (
        <p className="text-sm text-stone-500">目前沒有公告</p>
      ) : (
        <ul className="divide-y divide-stone-100">
          {notices.map((item) => (
            <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
              <button
                type="button"
                onClick={() => setActiveNotice(item)}
                className="flex w-full items-center justify-between gap-3 text-left"
              >
                <span className="truncate text-sm font-semibold text-[#1f2b40]">{item.title}</span>
                <span className="shrink-0 text-xs tabular-nums text-stone-500">{toRocDate(item.notice_date)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={Boolean(activeNotice)}
        hideClose
        title={
          <div className="flex w-full items-center justify-between gap-3">
            <span className="truncate">{activeNotice?.title || '公告內容'}</span>
            <span className="shrink-0 text-xs font-normal tabular-nums text-stone-500">
              {toRocDate(activeNotice?.notice_date)}
            </span>
          </div>
        }
        onClose={() => setActiveNotice(null)}
      >
        <div className="space-y-3">
          <div className="rounded-[2px] bg-stone-50 p-3">
            <p className="whitespace-pre-wrap text-sm text-stone-700">{activeNotice?.body}</p>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-stone-100 pt-2.5">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDeleteTarget(activeNotice)}
              className="px-2.5 text-red-700"
            >
              刪除
            </Button>
            <Button type="button" onClick={() => setActiveNotice(null)} className="px-3">
              關閉
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(deleteTarget)} title="確認刪除公告" onClose={() => setDeleteTarget(null)}>
        <div className="space-y-3 text-sm text-stone-700">
          <p>
            確定要刪除 <span className="font-semibold text-stone-900">{deleteTarget?.title}</span> 嗎？
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="secondary" onClick={() => setDeleteTarget(null)}>
              取消
            </Button>
            <Button type="button" onClick={handleConfirmDelete} className="text-red-200">
              確認刪除
            </Button>
          </div>
        </div>
      </Modal>
    </WindowPanel>
  )
}
