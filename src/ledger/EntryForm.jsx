import { useEffect, useState } from 'react'
import { Button, Modal, MoneyText, NumberInput, SelectBox, WindowPanel } from '../ui'
import { calcSubtotal, getInvalidTael, isJinUnit } from './calc'

const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10

export function EntryForm({ suppliers, items, onAddEntry, onClose }) {
  const firstSup = suppliers[0]?.id || ''
  const firstItems = items.filter((i) => i.supplierId === firstSup)

  const [supplierId, setSupplierId] = useState(firstSup)
  const [itemId, setItemId] = useState(firstItems[0]?.id || '')
  const [qty, setQty] = useState('1')
  const isFirstMkt = Boolean(firstItems[0] && !(Number(firstItems[0].lastUnitPrice) > 0))
  const [unitPrice, setUnitPrice] = useState(isFirstMkt ? '' : String(firstItems[0]?.lastUnitPrice || ''))
  const [priceUnlocked, setPriceUnlocked] = useState(isFirstMkt)
  const [draft, setDraft] = useState([])
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (suppliers.length === 0) return
    const validSup = suppliers.some((s) => s.id === supplierId) ? supplierId : suppliers[0].id
    const supItems = items.filter((i) => i.supplierId === validSup)
    if (validSup !== supplierId) {
      const first = supItems[0] || null
      setSupplierId(validSup)
      setItemId(first?.id || "")
      setUnitPrice(first ? String(first.lastUnitPrice) : "")
      return
    }
    if (supItems.length > 0 && !supItems.some((i) => i.id === itemId)) {
      setItemId(supItems[0].id)
      setUnitPrice(String(supItems[0].lastUnitPrice))
    }
  }, [suppliers, items, supplierId, itemId])

  const supplier = suppliers.find((s) => s.id === supplierId) || null
  const supplierItems = items.filter((i) => i.supplierId === supplierId)
  const selectedItem = supplierItems.find((i) => i.id === itemId) || null
  const unitLabel = selectedItem?.unit || '單位'
  const isMarketItem = Boolean(selectedItem && !(Number(selectedItem.lastUnitPrice) > 0))
  const draftTotal = round1(draft.reduce((sum, row) => sum + calcSubtotal(row.qty, row.unitPrice, row.unit), 0))

  function handleSupplierChange(nextId) {
    if (draft.length > 0) return setError('請先送出或清空暫存，再換廠商')
    setSupplierId(nextId)
    const first = items.filter((i) => i.supplierId === nextId)[0] || null
    setItemId(first?.id || '')
    const mkt = Boolean(first && !(Number(first.lastUnitPrice) > 0))
    setUnitPrice(mkt ? '' : (first ? String(first.lastUnitPrice) : ''))
    setPriceUnlocked(mkt)
    setError('')
    setNotice('')
  }

  function handleItemChange(nextId) {
    setItemId(nextId)
    const found = supplierItems.find((i) => i.id === nextId)
    const mkt = Boolean(found && !(Number(found.lastUnitPrice) > 0))
    setUnitPrice(mkt ? '' : (found ? String(found.lastUnitPrice) : ''))
    setPriceUnlocked(mkt)
  }

  function handleAddDraft(e) {
    e.preventDefault()
    const parsedQty = Number(qty)
    const basePrice = round1(selectedItem?.lastUnitPrice)
    const parsedPrice = priceUnlocked ? round1(unitPrice) : basePrice
    if (!supplierId || !selectedItem) return setError('這家廠商還沒有品項，請先建立')
    if (!(parsedQty > 0) || parsedPrice <= 0) return setError('數量與單價都要大於 0')
    setError('')
    setNotice('')
    setDraft((prev) => [
      ...prev,
      {
        key: `${Date.now()}-${prev.length}`,
        itemId: selectedItem.id,
        name: selectedItem.name,
        unit: selectedItem.unit,
        qty: parsedQty,
        baseUnitPrice: basePrice,
        unitPrice: parsedPrice,
      },
    ])
    setQty('1')
    const mkt = !(Number(selectedItem.lastUnitPrice) > 0)
    setUnitPrice(mkt ? '' : String(selectedItem.lastUnitPrice || ''))
    setPriceUnlocked(mkt)
  }

  function handleConfirmSubmit() {
    if (draft.length === 0) return setConfirmOpen(false)
    const count = draft.length
    for (const row of draft) {
      onAddEntry({
        supplierId,
        itemId: row.itemId,
        qty: row.qty,
        baseUnitPrice: row.baseUnitPrice,
        unitPrice: row.unitPrice,
      })
    }
    setDraft([])
    setConfirmOpen(false)
    setError('')
    setNotice(`已送出 ${count} 樣`)
    onClose?.()
  }

  return (
    <WindowPanel
      title="新增進貨"
      right={
        onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉新增視窗"
            className="flex h-5 w-5 items-center justify-center rounded-full border border-[#5c7299] bg-gradient-to-b from-[#f8fbff] to-[#c4d5f0] text-[11px] font-black leading-none text-[#1f2b40] shadow-[inset_0_1px_0_#ffffff] active:from-[#c4d5f0] active:to-[#aebfdf]"
          >
            ×
          </button>
        ) : null
      }
    >
      <form onSubmit={handleAddDraft} className="space-y-3">
        <SelectBox value={supplierId} options={suppliers.map((s) => ({ value: s.id, label: s.name }))} onChange={handleSupplierChange} placeholder="請選擇廠商" />
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <SelectBox value={itemId} disabled={supplierItems.length === 0} placeholder="尚無品項" options={supplierItems.map((i) => ({ value: i.id, label: `${i.name} · ${i.unit}` }))} onChange={handleItemChange} />
          </div>
          <div className="relative w-28 shrink-0">
            <NumberInput decimal value={qty} onChange={(e) => setQty(e.target.value)} placeholder="數量" className="pr-10" />
            <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-xs font-medium text-stone-500">{unitLabel}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {priceUnlocked ? (
            <NumberInput decimal value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} placeholder={`NT$ / ${unitLabel}`} className="flex-1" />
          ) : (
            <div className="flex min-h-11 flex-1 items-center justify-between rounded-[2px] border border-stone-300 bg-stone-100 px-3 text-sm text-stone-700">
              <span>單價 / {unitLabel}</span>
              <MoneyText amount={selectedItem?.lastUnitPrice || 0} className="font-semibold text-stone-900" />
            </div>
          )}
          <Button
            type="button"
            variant="secondary"
            disabled={!selectedItem}
            onClick={() => {
              setUnitPrice(String(selectedItem?.lastUnitPrice || ''))
              setPriceUnlocked((v) => !v)
            }}
            className="shrink-0 px-3"
          >
            {priceUnlocked ? '鎖定' : '調價'}
          </Button>
        </div>
        {error ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        {notice ? <p role="status" className="rounded-[2px] bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{notice}</p> : null}
        <Button type="submit" variant="secondary" disabled={supplierItems.length === 0} className="w-full">加入暫存</Button>

        <div className="space-y-2 border-t border-stone-200 pt-3">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-stone-500">暫存明細（{draft.length} 樣）</span>
            <MoneyText amount={draftTotal} className="text-sm font-semibold text-stone-900" />
          </div>
          {draft.length === 0 ? (
            <p className="text-sm text-stone-500">先加入品項，核對完再整張送出</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {draft.map((row) => {
                const adjusted = row.baseUnitPrice !== row.unitPrice
                return (
                  <li key={row.key} className="flex items-center justify-between gap-2 py-2 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-stone-900">{row.name}</p>
                      <p className="text-xs tabular-nums text-stone-500">
                        {row.qty} {row.unit} ×{' '}
                        {adjusted ? (
                          <span className="text-amber-700">原 {row.baseUnitPrice.toFixed(1)} → {row.unitPrice.toFixed(1)}</span>
                        ) : (
                          <span>NT$ {row.unitPrice.toFixed(1)}</span>
                        )}
                        /{row.unit}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <MoneyText amount={calcSubtotal(row.qty, row.unitPrice, row.unit)} className="font-medium text-stone-900" />
                      <Button type="button" variant="secondary" onClick={() => setDraft((prev) => prev.filter((d) => d.key !== row.key))} className="px-2.5 text-red-700">移除</Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
          <Button type="button" disabled={draft.length === 0} onClick={() => setConfirmOpen(true)} className="w-full">整張送出</Button>
        </div>

        <Modal open={confirmOpen} title="確認送出進貨" onClose={() => setConfirmOpen(false)}>
          <div className="space-y-3 text-sm text-stone-700">
            <div className="flex items-baseline justify-between">
              <p>廠商：<span className="font-semibold text-stone-900">{supplier?.name || '未指定'}</span></p>
              <span className="text-xs tabular-nums text-stone-500">{draft.length} 樣</span>
            </div>
            <ul className="max-h-60 divide-y divide-stone-100 overflow-y-auto border-y border-stone-200">
              {draft.map((row) => {
                const adjusted = row.baseUnitPrice !== row.unitPrice
                return (
                  <li key={row.key} className="flex items-center justify-between gap-2 py-2">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-stone-900">{row.name}</p>
                      <p className="text-xs tabular-nums text-stone-500">
                        {row.qty} {row.unit} ×{' '}
                        {adjusted ? (
                          <span className="text-amber-700">原 {row.baseUnitPrice.toFixed(1)} → {row.unitPrice.toFixed(1)}</span>
                        ) : (
                          <span>NT$ {row.unitPrice.toFixed(1)}</span>
                        )}
                        /{row.unit}
                      </p>
                    </div>
                    <MoneyText amount={calcSubtotal(row.qty, row.unitPrice, row.unit)} className="shrink-0 font-medium text-stone-900" />
                  </li>
                )
              })}
            </ul>
            <div className="flex items-baseline justify-between">
              <span>總金額</span>
              <MoneyText amount={draftTotal} className="text-base font-semibold text-stone-900" />
            </div>
            <Button type="button" onClick={handleConfirmSubmit} className="w-full">確認送出</Button>
          </div>
        </Modal>
      </form>
    </WindowPanel>
  )
}
