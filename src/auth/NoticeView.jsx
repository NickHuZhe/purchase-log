import { useEffect, useState } from 'react'
import { Button, Modal, WindowPanel } from '../ui'

const STORAGE_KEY = 'purchase-log:notices:v1'
const DEFAULT_NOTICES = [
  { id: 'n-1', date: '115/12/09', title: '進貨單位照單據填', body: '肉品照公斤、葉菜照台斤，不要自己換算；臨時改價點「調價」即可。' },
  { id: 'n-2', date: '115/12/09', title: '整批核對完再送出', body: '同家廠商先按「加入暫存」，對完數量與金額再按「整張送出」。' },
]

function todayRoc() {
  const d = new Date()
  return `${d.getFullYear() - 1911}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`
}

function loadNotices() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    return Array.isArray(parsed) ? parsed : DEFAULT_NOTICES
  } catch {
    return DEFAULT_NOTICES
  }
}

export function NoticeView({ onContinue }) {
  const [notices, setNotices] = useState(loadNotices)
  const [formOpen, setFormOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notices))
    } catch {}
  }, [notices])

  function handleAdd(e) {
    e.preventDefault()
    const cleanTitle = title.trim()
    const cleanBody = body.trim()
    if (!cleanTitle || !cleanBody) return setError('請輸入標題與內容')
    setNotices((prev) => [{ id: `n-${Date.now()}`, date: todayRoc(), title: cleanTitle, body: cleanBody }, ...prev])
    setTitle('')
    setBody('')
    setError('')
    setFormOpen(false)
  }

  return (
    <WindowPanel
      title="店內公告"
      right={<Button type="button" variant={formOpen ? 'primary' : 'secondary'} onClick={() => { setFormOpen((v) => !v); setError('') }} className="px-2.5">新增公告</Button>}
    >
      {formOpen ? (
        <form onSubmit={handleAdd} className="space-y-2.5 border-b border-stone-200 pb-3">
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="公告標題" className="min-h-11 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-3 text-base text-[#1f2b40]" />
          <textarea rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="公告內容" className="w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] p-3 text-base text-[#1f2b40]" />
          {error ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="secondary" onClick={() => setFormOpen(false)}>取消</Button>
            <Button type="submit">發布</Button>
          </div>
        </form>
      ) : null}

      {notices.length === 0 ? (
        <p className="text-sm text-stone-500">目前沒有公告</p>
      ) : (
        <ul className="divide-y divide-stone-100">
          {notices.map((item) => (
            <li key={item.id} className="space-y-1.5 py-2.5 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1f2b40]">{item.title}</p>
                  <span className="text-xs tabular-nums text-stone-500">{item.date}</span>
                </div>
                <Button type="button" variant="secondary" onClick={() => setDeleteTarget(item)} className="shrink-0 px-2.5 text-red-700">刪除</Button>
              </div>
              <p className="text-sm text-stone-700">{item.body}</p>
            </li>
          ))}
        </ul>
      )}

      <Button type="button" onClick={onContinue} className="w-full">開始記帳</Button>

      <Modal open={Boolean(deleteTarget)} title="確認刪除公告" onClose={() => setDeleteTarget(null)}>
        <div className="space-y-3 text-sm text-stone-700">
          <p>確定要刪除 <span className="font-semibold text-stone-900">{deleteTarget?.title}</span> 嗎？</p>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="secondary" onClick={() => setDeleteTarget(null)}>取消</Button>
            <Button type="button" onClick={() => { setNotices((prev) => prev.filter((n) => n.id !== deleteTarget.id)); setDeleteTarget(null) }} className="text-red-200">確認刪除</Button>
          </div>
        </div>
      </Modal>
    </WindowPanel>
  )
}
