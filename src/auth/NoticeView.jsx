import { useEffect, useState } from 'react'
import { supabase } from '../storage/supabase'
import { Button, Modal, RoBanner, RoTabs, RoMiniBtn, RoQuestRow, RoScrollBox, RoSectionDot, RoSheet, RoWatermarkPanel, WindowPanel } from '../ui'

const todayIso = () => new Date().toLocaleDateString('en-CA')
const toRocDate = (iso) => (iso?.includes('-') ? `${Number(iso.split('-')[0]) - 1911}/${iso.slice(5).replace('-', '/')}` : iso || '')

export function NoticeView({ user, perms = {} }) {
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [tabFilter, setTabFilter] = useState('all')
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
    supabase.from('staff_profiles').select('id, name, avatar_url').then(({ data }) => {
      if (data) setStaffMap(Object.fromEntries(data.map((r) => [r.id, { name: r.name, avatar: r.avatar_url || '/ro-icons/Poring.webp' }])))
    })
  }, [user?.name])

  useEffect(() => {
    if (!supabase) return setLoading(false)
    let alive = true
    const loadNotices = () => {
      supabase.from('notices').select('*').order('notice_date', { ascending: false }).order('created_at', { ascending: false })
        .then(({ data }) => {
          if (!alive) return
          if (data) {
            setNotices(data)
            setActiveNotice((prev) => (prev?.id ? data.find((n) => n.id === prev.id) || prev : prev))
          }
          setLoading(false)
        })
    }
    loadNotices()
    const ch = supabase
      .channel('notices-live-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notices' }, loadNotices)
      .subscribe()
    const onVis = () => { if (document.visibilityState === 'visible') loadNotices() }
    document.addEventListener('visibilitychange', onVis)
    const iv = setInterval(() => { if (document.visibilityState === 'visible') loadNotices() }, 15000)
    return () => {
      alive = false
      clearInterval(iv)
      document.removeEventListener('visibilitychange', onVis)
      supabase.removeChannel(ch)
    }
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
    <WindowPanel title="店內公告" fixedHeight hideHeader>
      {(() => {
        const isSignedByMe = (item) => {
          const arr = Array.isArray(item.signatures) ? item.signatures : [];
          return arr.some((s) => (user?.id && s.userId === user.id) || (user?.name && s.name === user.name));
        };
        const unreadCount = notices.filter((n) => !isSignedByMe(n)).length;
        const visibleNotices = notices.filter((n) => {
          if (tabFilter === 'unread') return !isSignedByMe(n);
          if (tabFilter === 'read') return isSignedByMe(n);
          return true;
        });
        return (
          <div className="flex min-h-0 flex-1 flex-col justify-between gap-2">
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="-mx-4 -mt-4 shrink-0 rounded-t-[3px] border-b border-[#7083a6] bg-gradient-to-b from-[#eef3fc] to-[#d9e3f5] px-2 pt-1.5">
                <RoTabs
                  active={tabFilter}
                  onChange={setTabFilter}
                  tabs={[
                    { value: 'all', label: '全部' },
                    { value: 'unread', label: unreadCount > 0 ? `未讀（${unreadCount}）` : '未讀' },
                    { value: 'read', label: '已讀' },
                  ]}
                />
              </div>
              <RoScrollBox maxHeight="flex-1" className="pt-2"><div className="space-y-1.5">
                {loading ? (
                  <div className="flex h-40 items-center justify-center text-xs text-stone-400">載入任務公告中...</div>
                ) : visibleNotices.length === 0 ? (
                  <div className="flex h-40 items-center justify-center text-xs text-stone-400">這個分類下沒有公告</div>
                ) : (
                  visibleNotices.map((item) => {
                    const signed = isSignedByMe(item);
                    const count = Array.isArray(item.signatures) ? item.signatures.length : 0;
                    return (
                      <RoQuestRow
                        key={item.id}
                        badge="EP"
                        title={item.title}
                        sub={`${toRocDate(item.notice_date)}${item.author_name ? ` · 發布：${item.author_name}` : ''}`}
                        checked={signed}
                        active={activeNotice?.id === item.id}
                        rightMeta={<span className="text-[11px] tabular-nums text-stone-500">{count}人</span>}
                        onClick={() => openDetail(item)}
                      />
                    );
                  })
                )}
              </div></RoScrollBox>
            </div>
            <div className="flex items-center justify-between border-t border-[#c5d1e6] pt-2 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="rounded-[2px] border border-[#5c78a8] bg-gradient-to-b from-[#b7cef5] to-[#7fa4e0] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#1f2b40]">
                  {visibleNotices.length}則
                </span>
                <span className="text-stone-500">右側方框打勾代表已完成簽名</span>
              </div>
              {perms.noticeWrite ? <RoMiniBtn onClick={() => { setFormOpen(true); setError('') }}>發布公告</RoMiniBtn> : null}
            </div>
          </div>
        );
      })()}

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
            <RoWatermarkPanel bannerTitle={activeNotice?.title || '門市公告'}>
              <RoSectionDot
                title="公告內容"
                right={<span className="text-[11px] text-stone-500">{activeNotice?.author_name ? `${activeNotice.author_name} · ` : ''}{toRocDate(activeNotice?.notice_date)}</span>}
              />
              <div className="px-0.5 py-0.5">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#1f2b40]">{activeNotice?.body}</p>
              </div>
            </RoWatermarkPanel>
          )}

          {!editing ? (
            <div className="space-y-1.5">
              <RoSectionDot title={`已讀簽名（${sigs.length} 人）`} right={
                <RoMiniBtn disabled={hasSigned || signing} onClick={handleSign} className={hasSigned ? '' : 'border-[#4a6ba3] font-semibold'}>
                  {hasSigned ? '已簽名 ✓' : '已讀簽名'}
                </RoMiniBtn>
              } />
              <RoSheet className="p-2">
                {sigs.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {sigs.map((s, idx) => {
                      const info = s.userId ? staffMap[s.userId] : null;
                      const displayName = (typeof info === 'object' ? info?.name : info) || s.name;
                      const avatarSrc = (typeof info === 'object' && info?.avatar) || (s.userId === user?.id && user?.avatarUrl) || '/ro-icons/Poring.webp';
                      const isSprite = avatarSrc.startsWith('/ro-icons/');
                      return (
                        <span key={s.userId || `${s.name}-${idx}`} className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#b7cef5] bg-[#eef3fc] py-0.5 pr-2 pl-1 text-xs font-medium text-[#1f2b40]">
                          <img
                            src={avatarSrc}
                            alt=""
                            style={isSprite ? { imageRendering: 'pixelated' } : undefined}
                            className={`h-[18px] w-[18px] shrink-0 ${isSprite ? 'object-contain' : 'rounded-[1px] object-cover'}`}
                          />
                          <span>{displayName}（{toRocDate(s.date).slice(4)}）</span>
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-center text-xs text-stone-400">尚未有同仁簽名</p>
                )}
              </RoSheet>
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-2 border-t border-stone-100 pt-2.5">
            {editing ? (
              <>
                <RoMiniBtn onClick={() => setEditing(false)}>取消</RoMiniBtn>
                <RoMiniBtn type="submit" className="border-[#4a6ba3] font-semibold">儲存修改</RoMiniBtn>
              </>
            ) : (
              <>
                {perms.noticeDel ? <RoMiniBtn onClick={() => setDeleteTarget(activeNotice)} className="text-red-700">刪除</RoMiniBtn> : null}
                {perms.noticeWrite ? <RoMiniBtn onClick={() => setEditing(true)}>編輯</RoMiniBtn> : null}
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
