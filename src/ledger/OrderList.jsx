import { cloneElement, isValidElement, useState } from 'react'
import { Button, DateRangePicker, Modal, MoneyText, NumberInput, RoAddButton, WindowPanel } from '../ui'
import { getInvalidTael } from './calc'

const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10
function isOverDays(dateStr, maxDays) {
  if (!dateStr || maxDays >= 9999) return false
  if (maxDays <= 0) return true
  const t = new Date(`${dateStr}T00:00:00`).getTime()
  if (Number.isNaN(t)) return false
  return (Date.now() - t) > maxDays * 24 * 60 * 60 * 1000
}
const DAY_MS = 86400000

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getLocalToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function toRoc(iso) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  return `${Number(y) - 1911}/${m}/${d}`
}

function spanDays(from, to) {
  if (!from || !to) return 0
  return Math.floor((new Date(`${to}T00:00:00`) - new Date(`${from}T00:00:00`)) / DAY_MS) + 1
}

function unitBadge(unit) {
  if (unit === '公斤' || unit === 'kg') return 'bg-sky-50 text-sky-700'
  if (unit === '台斤' || unit === '斤') return 'bg-lime-50 text-lime-800'
  return 'bg-stone-100 text-stone-700'
}

function groupRows(rows) {
  const map = new Map()
  for (const row of rows) {
    const key = `${row.date}__${row.supplierName}`
    const g = map.get(key) || { key, date: row.date, supplierName: row.supplierName, subtotal: 0, items: [] }
    g.subtotal = round1(g.subtotal + row.subtotal)
    g.items.push(row)
    map.set(key, g)
  }
  return Array.from(map.values())
}

export function OrderList({ user, perms = {}, rows, onUpdateEntry, onDeleteEntry, entryForm }) {
  const [entryOpen, setEntryOpen] = useState(false)
  const today = getLocalToday()
  const [dateFrom, setDateFrom] = useState(today)
  const [dateTo, setDateTo] = useState(today)
  const [rangeError, setRangeError] = useState('')
  const [supplierFilter, setSupplierFilter] = useState('')
  const [openKey, setOpenKey] = useState('')
  const [expandedRowId, setExpandedRowId] = useState('')
  const [editTarget, setEditTarget] = useState(null)
  const [editQty, setEditQty] = useState('')
  const [editPrice, setEditPrice] = useState('')
  const [editError, setEditError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  function applyRange(nextFrom, nextTo, moved) {
    if (!nextFrom || !nextTo) return
    const minAllowed = daysAgo(6)
    if (!perms.viewOver7Days && nextFrom < minAllowed) {
      return setRangeError("目前職位僅限查閱 7 日內紀錄，超過 7 日需更高權限")
    }
    if (nextFrom > nextTo) {
      if (moved === "from") nextTo = nextFrom
      else nextFrom = nextTo
    }
    if (spanDays(nextFrom, nextTo) > 31) return setRangeError("日期區間最多 31 天")
    setRangeError("")
    setDateFrom(nextFrom)
    setDateTo(nextTo)
  }

  const supplierNames = Array.from(new Set(rows.map((r) => r.supplierName)))
  const filtered = rows.filter((r) => r.date >= dateFrom && r.date <= dateTo && (!supplierFilter || r.supplierName === supplierFilter))
  const total = round1(filtered.reduce((sum, r) => sum + r.subtotal, 0))
  const groups = groupRows(filtered)
  const activeGroup = groups.find((g) => g.key === openKey) || null

  function openEdit(row) {
    setEditTarget(row)
    setEditQty(String(row.qty))
    setEditPrice(String(row.unitPrice))
    setEditError('')
  }

  function saveEdit() {
    const qty = Number(editQty)
    const unitPrice = round1(editPrice)
    if (!(qty > 0) || unitPrice <= 0) return setEditError('數量與單價都要大於 0')
    if (getInvalidTael(editQty, editTarget?.unit)) return setEditError('台斤兩數僅限 00～15 兩（例如 3 斤 8 兩請輸入 3.08）')
    onUpdateEntry?.(editTarget.id, { qty, unitPrice })
    setEditTarget(null)
    setEditError('')
  }

  function confirmDelete() {
    const id = deleteTarget.id
    onDeleteEntry?.(id)
    if (expandedRowId === id) setExpandedRowId('')
    setDeleteTarget(null)
  }

  return (
    <WindowPanel title="進貨紀錄" right={<RoAddButton label="新增進貨" onClick={() => setEntryOpen(true)} />}>
      <div className="grid grid-cols-[1fr_7.5rem] sm:grid-cols-[1fr_9.5rem] gap-1.5 items-center">
        <div className="min-w-0">
          <DateRangePicker from={dateFrom} to={dateTo} today={today} onChange={applyRange} />
        </div>
        <select value={supplierFilter} onChange={(e) => setSupplierFilter(e.target.value)} aria-label="篩選廠商" className="h-11 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-2 text-xs sm:text-sm font-medium text-[#1f2b40]">
          <option value="">全部廠商</option>
          {supplierNames.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>

      {groups.length === 0 ? (
        <p className="text-sm text-stone-500">這個條件下沒有紀錄</p>
      ) : (
        <div className="space-y-1.5">
          {groups.map((g) => {
            const isOpen = openKey === g.key
            return (
              <div key={g.key} className="overflow-hidden rounded-[2px] border border-[#8d9cb8] bg-white">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => { setOpenKey(isOpen ? '' : g.key); setExpandedRowId('') }}
                  className={`flex min-h-11 w-full items-center justify-between gap-2 px-3 py-1.5 text-left transition-colors ${isOpen ? 'bg-[#eef3fc]' : 'active:bg-[#eef3fc]'}`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-stone-900">{g.supplierName}</p>
                    <p className="text-xs text-stone-500">{g.date} · {g.items.length} 樣</p>
                  </div>
                  <MoneyText amount={g.subtotal} className="shrink-0 text-sm font-semibold text-stone-900" />
                </button>
                {isOpen ? (
                  <div className="border-t border-[#8d9cb8] bg-[#f8faff]/60 px-2.5 py-2">
                    <ul className="divide-y divide-stone-200/80">
                      {g.items.map((row) => {
                        const rowOpen = expandedRowId === row.id
                        return (
                          <li key={row.id} className="py-1 first:pt-0">
                            <button
                              type="button"
                              aria-expanded={rowOpen}
                              onClick={() => setExpandedRowId(rowOpen ? '' : row.id)}
                              className="flex min-h-8 w-full items-center justify-between gap-2 rounded-[2px] px-1 py-0.5 text-left active:bg-[#eef3fc]"
                            >
                              <div className="flex min-w-0 items-center gap-1.5">
                                <span className={`shrink-0 rounded px-1.5 py-0.5 text-xs font-medium tabular-nums ${unitBadge(row.unit)}`}>{row.qty} {row.unit}</span>
                                <span className="truncate text-sm font-medium text-stone-900">{row.itemName}</span>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <MoneyText amount={row.subtotal} className="text-sm font-medium text-stone-900" />
                                {row.recorderName ? <span className="text-xs text-stone-500">{row.recorderName}{row.createdAt ? ` · ${row.createdAt}建` : ''}</span> : null}
                              </div>
                            </button>
                            {rowOpen ? (
                              (() => {
                                const limit = Number(perms.orderEditDays ?? 7)
                                const isSelf = Boolean(user?.name && row.recorderName === user.name)
                                const selfCanEdit = isSelf && !isOverDays(row.date, 3)
                                const locked = isOverDays(row.date, limit) && !selfCanEdit
                                const canEdit = !locked
                                const canDel = Boolean(perms.orderDel)
                                if (!canEdit && !canDel) {
                                  return <p className="mt-1.5 rounded-[2px] bg-stone-100 px-2.5 py-1.5 text-center text-xs text-stone-500">{limit <= 0 ? "目前職位無編輯進貨紀錄權限" : `超過 ${limit} 日的進貨紀錄已鎖定，需更高權限才能編輯`}</p>
                                }
                                return (
                                  <div className={`mt-1.5 grid ${canEdit && canDel ? "grid-cols-2" : "grid-cols-1"} gap-1.5 pb-1`}>
                                    {canEdit ? <Button type="button" variant="secondary" onClick={() => openEdit(row)} className="!min-h-0 h-8 px-0 text-xs">編輯</Button> : null}
                                    {canDel ? <Button type="button" variant="secondary" onClick={() => setDeleteTarget(row)} className="!min-h-0 h-8 px-0 text-xs text-red-700">刪除</Button> : null}
                                  </div>
                                )
                              })()
                            ) : null}
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      )}

      <Modal open={Boolean(editTarget)} title="編輯進貨明細" onClose={() => setEditTarget(null)}>
        <div className="space-y-3 text-sm text-stone-700">
          <p>{editTarget?.supplierName} · <span className="font-semibold text-stone-900">{editTarget?.itemName}</span></p>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="block text-xs font-medium text-stone-500">數量（{editTarget?.unit || ""}）</span>
              <NumberInput decimal value={editQty} onChange={(e) => setEditQty(e.target.value)} placeholder="0" className="text-right" />
            </label>
            <label className="space-y-1">
              <span className="block text-xs font-medium text-stone-500">單價（NT$ / {editTarget?.unit || ""}）</span>
              <NumberInput decimal value={editPrice} onChange={(e) => setEditPrice(e.target.value)} placeholder="0" className="text-right" />
            </label>
          </div>
          {editError ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-sm text-red-700">{editError}</p> : null}
          <Button type="button" onClick={saveEdit} className="w-full">儲存修改</Button>
        </div>
      </Modal>

      <Modal open={Boolean(deleteTarget)} title="確認刪除紀錄" onClose={() => setDeleteTarget(null)}>
        <div className="space-y-3 text-sm text-stone-700">
          <p>確定要刪除 <span className="font-semibold text-stone-900">{deleteTarget?.itemName}（{deleteTarget?.qty} {deleteTarget?.unit}）</span> 嗎？</p>
          <Button type="button" onClick={confirmDelete} className="w-full text-red-200">確認刪除</Button>
        </div>
      </Modal>
      {entryOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="w-full max-w-md space-y-2 overflow-visible">
            {isValidElement(entryForm) ? cloneElement(entryForm, { onClose: () => setEntryOpen(false) }) : entryForm}
          </div>
        </div>
      ) : null}
    </WindowPanel>
  )
}
