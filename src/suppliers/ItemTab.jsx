import { useState } from 'react'
import { supabase } from '../storage/supabase'
import { Button, Modal, MoneyText, NumberInput, RoArrow } from '../ui'
import { getItemsForSupplier } from './catalog'

const UNIT_OPTIONS = ['公斤', '台斤', '箱', '籃', '包', '罐', '片', '條']
const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10

export function ItemTab({ open = false, perms = {}, suppliers, items, supplierId, onClose, onAddItem, onUpdateItem, onToggleItemPaused, onMoveItem, onDeleteItem }) {
  const [formOpen, setFormOpen] = useState(false)
  const [expandedId, setExpandedId] = useState('')
  const [editingId, setEditingId] = useState('')
  const [name, setName] = useState('')
  const [unit, setUnit] = useState('台斤')
  const [unitPrice, setUnitPrice] = useState('')
  const [isMarket, setIsMarket] = useState(false)
  const [pending, setPending] = useState(null)
  const [pauseTarget, setPauseTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [historyTarget, setHistoryTarget] = useState(null)
  const [priceLogs, setPriceLogs] = useState([])
  const [logsLoading, setLogsLoading] = useState(false)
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
    setUnitPrice(''); setIsMarket(false)
    setPending(null)
    setError('')
  }

  function startAdd() {
    setEditingId('')
    setName('')
    setUnit('台斤')
    setUnitPrice(''); setIsMarket(false)
    setPending(null)
    setError('')
    setFormOpen(true)
  }

  async function openPriceHistory(item) {
    setHistoryTarget(item)
    setPriceLogs([])
    if (!supabase) return
    setLogsLoading(true)
    const { data } = await supabase
      .from('item_price_logs')
      .select('*')
      .eq('item_id', item.id)
      .order('changed_at', { ascending: false })
    if (data) setPriceLogs(data)
    setLogsLoading(false)
  }

  function startEdit(item) {
    setEditingId(item.id)
    setName(item.name || '')
    setUnit(item.unit || '台斤')
    const mkt = !(Number(item.lastUnitPrice) > 0)
    setIsMarket(mkt)
    setUnitPrice(mkt ? '' : String(item.lastUnitPrice || ''))
    setPending(null)
    setError('')
    setFormOpen(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    const cleanName = name.trim()
    const cleanPrice = isMarket ? 0 : round1(unitPrice)
    if (!activeId) return setError('找不到廠商')
    if (!cleanName) return setError('請輸入品項名稱')
    if (!isMarket && cleanPrice <= 0) return setError('請輸入預設單價，或點選右側「市價」')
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
    <Modal
      open={open}
      title={`${activeSupplier?.name || '未指定廠商'}（${list.length}）`}
      headerRight={
        perms.supplierWrite ? (
          <button
            type="button"
            onClick={startAdd}
            aria-label="新增品項"
            title="新增品項"
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#5c7299] bg-gradient-to-b from-[#f8fbff] to-[#c4d5f0] text-[12px] font-black leading-none text-[#1f2b40] shadow-[inset_0_1px_0_#ffffff] active:from-[#c4d5f0] active:to-[#aebfdf]"
          >
            +
          </button>
        ) : null
      }
      onClose={() => { resetForm(); onClose?.() }}
    >
      <div className="max-h-[70vh] space-y-2.5 overflow-y-auto pr-0.5">
      {!formOpen && error ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <Modal open={formOpen} title={editingId ? '編輯品項' : '新增品項'} onClose={resetForm}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex gap-2">
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="品項名稱（例如 豬五花）" className="min-h-11 min-w-0 flex-1 rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-3 text-base text-[#1f2b40]" />
            <select value={unit} onChange={(e) => setUnit(e.target.value)} aria-label="單位" className="min-h-11 w-24 shrink-0 rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-2.5 text-base text-[#1f2b40]">
              {unitChoices.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <div className="min-w-0 flex-1">
              {isMarket ? (
                <div className="flex min-h-11 w-full items-center justify-end rounded-[2px] border border-[#8d9cb8] bg-stone-100 px-3 text-sm font-medium text-stone-500">
                  依當日市價
                </div>
              ) : (
                <NumberInput decimal value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} placeholder={`預設單價（NT$ / ${unit}）`} />
              )}
            </div>
            <button
              type="button"
              onClick={() => { setIsMarket((v) => !v); setError('') }}
              className={`min-h-11 shrink-0 rounded-[2px] border px-3 text-sm font-semibold transition-colors ${isMarket ? "border-[#2b3f66] bg-[#3f5a8c] text-white" : "border-[#8d9cb8] bg-gradient-to-b from-white to-[#e6ecf7] text-[#24324d]"}`}
            >
              市價
            </button>
          </div>
          {error ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          <Button type="submit" className="w-full">{editingId ? '儲存修改' : '新增品項'}</Button>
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
                  {Number(item.lastUnitPrice) > 0 ? <MoneyText amount={item.lastUnitPrice} className="shrink-0 text-xs font-medium text-stone-600" /> : <span className="shrink-0 rounded-[2px] bg-amber-50 px-1.5 py-0.5 text-xs font-semibold text-amber-800">市價</span>}
                </button>
                {expanded ? (
                  <div className="mt-1.5 space-y-1.5 pb-1">
                    {perms.supplierWrite ? (
                      <div className={`grid ${perms.supplierDel ? "grid-cols-[1.85rem_1fr_1fr_1fr_1fr]" : "grid-cols-[1.85rem_1fr_1fr_1fr]"} gap-1.5`}>
                        <div className="flex h-9 flex-col overflow-hidden rounded-[2px] border border-[#8d9cb8]">
                          <button type="button" disabled={idx === 0} onClick={() => onMoveItem?.(item.id, -1)} aria-label="上移" className="flex flex-1 items-center justify-center border-b border-[#8d9cb8] bg-gradient-to-b from-white to-[#e6ecf7] active:from-[#dde5f4] active:to-[#d3ddf0] disabled:opacity-45"><RoArrow className="h-2.5 w-2.5 -rotate-90" /></button>
                          <button type="button" disabled={idx === list.length - 1} onClick={() => onMoveItem?.(item.id, 1)} aria-label="下移" className="flex flex-1 items-center justify-center bg-gradient-to-b from-white to-[#e6ecf7] active:from-[#dde5f4] active:to-[#d3ddf0] disabled:opacity-45"><RoArrow className="h-2.5 w-2.5 rotate-90" /></button>
                        </div>
                        <Button type="button" variant="secondary" onClick={() => startEdit(item)} className="!min-h-0 h-9 px-0 text-xs">編輯</Button>
                        <Button type="button" variant="secondary" onClick={() => setPauseTarget(item)} className="!min-h-0 h-9 px-0 text-xs">{item.paused ? '恢復' : '暫停'}</Button>
                        <Button type="button" variant="secondary" onClick={() => openPriceHistory(item)} className="!min-h-0 h-9 px-0 text-xs">調價紀錄</Button>
                        {perms.supplierDel ? <Button type="button" variant="secondary" onClick={() => setDeleteTarget(item)} className="!min-h-0 h-9 px-0 text-xs text-red-700">刪除</Button> : null}
                      </div>
                    ) : (
                      <Button type="button" variant="secondary" onClick={() => openPriceHistory(item)} className="!min-h-0 h-9 w-full text-xs">調價紀錄</Button>
                    )}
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
            {Number(pending?.lastUnitPrice) > 0 ? <MoneyText amount={pending?.lastUnitPrice} className="text-base font-semibold text-stone-900" /> : <span className="text-base font-semibold text-amber-800">市價（進貨時填寫）</span>}
          </div>
          <Button type="button" onClick={handleConfirmPending} className="w-full">確認</Button>
        </div>
      </Modal>

      <Modal open={Boolean(pauseTarget)} title={pauseTarget?.paused ? '確認恢復品項' : '確認暫停品項'} onClose={() => setPauseTarget(null)}>
        <div className="space-y-3 text-sm text-stone-700">
          <p>{pauseTarget?.name}：{pauseTarget?.paused ? '恢復後可再次進貨。' : '暫停後進貨選單將無法選擇。'}</p>
          <Button type="button" onClick={() => { onToggleItemPaused?.(pauseTarget.id); setPauseTarget(null) }} className="w-full">確認</Button>
        </div>
      </Modal>

      <Modal open={Boolean(deleteTarget)} title="確認刪除品項" onClose={() => setDeleteTarget(null)}>
        <div className="space-y-3 text-sm text-stone-700">
          <p>確定要刪除 <span className="font-semibold text-stone-900">{deleteTarget?.name}（{deleteTarget?.unit}）</span> 嗎？</p>
          <Button type="button" onClick={handleConfirmDelete} className="w-full text-red-200">確認刪除</Button>
        </div>
      </Modal>
    </div>
    </Modal>
  )
}
