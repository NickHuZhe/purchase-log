import { useEffect, useState } from 'react'
import { supabase } from '../storage/supabase'
import { Button, Modal, RoAddButton, WindowPanel } from '../ui'

const todayIso = () => new Date().toLocaleDateString('en-CA')
const toRocDate = (iso) => (iso?.includes('-') ? `${Number(iso.split('-')[0]) - 1911}/${iso.slice(5).replace('-', '/')}` : iso || '')

export function NoticeView({ user }) {
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [activeNotice, setActiveNotice] = useState(null)
  const [editing, setEditing] = useState(false)
  const [signing, setSigning] = useState(false)
  const [staffMap, setStaffMap] = useState({})
  const [editTitle, setEditTitle] = useState('')
  const [editBody, setEditBody] = useState('')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    if (!supabase) return
    supabase.from('staff_profiles').select('id, name').then(({ data }) => {
      if (data) setStaffMap(Object.fromEntries(data.map((r) => [r.id, r.name])))
    })
  }, [user?.name])

  useEffect(() => {
    if (!supabase) return setLoading(false)
    supabase.from('notices').select('*').order('notice_date', { ascending: false }).order('created_at', { ascending: false })
      .then(({ data }) => { if (data) setNotices(data); setLoading(false) })
  }, [])

  function openDetail(item) {
    setActiveNotice(item); setEditing(false); setEditTitle(item.title); setEditBody(item.body)
  }

  async function handleAdd(e) {
    e.preventDefault()
    if (!title.trim() || !body.trim()) return setError('請輸入標題與內容')
    const newItem = { id: `n-${Date.now()}`, notice_date: todayIso(), title: title.trim(), body: body.trim(), author_name: user?.name || '同仁', signatures: [] }
    setNotices((prev) => [newItem, ...prev]); setTitle(''); setBody(''); setError(''); setFormOpen(false)
    const { error: err } = await supabase.from('notices').insert(newItem)
    if (err) alert('公告儲存失敗：' + err.message)
  }

  async function handleSaveEdit(e) {
    e.preventDefault()
    if (!activeNotice || !editTitle.trim() || !editBody.trim()) return
    const updated = { ...activeNotice, title: editTitle.trim(), body: editBody.trim() }
    setNotices((prev) => prev.map((n) => (n.id === updated.id ? updated : n)))
    setActiveNotice(updated); setEditing(false)
    const { error: err } = await supabase.from('notices').update({ title: updated.title, body: updated.body }).eq('id', updated.id)
    if (err) alert('更新失敗：' + err.message)
  }

  async function handleSign() {
    if (signing || !activeNotice || !user?.id) return
    const list = Array.isArray(activeNotice.signatures) ? activeNotice.signatures : []
    if (list.some((s) => (s.userId ? s.userId === user.id : s.name === user.name))) return
    setSigning(true)
    const nextSigs = [...list, { userId: user.id, name: user.name || "同仁", date: todayIso() }]
    const updated = { ...activeNotice, signatures: nextSigs }
    setNotices((prev) => prev.map((n) => (n.id === updated.id ? updated : n)))
    setActiveNotice(updated)
    const { error: err } = await supabase.from('notices').update({ signatures: nextSigs }).eq('id', updated.id)
    setSigning(false)
    if (err) alert('簽名失敗：' + err.message)
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    const id = deleteTarget.id
    setNotices((prev) => prev.filter((n) => n.id !== id))
    if (activeNotice?.id === id) setActiveNotice(null)
    setDeleteTarget(null)
    await supabase.from('notices').delete().eq('id', id)
  }

  const sigs = Array.isArray(activeNotice?.signatures) ? activeNotice.signatures : []
  const hasSigned = Boolean(user?.id && sigs.some((s) => (s.userId ? s.userId === user.id : s.name === user.name)))

  return (
    <WindowPanel
      title="店內公告"
      right={
        (user?.role === 'owner' || (user?.email === '7777777@store.local' || user?.email === '7777777@store.app')) ? (
          <RoAddButton label="新增公告" active={formOpen} onClick={() => { setFormOpen((v) => !v); setError('') }} />
        ) : null
      }
    >
      {loading ? (
        <p className="text-sm text-stone-500">載入公告中...</p>
      ) : notices.length === 0 ? (
        <p className="text-sm text-stone-500">目前沒有公告</p>
      ) : (
        <ul className="divide-y divide-stone-100">
          {notices.map((item) => {
            const count = Array.isArray(item.signatures) ? item.signatures.length : 0
            return (
              <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                <button type="button" onClick={() => openDetail(item)} className="flex w-full items-center justify-between gap-3 text-left">
                  <span className="truncate text-sm font-semibold text-[#1f2b40]">{item.title}</span>
                  <div className="flex shrink-0 items-center gap-2">
                    {count > 0 ? <span className="rounded-[2px] bg-stone-100 px-1.5 py-0.5 text-xs text-stone-600">{count}人已讀</span> : null}
                    <span className="text-xs tabular-nums text-stone-500">{toRocDate(item.notice_date)}</span>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <Modal
        open={Boolean(activeNotice)}
        hideClose={editing}
        title={activeNotice?.title || '公告內容'}
        onClose={() => { if (!editing) setActiveNotice(null) }}
      >
        <form onSubmit={handleSaveEdit} className="space-y-3">
          {editing ? (
            <div className="space-y-2 rounded-[2px] bg-stone-50 p-3">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="公告標題"
                className="min-h-10 w-full rounded-[2px] border border-[#6f82a3] bg-white px-2.5 text-sm font-semibold text-[#1f2b40]"
              />
              <textarea
                rows={8}
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                placeholder="公告內容"
                className="w-full rounded-[2px] border border-[#6f82a3] bg-white p-2.5 text-sm text-stone-800"
              />
            </div>
          ) : (
            <div className="max-h-[45vh] overflow-y-auto rounded-[2px] bg-stone-50 p-3">
              <p className="whitespace-pre-wrap text-sm text-stone-700">{activeNotice?.body}</p>
              {activeNotice?.author_name ? <p className="mt-3 text-right text-xs text-stone-500">發布人：{activeNotice.author_name}</p> : null}
            </div>
          )}

          {!editing ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-stone-600">已讀簽名（{sigs.length} 人）</span>
                <Button type="button" variant={hasSigned ? 'secondary' : 'primary'} disabled={hasSigned || signing} onClick={handleSign} className="px-2.5 py-1 text-xs">
                  {hasSigned ? '已簽名' : '已讀簽名'}
                </Button>
              </div>
              {sigs.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 rounded-[2px] border border-stone-100 p-2">
                  {sigs.map((s, idx) => (
                    <span key={s.userId || `${s.name}-${idx}`} className="rounded-[2px] bg-stone-100 px-2 py-0.5 text-xs text-stone-700">{(s.userId && staffMap[s.userId]) || s.name} ({toRocDate(s.date).slice(4)})</span>
                  ))}
                </div>
              ) : <p className="text-xs text-stone-400">尚未有同仁簽名</p>}
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-2 border-t border-stone-100 pt-2.5">
            {editing ? (
              <>
                <Button type="button" variant="secondary" onClick={() => setEditing(false)} className="px-3">取消</Button>
                <Button type="submit" className="px-3">儲存修改</Button>
              </>
            ) : (
              <>
                {(user?.role === 'owner' || (user?.email === '7777777@store.local' || user?.email === '7777777@store.app')) ? <Button type="button" variant="secondary" onClick={() => setDeleteTarget(activeNotice)} className="px-2.5 text-red-700">刪除</Button> : null}
                {(user?.role === 'owner' || (user?.email === '7777777@store.local' || user?.email === '7777777@store.app')) ? <Button type="button" variant="secondary" confirmTitle="確認編輯公告" confirmText="確定要編輯這則公告嗎？" onClick={() => setEditing(true)} className="px-2.5">編輯</Button> : null}
              </>
            )}
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(deleteTarget)} title="確認刪除公告" onClose={() => setDeleteTarget(null)}>
        <div className="space-y-3 text-sm text-stone-700">
          <p>確定要刪除 <span className="font-semibold text-stone-900">{deleteTarget?.title}</span> 嗎？</p>
          <Button type="button" onClick={handleConfirmDelete} className="w-full text-red-200">確認刪除</Button>
        </div>
      </Modal>
          <Modal open={formOpen} title="新增公告" onClose={() => { setFormOpen(false); setError("") }}>
        <form onSubmit={handleAdd} className="space-y-2.5">
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="公告標題" className="min-h-11 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-3 text-base text-[#1f2b40]" />
          <textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="公告內容" className="w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] p-3 text-base text-[#1f2b40]" />
          {error ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          <Button type="submit" className="w-full">發布</Button>
        </form>
      </Modal>
    </WindowPanel>
  )
}
