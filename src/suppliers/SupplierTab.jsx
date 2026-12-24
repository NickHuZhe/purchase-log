import { useState } from 'react'
const WEEK_DAYS = ['週一', '週二', '週三', '週四', '週五', '週六', '週日']
import { Button, Modal, RoAddButton, RoArrow, RoBanner, RoMiniBtn, RoScrollBox, RoSectionDot, RoSheet, WindowPanel } from '../ui'
import { getItemsForSupplier } from './catalog'

export function SupplierTab({
  perms = {},
  suppliers,
  items = [],
  onAddSupplier,
  onUpdateSupplier,
  onToggleSupplierPaused,
  onMoveSupplier,
  onDeleteSupplier,
  onOpenItems,
}) {
  const [formOpen, setFormOpen] = useState(false)
  const [expandedId, setExpandedId] = useState('')
  const [editingId, setEditingId] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [deliveryDays, setDeliveryDays] = useState([])
  const [pending, setPending] = useState(null)
  const [pauseTarget, setPauseTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [error, setError] = useState('')

  function resetForm() {
    setFormOpen(false)
    setEditingId('')
    setName('')
    setPhone('')
    setAddress('')
    setDeliveryDays([])
    setPending(null)
    setError('')
  }

  function startAdd() {
    setEditingId('')
    setName('')
    setPhone('')
    setAddress('')
    setDeliveryDays([])
    setError('')
    setFormOpen(true)
  }

  function startEdit(s) {
    setEditingId(s.id)
    setName(s.name || '')
    setPhone(s.phone || '')
    setAddress(s.address || '')
    setDeliveryDays(Array.isArray(s.deliveryDays) ? s.deliveryDays : [])
    setError('')
    setFormOpen(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    const clean = name.trim()
    if (!clean) return setError('請輸入廠商名稱')
    if (suppliers.some((s) => s.name === clean && s.id !== editingId)) return setError('這家廠商已經有了')
    setError('')
    setPending({ mode: editingId ? 'edit' : 'add', id: editingId, name: clean, phone: phone.trim(), address: address.trim(), deliveryDays })
  }

  function handleConfirmPending() {
    if (!pending) return
    const payload = { name: pending.name, phone: pending.phone, address: pending.address, deliveryDays: pending.deliveryDays }
    if (pending.mode === 'edit') onUpdateSupplier?.(pending.id, payload)
    else onAddSupplier(payload)
    resetForm()
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return
    const targetId = deleteTarget.id
    setDeleteTarget(null)
    const res = onDeleteSupplier?.(targetId)
    if (res && !res.ok) return setError(res.message || '無法刪除廠商')
    if (expandedId === targetId) setExpandedId('')
    if (editingId === targetId) resetForm()
    else setError('')
  }

  return (
    <WindowPanel
      title="現有廠商"
      right={perms.supplierWrite ? <RoAddButton label="新增廠商" active={formOpen && !editingId} onClick={startAdd} /> : null}
    >
      {!formOpen && error ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <Modal open={formOpen} title={editingId ? '編輯廠商' : '新增廠商'} onClose={resetForm}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="廠商名稱（例如 大發肉品）" className="min-h-11 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-3 text-base text-[#1f2b40]" />
          <input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="電話（例如 04-7221234）" className="min-h-11 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-3 text-base tabular-nums text-[#1f2b40]" />
          <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="地址（選填）" className="min-h-11 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-3 text-base text-[#1f2b40]" />
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-stone-600">固定配送日（可複選）</p>
            <div className="grid grid-cols-7 gap-1">
              {WEEK_DAYS.map((d) => {
                const active = deliveryDays.includes(d)
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDeliveryDays((prev) => active ? prev.filter((x) => x !== d) : WEEK_DAYS.filter((w) => w === d || prev.includes(w)))}
                    className={`min-h-9 rounded-[2px] border text-xs font-medium ${active ? "border-[#2b3f66] bg-[#3f5a8c] text-white" : "border-[#8d9cb8] bg-[#f8faff] text-[#24324d]"}`}
                  >
                    {d.slice(1)}
                  </button>
                )
              })}
            </div>
          </div>
          {error ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          <Button type="submit" className="w-full">{editingId ? '儲存修改' : '新增廠商'}</Button>
        </form>
      </Modal>

      <RoSheet className="overflow-hidden">
        <RoScrollBox maxHeight="max-h-[58vh]"><ul className="divide-y divide-stone-100">
        {suppliers.map((s, idx) => {
          const count = getItemsForSupplier(items, s.id).length
          const expanded = expandedId === s.id
          return (
            <li key={s.id} className="space-y-1 py-0.5 first:pt-0">
              <div className="flex min-h-11 items-center justify-between gap-2">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpandedId(expanded ? "" : s.id)}
                  className={`flex min-h-7 min-w-0 flex-1 items-center gap-1.5 rounded-[2px] px-1 text-left text-sm active:bg-[#eef3fc] ${s.paused ? "opacity-50" : ""}`}
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#1f2b40]">
                      {s.name}{s.paused ? <span className="ml-1 rounded-[2px] bg-stone-200 px-1 py-0.5 text-[10px] font-medium text-stone-600">已暫停</span> : null}
                    </p>
                    {Array.isArray(s.deliveryDays) && s.deliveryDays.length > 0 ? (
                      <p className="truncate text-[11px] text-stone-400">配送：{s.deliveryDays.map((d) => d.replace('星期', '週')).join('、')}</p>
                    ) : null}
                  </div>
                </button>
                <RoMiniBtn onClick={() => onOpenItems?.(s.id)} className="w-[5.25rem] shrink-0 px-0 text-center tabular-nums">
                  品項（{count}）
                </RoMiniBtn>
              </div>
              {expanded ? (
                <div className="mt-1.5 space-y-2 pb-1">
                  {s.phone || s.address ? (
                    <div className="flex items-center gap-x-3 text-xs text-stone-500">
                      {s.phone ? <span className="shrink-0 tabular-nums">電話：{s.phone}</span> : null}
                      {s.address ? <span className="min-w-0 truncate">地址：{s.address}</span> : null}
                    </div>
                  ) : null}
                  {perms.supplierWrite ? (<div className={`grid ${perms.supplierDel ? "grid-cols-[3rem_1fr_1fr_1fr]" : "grid-cols-[3rem_1fr_1fr]"} gap-1.5`}>
                    <div className="flex h-7 overflow-hidden rounded-[3px] border border-[#7c8ea8] shadow-[inset_0_1px_0_#ffffff]">
                      <button type="button" disabled={idx === 0} onClick={() => onMoveSupplier?.(s.id, -1)} aria-label="上移" className="flex flex-1 items-center justify-center border-r border-[#7c8ea8] bg-gradient-to-b from-white via-[#f2f5fb] to-[#dce4f2] active:from-[#dce4f2] active:to-[#cfd9eb] disabled:opacity-45">
                        <svg width="9" height="7" viewBox="0 0 10 8"><polygon points="5,1 9,7 1,7" fill="#8fb3eb" stroke="#364a6e" strokeWidth="1.1" strokeLinejoin="round" /></svg>
                      </button>
                      <button type="button" disabled={idx === suppliers.length - 1} onClick={() => onMoveSupplier?.(s.id, 1)} aria-label="下移" className="flex flex-1 items-center justify-center bg-gradient-to-b from-white via-[#f2f5fb] to-[#dce4f2] active:from-[#dce4f2] active:to-[#cfd9eb] disabled:opacity-45">
                        <svg width="9" height="7" viewBox="0 0 10 8"><polygon points="1,1 9,1 5,7" fill="#8fb3eb" stroke="#364a6e" strokeWidth="1.1" strokeLinejoin="round" /></svg>
                      </button>
                    </div>
                    <RoMiniBtn onClick={() => startEdit(s)} className="px-0">編輯</RoMiniBtn>
                    <RoMiniBtn onClick={() => setPauseTarget(s)} className="px-0">{s.paused ? '恢復' : '暫停'}</RoMiniBtn>
                    {perms.supplierDel ? <RoMiniBtn onClick={() => setDeleteTarget(s)} className="px-0 text-red-700">刪除</RoMiniBtn> : null}
                  </div>) : null}
                </div>
              ) : null}
            </li>
          )
        })}
        </ul></RoScrollBox>
      </RoSheet>

      <div className="flex items-center justify-between border-t border-[#c5d1e6] pt-2 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="rounded-[2px] border border-[#5c78a8] bg-gradient-to-b from-[#b7cef5] to-[#7fa4e0] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#1f2b40]">
            {suppliers.length}家
          </span>
          <span className="text-stone-500">點擊廠商可檢視電話、配送日與管理</span>
        </div>
      </div>

      <Modal open={Boolean(pending)} title={pending?.mode === 'edit' ? '確認修改廠商' : '確認新增廠商'} onClose={() => setPending(null)}>
        <div className="space-y-2.5 text-xs text-[#1f2b40]">
          <RoBanner>請再次核對以下廠商建檔資訊。</RoBanner>
          <RoSectionDot title="廠商明細" />
          <div className="space-y-1.5 rounded-[2px] border border-[#c5d1e6] bg-[#f8faff] px-2.5 py-2">
            <p>名稱：<span className="font-semibold text-[#1f2b40]">{pending?.name}</span></p>
            <p className="tabular-nums">電話：<span className="text-stone-700">{pending?.phone || '未填'}</span></p>
            <p>地址：<span className="text-stone-700">{pending?.address || '未填'}</span></p>
            <p>配送日：<span className="text-stone-700">{pending?.deliveryDays?.length ? pending.deliveryDays.join('、') : '未指定'}</span></p>
          </div>
          <div className="flex items-center justify-end gap-1.5 border-t border-[#c5d1e6] pt-2">
            <RoMiniBtn onClick={() => setPending(null)}>取消</RoMiniBtn>
            <RoMiniBtn onClick={handleConfirmPending} className="border-[#4a6ba3] font-semibold">確認</RoMiniBtn>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(pauseTarget)} title={pauseTarget?.paused ? '確認恢復廠商' : '確認暫停廠商'} onClose={() => setPauseTarget(null)}>
        <div className="space-y-2.5 text-xs text-[#1f2b40]">
          <RoBanner>{pauseTarget?.paused ? '恢復後將重新開放進貨選取。' : '暫停後進貨選單將隱藏此廠商。'}</RoBanner>
          <p className="px-1 py-1 text-stone-700">目標廠商：<span className="font-semibold text-[#1f2b40]">{pauseTarget?.name}</span></p>
          <div className="flex items-center justify-end gap-1.5 border-t border-[#c5d1e6] pt-2">
            <RoMiniBtn onClick={() => setPauseTarget(null)}>取消</RoMiniBtn>
            <RoMiniBtn onClick={() => { onToggleSupplierPaused?.(pauseTarget.id); setPauseTarget(null) }} className="border-[#4a6ba3] font-semibold">確認</RoMiniBtn>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(deleteTarget)} title="確認刪除廠商" onClose={() => setDeleteTarget(null)}>
        <div className="space-y-2.5 text-xs text-[#1f2b40]">
          <RoBanner>刪除後將無法復原此廠商資料。</RoBanner>
          <p className="px-1 py-1 text-stone-700">確定要刪除 <span className="font-semibold text-red-700">{deleteTarget?.name}</span> 嗎？</p>
          <div className="flex items-center justify-end gap-1.5 border-t border-[#c5d1e6] pt-2">
            <RoMiniBtn onClick={() => setDeleteTarget(null)}>取消</RoMiniBtn>
            <RoMiniBtn onClick={handleConfirmDelete} className="border-red-300 font-semibold text-red-700">確認刪除</RoMiniBtn>
          </div>
        </div>
      </Modal>
    </WindowPanel>
  )
}
