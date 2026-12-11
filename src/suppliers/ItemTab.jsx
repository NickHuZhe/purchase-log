import { useState } from 'react'
import { Button, Modal, MoneyText, NumberInput, WindowPanel } from '../ui'
import { getItemsForSupplier } from './catalog'

const UNIT_OPTIONS = ['公斤', '台斤', '箱', '包', '罐', '片', '條']
const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10

export function ItemTab({ suppliers, items, supplierId, onBack, onAddItem, onUpdateItem, onToggleItemPaused, onMoveItem, onDeleteItem }) {
  const [formOpen, setFormOpen] = useState(false)
  const [expandedId, setExpandedId] = useState('')
  const [editingId, setEditingId] = useState('')
  const [name, setName] = useState('')
  const [unit, setUnit] = useState('台斤')
  const [unitPrice, setUnitPrice] = useState('')
  const [pending, setPending] = useState(null)
  const [pauseTarget, setPauseTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [error, setError] = useState('')

  const activeSupplier = suppliers.find((s) => s.id === supplierId) || null
  const activeId = activeSupplier?.id || ''
  const list = getItemsForSupplier(items, activeId)
  const unitChoices = UNIT_OPTIONS.includes(unit) ? UNIT_OPTIONS : [unit, ...UNIT_OPTIONS]

  function resetForm() {
    setFormOpen(false)
    setEditingId('')
    setName('')
    setUnit('台斤')
    setUnitPrice('')
    setPending(null)
    setError('')
  }

  function startAdd() {
    setEditingId('')
    setName('')
    setUnit('台斤')
    setUnitPrice('')
    setPending(null)
    setError('')
    setFormOpen(true)
  }

  function startEdit(item) {
    setEditingId(item.id)
    setName(item.name || '')
    setUnit(item.unit || '台斤')
    setUnitPrice(String(item.lastUnitPrice || ''))
    setPending(null)
    setError('')
    setFormOpen(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    const cleanName = name.trim()
    const cleanPrice = round1(unitPrice)
    if (!activeId) return setError('找不到廠商')
    if (!cleanName) return setError('請輸入品項名稱')
    if (cleanPrice <= 0) return setError('預設單價要大於 0')
    if (list.some((i) => i.name === cleanName && i.id !== editingId)) return setError('這家廠商已經有這個品項')
    setError('')
    setPending({ mode: editingId ? 'edit' : 'add', id: editingId, supplierId: activeId, supplierName: activeSupplier?.name || '', name: cleanName, unit, lastUnitPrice: cleanPrice })
  }

  function handleConfirmPending() {
    if (!pending) return
    if (pending.mode === 'edit') {
      onUpdateItem?.(pending.id, { name: pending.name, unit: pending.unit, lastUnitPrice: pending.lastUnitPrice })
    } else {
      onAddItem({ supplierId: pending.supplierId, name: pending.name, unit: pending.unit, lastUnitPrice: pending.lastUnitPrice })
    }
    resetForm()
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return
    const targetId = deleteTarget.id
    setDeleteTarget(null)
    const res = onDeleteItem?.(targetId)
    if (res && !res.ok) return setError(res.message || '無法刪除品項')
    if (expandedId === targetId) setExpandedId('')
    if (editingId === targetId) resetForm()
    else setError('')
  }

  return (
    <WindowPanel
      title={
        <div className="flex min-w-0 items-center gap-2">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="回廠商列表"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-[#8d9cb8] bg-white text-sm font-bold text-[#24324d] active:bg-[#eef3fc]"
            >
              ←
            </button>
          ) : null}
          <span className="truncate">{`${activeSupplier?.name || '未指定廠商'}（${list.length}）`}</span>
        </div>
      }
      right={
        <Button type="button" variant={formOpen && !editingId ? 'primary' : 'secondary'} onClick={startAdd} className="px-2.5">
          新增品項
        </Button>
      }
    >
      {!formOpen && error ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <Modal open={formOpen} hideClose title={editingId ? '編輯品項' : '新增品項'} onClose={() => {}}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex gap-2">
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="品項名稱（例如 豬五花）" className="min-h-11 min-w-0 flex-1 rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-3 text-base text-[#1f2b40]" />
            <select value={unit} onChange={(e) => setUnit(e.target.value)} aria-label="單位" className="min-h-11 w-24 shrink-0 rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-2.5 text-base text-[#1f2b40]">
              {unitChoices.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          <NumberInput decimal value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} placeholder={`預設單價（NT$ / ${unit}）`} />
          {error ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          <div className="flex gap-2">
            <Button type="submit" className="flex-1">{editingId ? '儲存修改' : '新增品項'}</Button>
            <Button type="button" variant="secondary" onClick={resetForm}>取消</Button>
          </div>
        </form>
      </Modal>

      {list.length === 0 ? (
        <p className="text-sm text-stone-500">這家廠商還沒有品項</p>
      ) : (
        <ul className="divide-y divide-stone-100">
          {list.map((item, idx) => {
            const expanded = expandedId === item.id
            return (
              <li key={item.id} className="py-1.5 first:pt-0">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpandedId(expanded ? '' : item.id)}
                  className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-[2px] px-1 text-left text-sm active:bg-[#eef3fc] ${item.paused ? 'opacity-50' : ''}`}
                >
                  <span className="truncate text-stone-900">
                    {item.name}（{item.unit}）{item.paused ? '（已暫停）' : ''}
                  </span>
                  <MoneyText amount={item.lastUnitPrice} className="shrink-0 text-xs font-medium text-stone-600" />
                </button>
                {expanded ? (
                  <div className="mt-1.5 grid grid-cols-5 gap-1.5 pb-1">
                    <Button type="button" variant="secondary" disabled={idx === 0} onClick={() => onMoveItem?.(item.id, -1)} aria-label="上移" className="px-0">↑</Button>
                    <Button type="button" variant="secondary" disabled={idx === list.length - 1} onClick={() => onMoveItem?.(item.id, 1)} aria-label="下移" className="px-0">↓</Button>
                    <Button type="button" variant="secondary" onClick={() => startEdit(item)} className="px-0">編輯</Button>
                    <Button type="button" variant="secondary" onClick={() => setPauseTarget(item)} className="px-0">{item.paused ? '恢復' : '暫停'}</Button>
                    <Button type="button" variant="secondary" onClick={() => setDeleteTarget(item)} className="px-0 text-red-700">刪除</Button>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}

      <Modal open={Boolean(pending)} title={pending?.mode === 'edit' ? '確認修改品項' : '確認新增品項'} onClose={() => setPending(null)}>
        <div className="space-y-2 text-sm text-stone-700">
          <p>廠商：<span className="font-semibold text-stone-900">{pending?.supplierName || '未指定'}</span></p>
          <p>品項：<span className="font-semibold text-stone-900">{pending?.name}</span></p>
          <p>單位：<span className="text-stone-900">{pending?.unit}</span></p>
          <div className="flex items-baseline justify-between border-t border-stone-100 pt-2">
            <span>預設單價</span>
            <MoneyText amount={pending?.lastUnitPrice} className="text-base font-semibold text-stone-900" />
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setPending(null)}>回去改</Button>
            <Button type="button" onClick={handleConfirmPending}>確認</Button>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(pauseTarget)} title={pauseTarget?.paused ? '確認恢復品項' : '確認暫停品項'} onClose={() => setPauseTarget(null)}>
        <div className="space-y-3 text-sm text-stone-700">
          <p>{pauseTarget?.name}：{pauseTarget?.paused ? '恢復後可再次進貨。' : '暫停後進貨選單將無法選擇。'}</p>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="secondary" onClick={() => setPauseTarget(null)}>取消</Button>
            <Button type="button" onClick={() => { onToggleItemPaused?.(pauseTarget.id); setPauseTarget(null) }}>確認</Button>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(deleteTarget)} title="確認刪除品項" onClose={() => setDeleteTarget(null)}>
        <div className="space-y-3 text-sm text-stone-700">
          <p>確定要刪除 <span className="font-semibold text-stone-900">{deleteTarget?.name}（{deleteTarget?.unit}）</span> 嗎？</p>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="secondary" onClick={() => setDeleteTarget(null)}>取消</Button>
            <Button type="button" onClick={handleConfirmDelete} className="text-red-200">確認刪除</Button>
          </div>
        </div>
      </Modal>
    </WindowPanel>
  )
}
