import { useState } from 'react'
import { supabase } from '../storage/supabase'
import { Button, Modal, MoneyText, NumberInput, RoArrow, RoBanner, RoMiniBtn, RoScrollBox, SelectBox } from '../ui'
import { getItemsForSupplier } from './catalog'

const UNIT_OPTIONS = ['公斤', '台斤&件', '箱', '籃', '包', '罐', '片', '條']
const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10

export function ItemTab({ open = false, perms = {}, suppliers, items, purchaseItems = [], supplierId, onClose, onAddItem, onUpdateItem, onToggleItemPaused, onMoveItem, onDeleteItem }) {
  const [formOpen, setFormOpen] = useState(false)
  const [expandedId, setExpandedId] = useState('')
  const [editingId, setEditingId] = useState('')
  const [name, setName] = useState('')
  const [unit, setUnit] = useState('公斤')
  const [unitPrice, setUnitPrice] = useState('')
  const [isMarket, setIsMarket] = useState(false)
  const [pending, setPending] = useState(null)
  const [pauseTarget, setPauseTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [historyTarget, setHistoryTarget] = useState(null)
  const [priceLogs, setPriceLogs] = useState([])
  const [logsLoading, setLogsLoading] = useState(false)
  const [adjustPrice, setAdjustPrice] = useState("")
  const [adjustErr, setAdjustErr] = useState("")
  const [error, setError] = useState('')

  const activeSupplier = suppliers.find((s) => s.id === supplierId) || null
  const activeId = activeSupplier?.id || ''
  const list = getItemsForSupplier(items, activeId)
  const unitChoices = UNIT_OPTIONS.includes(unit) ? UNIT_OPTIONS : [unit, ...UNIT_OPTIONS]

  function resetForm() {
    setFormOpen(false)
    setEditingId('')
    setName('')
    setUnit('公斤')
    setUnitPrice(''); setIsMarket(false)
    setPending(null)
    setError('')
  }

  function startAdd() {
    setEditingId('')
    setName('')
    setUnit('公斤')
    setUnitPrice(''); setIsMarket(false)
    setPending(null)
    setError('')
    setFormOpen(true)
  }

  async function openPriceHistory(item) {
    setHistoryTarget(item)
    setAdjustPrice("")
    setAdjustErr("")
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

  async function openPriceHistory(item) {
    setHistoryTarget(item); setAdjustPrice(""); setAdjustErr(""); setPriceLogs([]);
    if (!supabase) return;
    setLogsLoading(true);
    const { data } = await supabase.from('item_price_logs').select('*').eq('item_id', item.id).order('changed_at', { ascending: false });
    if (data) setPriceLogs(data);
    setLogsLoading(false);
  }
  async function handleSaveAdjustPrice(e) {
    e.preventDefault();
    if (!historyTarget) return;
    const nextP = Math.round((Number(adjustPrice) || 0) * 10) / 10;
    if (nextP <= 0) return setAdjustErr('請輸入大於 0 的新單價');
    if (nextP === Number(historyTarget.lastUnitPrice)) return setAdjustErr('新單價與目前單價相同');
    setAdjustErr('');
    onUpdateItem?.(historyTarget.id, { name: historyTarget.name, unit: historyTarget.unit, lastUnitPrice: nextP });
    setHistoryTarget((prev) => (prev ? { ...prev, lastUnitPrice: nextP } : null));
    setAdjustPrice('');
    setPriceLogs((prev) => {
      const latest = prev[0]
      const now = new Date()
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
      const latestDate = latest?.changed_at ? (() => { const d = new Date(latest.changed_at); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })() : ''
      if (latest && latestDate === todayStr && Number(latest.old_price) === nextP) {
        return prev.slice(1)
      }
      return [{ id: crypto.randomUUID(), item_id: historyTarget.id, old_price: Number(historyTarget.lastUnitPrice) || 0, new_price: nextP, changed_by: '已更新', changed_at: now.toISOString() }, ...prev]
    });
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
      <div className="space-y-2.5">
      {!formOpen && error ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <Modal open={formOpen} title={editingId ? '編輯品項' : '新增品項'} onClose={resetForm}>
        <form onSubmit={handleSubmit} className="space-y-2.5 text-xs text-[#1f2b40]">
          <RoBanner>{editingId ? '修改品項名稱或計價單位。' : '請輸入品項名稱、單位與預設單價。'}</RoBanner>

          <div className="grid grid-cols-[1fr_6.5rem] gap-1.5">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="品項名稱（例如 豬五花）"
              className="h-9 w-full rounded-[2px] border border-[#7083a6] bg-white px-2.5 text-xs font-medium text-[#1f2b40] shadow-[inset_0_1px_2px_rgba(31,43,64,0.06)] focus:border-[#46639c] focus:outline-none"
            />
            <SelectBox
              compact
              value={unit}
              dialogTitle="選擇計價單位"
              options={unitChoices.map((u) => ({
                value: u,
                label: u,
                hint: u === '台斤' ? '支援 16 兩制（00～15 兩）換算' : u === '台斤&件' ? '進貨時可一鍵切換「台斤」或「件」' : `以「${u}」為單位計算數量與單價`,
              }))}
              onChange={(val) => setUnit(val)}
            />
          </div>

          {editingId ? (
            <div className="flex h-9 w-full items-center justify-between rounded-[2px] border border-[#c5d1e6] bg-[#f8faff] px-2.5 text-xs text-stone-500">
              <span>目前單價（請改用「調價」調整）</span>
              <span className="font-semibold text-[#1f2b40]">{Number(unitPrice) > 0 ? `NT$ ${Math.round(Number(unitPrice)).toLocaleString()}` : '依當日市價'}</span>
            </div>
          ) : (
            <div className="flex gap-1.5">
              <div className="min-w-0 flex-1">
                {isMarket ? (
                  <div className="flex h-9 w-full items-center justify-end rounded-[2px] border border-[#c5d1e6] bg-[#f8faff] px-2.5 text-xs font-medium text-stone-500">
                    依當日市價輸入
                  </div>
                ) : (
                  <NumberInput decimal value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} placeholder={`預設單價（NT$ / ${unit}）`} className="!min-h-0 h-9 text-xs" />
                )}
              </div>
              <button
                type="button"
                onClick={() => { setIsMarket((v) => !v); setError('') }}
                className={`h-9 shrink-0 rounded-[2px] border px-3 text-xs font-semibold transition-colors ${
                  isMarket
                    ? 'border-[#5574a8] bg-gradient-to-b from-[#d8e7fc] via-[#9bbcf0] to-[#7aa2e3] text-[#1f2b40] shadow-[inset_0_1px_0_#ffffff]'
                    : 'border-[#8d9cb8] bg-gradient-to-b from-white via-[#f2f5fb] to-[#dce4f2] text-[#24324d]'
                }`}
              >
                市價
              </button>
            </div>
          )}

          {error ? <p role="alert" className="rounded-[2px] bg-red-50 px-2.5 py-1.5 text-xs text-red-700">{error}</p> : null}

          <div className="flex items-center justify-end gap-1.5 border-t border-[#c5d1e6] pt-2">
            <RoMiniBtn onClick={resetForm}>取消</RoMiniBtn>
            <RoMiniBtn type="submit" className="border-[#4a6ba3] font-semibold">
              {editingId ? '儲存修改' : '新增品項'}
            </RoMiniBtn>
          </div>
        </form>
      </Modal>

      {list.length === 0 ? (
        <p className="text-sm text-stone-500">這家廠商還沒有品項</p>
      ) : (
        <RoScrollBox maxHeight="max-h-[50vh]"><ul className="divide-y divide-stone-100">
          {list.map((item, idx) => {
            const expanded = expandedId === item.id
            const hasRecords = purchaseItems.some((pi) => pi.itemId === item.id) || (historyTarget?.id === item.id && priceLogs.length > 0)
            return (
              <li key={item.id} className="py-1.5 first:pt-0">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpandedId(expanded ? '' : item.id)}
                  className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-[2px] px-1 text-left text-sm active:bg-[#eef3fc] ${item.paused ? 'opacity-50' : ''}`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-1.5">
                    <span className="truncate font-medium text-[#1f2b40]">
                      {item.name}{item.paused ? '（已暫停）' : ''}
                    </span>
                    <span className="shrink-0 rounded-[2px] border border-[#b7cef5] bg-[#eef3fc] px-1.5 py-0.5 text-[11px] font-medium leading-none text-[#364a6e]">
                      {item.unit}
                    </span>
                  </div>
                  {Number(item.lastUnitPrice) > 0 ? <MoneyText amount={item.lastUnitPrice} className="shrink-0 text-xs font-medium text-stone-600" /> : <span className="shrink-0 rounded-[2px] bg-amber-50 px-1.5 py-0.5 text-xs font-semibold text-amber-800">市價</span>}
                </button>
                {expanded ? (
                  <div className="mt-1.5 pb-1">
                    {perms.supplierWrite ? (
                      <div className={`grid ${perms.supplierDel ? "grid-cols-[2.75rem_1fr_1fr_1fr_1fr]" : "grid-cols-[2.75rem_1fr_1fr_1fr]"} gap-1.5`}>
                        <div className="flex h-7 overflow-hidden rounded-[3px] border border-[#7c8ea8] shadow-[inset_0_1px_0_#ffffff]">
                          <button type="button" disabled={idx === 0} onClick={() => onMoveItem?.(item.id, -1)} aria-label="上移" className="flex flex-1 items-center justify-center border-b border-[#8d9cb8] bg-gradient-to-b from-white to-[#e6ecf7] active:from-[#dde5f4] active:to-[#d3ddf0] disabled:opacity-45"><RoArrow className="h-2.5 w-2.5 -rotate-90" /></button>
                          <button type="button" disabled={idx === list.length - 1} onClick={() => onMoveItem?.(item.id, 1)} aria-label="下移" className="flex flex-1 items-center justify-center bg-gradient-to-b from-white to-[#e6ecf7] active:from-[#dde5f4] active:to-[#d3ddf0] disabled:opacity-45"><RoArrow className="h-2.5 w-2.5 rotate-90" /></button>
                        </div>
                        <Button type="button" variant="secondary" onClick={() => startEdit(item)} className="px-0 whitespace-nowrap">編輯</Button>
                        {Number(item.lastUnitPrice) > 0 ? (
                          <Button type="button" variant="secondary" onClick={() => openPriceHistory(item)} className="px-0 whitespace-nowrap">調價</Button>
                        ) : (
                          <Button type="button" variant="secondary" disabled className="px-0 whitespace-nowrap opacity-45">市價</Button>
                        )}
                        <Button type="button" variant="secondary" onClick={() => setPauseTarget(item)} className="px-0 whitespace-nowrap">{item.paused ? '恢復' : '暫停'}</Button>
                        {perms.supplierDel ? (
                          <Button
                            type="button"
                            variant="secondary"
                            disabled={hasRecords}
                            title={hasRecords ? '已有進貨紀錄，不可刪除' : '刪除品項'}
                            onClick={() => setDeleteTarget(item)}
                            className={`px-0 whitespace-nowrap ${hasRecords ? 'opacity-40 cursor-not-allowed text-stone-400' : 'text-red-700'}`}
                          >
                            刪除
                          </Button>
                        ) : null}
                      </div>
                    ) : Number(item.lastUnitPrice) > 0 ? (
                      <Button type="button" variant="secondary" onClick={() => openPriceHistory(item)} className="!min-h-0 h-9 w-full text-xs">查看調價紀錄</Button>
                    ) : null}
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul></RoScrollBox>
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
      <Modal open={Boolean(historyTarget)} title={historyTarget ? `${historyTarget.name} · 調價與歷程` : '調價與歷程'} onClose={() => setHistoryTarget(null)}>
        {historyTarget ? (
          <div className="space-y-3 text-xs">
            {perms.supplierWrite ? (
              <form onSubmit={handleSaveAdjustPrice} className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="shrink-0 text-stone-500">目前 NT$ {historyTarget.lastUnitPrice} →</span>
                  <NumberInput decimal value={adjustPrice} onChange={(e) => setAdjustPrice(e.target.value)} placeholder="新單價" className="!min-h-0 h-9 flex-1 text-right text-xs" />
                  <Button type="submit" className="!min-h-0 h-9 shrink-0 px-3 text-xs">確認調價</Button>
                </div>
                {adjustErr ? <p className="text-red-600">{adjustErr}</p> : null}
              </form>
            ) : null}
            <div className="border-t border-stone-200 pt-2">
              <p className="mb-1.5 text-[11px] font-medium text-stone-500">歷史調價時間軸</p>
              {logsLoading ? (
                <p className="text-stone-400">載入調價紀錄中...</p>
              ) : priceLogs.length === 0 ? (
                <p className="text-stone-400">尚無調價紀錄</p>
              ) : (
                <ul className="max-h-48 divide-y divide-stone-100 overflow-y-auto rounded-[2px] border border-stone-200 bg-white px-2.5">
                  {priceLogs.map((log) => {
                    const oldP = Number(log.old_price) || 0
                    const newP = Number(log.new_price) || 0
                    const pct = oldP > 0 ? Math.round(((newP - oldP) / oldP) * 1000) / 10 : 0
                    const isUp = newP > oldP
                    const d = new Date(log.changed_at)
                    const dateStr = Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`
                    return (
                      <li key={log.id} className="flex items-center justify-between gap-2 py-2">
                        <span className="tabular-nums text-stone-800">
                          <span className="text-stone-400">{dateStr}：</span>NT$ {oldP} → <strong>NT$ {newP}</strong>
                          {pct !== 0 ? <span className={`ml-1 font-semibold ${isUp ? 'text-red-600' : 'text-emerald-700'}`}>（{isUp ? '+' : ''}{pct}%）</span> : null}
                        </span>
                        {log.changed_by ? <span className="shrink-0 text-[11px] text-stone-400">· {log.changed_by}</span> : null}
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </Modal>
  )
}
