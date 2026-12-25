import { cloneElement, isValidElement, useState } from 'react'
import { Button, DateRangePicker, Modal, MoneyText, NumberInput, RoMiniBtn, RoScrollBox, SelectBox, WindowPanel } from '../ui'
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
    const maxViewDays = Number(perms.orderViewDays ?? (perms.viewOver7Days ? 9999 : 7))
    if (maxViewDays < 9999) {
      const minAllowed = daysAgo(Math.max(0, maxViewDays - 1))
      if (nextFrom < minAllowed) {
        return setRangeError(maxViewDays <= 1 ? "目前職位僅限查閱當日紀錄" : `目前職位僅限查閱 ${maxViewDays} 日內紀錄，超過需更高權限`)
      }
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

  function exportFilteredCsv() {
    if (filtered.length === 0) return;
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['進貨日期', '廠商名稱', '品項名稱', '單位', '數量', '單價', '小計', '建檔人', '建檔時間'];
    const body = filtered.map((r) => [r.date, r.supplierName, r.itemName, r.unit, r.qty, r.unitPrice, r.subtotal, r.recorderName, r.createdAt || '']);
    const csv = '\uFEFF' + [header, ...body].map((row) => row.map(esc).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `進貨紀錄_${dateFrom}_${dateTo}.csv` });
    a.click(); URL.revokeObjectURL(url);
  }
  function confirmDelete() {
    const id = deleteTarget.id
    onDeleteEntry?.(id)
    if (expandedRowId === id) setExpandedRowId('')
    setDeleteTarget(null)
  }

  return (
    <WindowPanel title="進貨紀錄" fixedHeight right={perms.exportCsv ? <RoMiniBtn disabled={filtered.length === 0} onClick={exportFilteredCsv} className="!min-h-6 !min-w-[3.75rem] px-2">匯出</RoMiniBtn> : null}>
      <div className="grid grid-cols-[1fr_8.25rem] sm:grid-cols-[1fr_10rem] items-center gap-1.5">
        <div className="flex items-center gap-1 min-w-0">
          <span className="shrink-0 font-mono text-[11px] font-black text-[#1f2b40]">DATE</span>
          <div className="min-w-0 flex-1"><DateRangePicker from={dateFrom} to={dateTo} today={today} onChange={applyRange} /></div>
        </div>
        <div className="flex items-center gap-1 min-w-0">
          <span className="shrink-0 font-mono text-[11px] font-black text-[#1f2b40]">SHOP</span>
          <div className="min-w-0 flex-1">
            <SelectBox compact value={supplierFilter} dialogTitle="篩選進貨廠商" placeholder="全部廠商"
              options={[{ value: '', label: '全部廠商', hint: `顯示全部 ${supplierNames.length} 家廠商` }, ...supplierNames.map((n) => ({ value: n, label: n }))]}
              onChange={(val) => { setSupplierFilter(val); setOpenKey(''); setExpandedRowId('') }} />
          </div>
        </div>
      </div>
      {rangeError ? <p role="alert" className="rounded-[2px] bg-red-50 px-2.5 py-1.5 text-xs text-red-700">{rangeError}</p> : null}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="grid shrink-0 grid-cols-[4rem_1fr_2.75rem_5rem] items-center border-b border-[#c5d1e6] px-1 pb-1.5 text-xs font-semibold text-[#1f2b40]">
          <span>日期</span><span>廠商</span><span className="text-center">樣數</span><span className="text-right">金額</span>
        </div>
        <RoScrollBox maxHeight="flex-1"><div className="divide-y divide-stone-100">
          {groups.length === 0 ? (
            <div className="flex h-44 items-center justify-center text-xs text-stone-400">這個條件下沒有進貨紀錄</div>
          ) : groups.map((g) => {
            const isOpen = openKey === g.key;
            return (
              <div key={g.key}>
                <button type="button" onClick={() => { setOpenKey(isOpen ? '' : g.key); setExpandedRowId('') }}
                  className={`grid w-full grid-cols-[4rem_1fr_2.75rem_5rem] items-center px-2.5 py-2 text-left text-xs ${isOpen ? 'bg-[#dce6f7] font-semibold text-[#1f2b40]' : 'text-[#1f2b40] hover:bg-[#f2f6fd]'}`}>
                  <span className="tabular-nums text-stone-600">{g.date ? g.date.slice(5).replace('-', '/') : ''}</span>
                  <span className="truncate pr-1 font-semibold text-stone-900">{g.supplierName}</span>
                  <span className="text-center tabular-nums text-stone-600">{g.items.length}樣</span>
                  <span className="text-right"><MoneyText amount={g.subtotal} className="font-semibold text-stone-900" /></span>
                </button>
                {isOpen ? (
                  <div className="border-t border-[#c5d1e6] bg-[#f8faff] px-2.5 py-1.5">
                    <ul className="divide-y divide-stone-200/80">
                      {g.items.map((row) => {
                        const rowOpen = expandedRowId === row.id;
                        const limit = Number(perms.orderEditDays ?? 7);
                        const canEdit = !(isOverDays(row.date, limit) && !(user?.name && row.recorderName === user.name && !isOverDays(row.date, 3)));
                        const canDel = Boolean(perms.orderDel);
                        return (
                          <li key={row.id} className="py-1 first:pt-0">
                            <button type="button" onClick={() => setExpandedRowId(rowOpen ? '' : row.id)} className="flex min-h-7 w-full items-center justify-between gap-2 rounded-[2px] px-1 py-0.5 text-left active:bg-[#dce6f7]">
                              <div className="flex min-w-0 items-center gap-1.5">
                                <span className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${unitBadge(row.unit)}`}>{row.qty} {row.unit}</span>
                                <span className="truncate text-xs font-medium text-stone-900">{row.itemName}</span>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5">
                                <MoneyText amount={row.subtotal} className="text-xs font-medium text-stone-900" />
                                {row.recorderName ? <span className="text-[11px] text-stone-500">{row.recorderName}{row.createdAt ? `·${row.createdAt}建` : ''}</span> : null}
                              </div>
                            </button>
                            {rowOpen ? ((!canEdit && !canDel) ? <p className="mt-1 rounded-[2px] bg-stone-100 px-2 py-1 text-center text-[11px] text-stone-500">已鎖定</p> : (
                              <div className={`mt-1 grid ${canEdit && canDel ? "grid-cols-2" : "grid-cols-1"} gap-1.5 pb-1`}>
                                {canEdit ? <Button type="button" variant="secondary" onClick={() => openEdit(row)} className="!min-h-0 h-7 px-0 text-xs">編輯</Button> : null}
                                {canDel ? <Button type="button" variant="secondary" onClick={() => setDeleteTarget(row)} className="!min-h-0 h-7 px-0 text-xs text-red-700">刪除</Button> : null}
                              </div>
                            )) : null}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div></RoScrollBox>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-[#c5d1e6] pt-2">
        <div className="flex items-center gap-1.5 text-xs">
          <span className="rounded-[2px] border border-[#5c78a8] bg-gradient-to-b from-[#b7cef5] to-[#7fa4e0] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#1f2b40]">{groups.length}單</span>
          <span className="font-medium text-stone-600">合計</span>
          <MoneyText amount={total} className="font-semibold text-[#1f2b40]" />
        </div>
        <div className="flex items-center gap-1.5">
          {openKey ? <button type="button" onClick={() => { setOpenKey(''); setExpandedRowId('') }} className="min-h-7 rounded-[3px] border border-[#7c8ea8] bg-gradient-to-b from-white via-[#f2f5fb] to-[#dce4f2] px-2.5 text-xs font-medium text-[#1f2b40]">收合</button> : null}
          <button type="button" onClick={() => setEntryOpen(true)} className="min-h-7 min-w-[4.75rem] rounded-[3px] border border-[#4a6ba3] bg-gradient-to-b from-[#f4f8ff] via-[#dce8fc] to-[#b8cef5] px-2 text-xs font-semibold text-[#1f2b40] shadow-[inset_0_1px_0_#ffffff]">新增進貨</button>
        </div>
      </div>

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
