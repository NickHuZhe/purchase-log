import { useEffect, useState } from 'react'
import { Button, Modal, MoneyText, NumberInput, RoBanner, RoMiniBtn, RoSectionDot, SelectBox, WindowPanel , RoScrollBox } from '../ui'
import { calcSubtotal, formatJinLabel, getInvalidTael, isJinUnit } from './calc'

const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10
function getLocalToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function EntryForm({ suppliers, items, onAddEntry, onClose }) {
  const firstSup = ''
  const firstItems = items.filter((i) => i.supplierId === firstSup)

  const today = getLocalToday()
  const [entryDate, setEntryDate] = useState(today)
  const [supplierId, setSupplierId] = useState(firstSup)
  const [itemId, setItemId] = useState(firstItems[0]?.id || '')
  const [qty, setQty] = useState('')
  const [activeUnit, setActiveUnit] = useState('')
  const isFirstMkt = Boolean(firstItems[0] && !(Number(firstItems[0].lastUnitPrice) > 0))
  const [unitPrice, setUnitPrice] = useState(isFirstMkt ? '' : String(firstItems[0]?.lastUnitPrice || ''))
  const [priceUnlocked, setPriceUnlocked] = useState(isFirstMkt)
  const [draft, setDraft] = useState([])
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!supplierId) return
    const supItems = items.filter((i) => i.supplierId === supplierId)
    if (supItems.length > 0 && !supItems.some((i) => i.id === itemId)) {
      setItemId(supItems[0].id); setActiveUnit(supItems[0].unit === '台斤&件' ? '台斤' : '')
      setUnitPrice(String(supItems[0].lastUnitPrice))
    }
  }, [suppliers, items, supplierId, itemId])

  const supplier = suppliers.find((s) => s.id === supplierId) || null
  const supplierItems = items.filter((i) => i.supplierId === supplierId)
  const selectedItem = supplierItems.find((i) => i.id === itemId) || null
  const isDualUnit = selectedItem?.unit === '台斤&件'
  const unitLabel = isDualUnit ? (activeUnit || '台斤') : (selectedItem?.unit || '單位')
  const isMarketItem = Boolean(selectedItem && !(Number(selectedItem.lastUnitPrice) > 0))
  const draftTotal = round1(draft.reduce((sum, row) => sum + calcSubtotal(row.qty, row.unitPrice, row.unit), 0))
  const curPreviewQty = qty === '' ? 1 : (Number(qty) || 0)
  const curPreviewPrice = priceUnlocked ? (round1(unitPrice) || 0) : (round1(selectedItem?.lastUnitPrice) || 0)
  const curPreviewSub = selectedItem && curPreviewQty > 0 && curPreviewPrice > 0 ? calcSubtotal(curPreviewQty, curPreviewPrice, unitLabel) : 0

  function handleSupplierChange(nextId) {
    if (draft.length > 0) return setError('請先送出或清空暫存，再換廠商')
    setSupplierId(nextId)
    const first = items.filter((i) => i.supplierId === nextId)[0] || null
    setItemId(first?.id || ''); setActiveUnit(first?.unit === '台斤&件' ? '台斤' : '')
    const mkt = Boolean(first && !(Number(first.lastUnitPrice) > 0))
    setUnitPrice(mkt ? '' : (first ? String(first.lastUnitPrice) : ''))
    setPriceUnlocked(mkt)
    setError('')
    setNotice('')
  }

  function handleItemChange(nextId) {
    setItemId(nextId)
    const nextFound = supplierItems.find((i) => i.id === nextId)
    setActiveUnit(nextFound?.unit === '台斤&件' ? '台斤' : '')
    const found = supplierItems.find((i) => i.id === nextId)
    const mkt = Boolean(found && !(Number(found.lastUnitPrice) > 0))
    setUnitPrice(mkt ? '' : (found ? String(found.lastUnitPrice) : ''))
    setPriceUnlocked(mkt)
  }

  function handleAddDraft(e) {
    e.preventDefault()
    const parsedQty = qty === '' ? 1 : Number(qty)
    const basePrice = round1(selectedItem?.lastUnitPrice)
    const parsedPrice = priceUnlocked ? round1(unitPrice) : basePrice
    if (!supplierId || !selectedItem) return setError('這家廠商還沒有品項，請先建立')
    if (!(parsedQty > 0) || parsedPrice <= 0) return setError('數量與單價都要大於 0')
    if (getInvalidTael(qty === '' ? '1' : qty, unitLabel)) return setError('台斤小數為兩數（01～15兩），例如 1斤8兩請輸入 1.08')
    setError('')
    setNotice('')
    setDraft((prev) => [
      ...prev,
      {
        key: `${Date.now()}-${prev.length}`,
        itemId: selectedItem.id,
        name: selectedItem.name,
        unit: unitLabel,
        qty: parsedQty,
        baseUnitPrice: basePrice,
        unitPrice: parsedPrice,
      },
    ])
    setQty('')
    const mkt = !(Number(selectedItem.lastUnitPrice) > 0)
    setUnitPrice(mkt ? '' : String(selectedItem.lastUnitPrice || ''))
    setPriceUnlocked(mkt)
  }

  function handleConfirmSubmit() {
    if (draft.length === 0) return setConfirmOpen(false)
    const count = draft.length
    onAddEntry({
      date: entryDate || today,
      supplierId,
      items: draft.map((row) => ({
        itemId: row.itemId,
        unit: row.unit,
        qty: row.qty,
        baseUnitPrice: row.baseUnitPrice,
        unitPrice: row.unitPrice,
      })),
    })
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
        <RoBanner>{draft.length > 0 ? '已有暫存品項，日期與廠商已鎖定。' : '先確認進貨日期與廠商，再加入品項。'}</RoBanner>
        <div className="space-y-1">
          <div className="grid grid-cols-[8.5rem_1fr] gap-1.5">
            <input
              type="date"
              value={entryDate}
              max={today}
              disabled={draft.length > 0}
              onChange={(e) => {
                if (draft.length > 0) return setError('請先送出或清空暫存，再改日期')
                if (e.target.value && e.target.value <= today) setEntryDate(e.target.value)
              }}
              className={`h-11 w-full rounded-[2px] border px-2 text-xs font-semibold tabular-nums ${draft.length > 0 ? 'cursor-not-allowed border-stone-300 bg-stone-100 text-stone-400' : 'border-[#6f82a3] bg-[#f8faff] text-[#1f2b40]'}`}
            />
            <SelectBox
              value={supplierId}
              disabled={draft.length > 0}
              dialogTitle="請選擇進貨廠商"
              options={suppliers.map((s) => ({
                value: s.id,
                label: s.name,
                hint: `包含：${items.filter((i) => i.supplierId === s.id).length} 樣品項${s.deliveryDays?.length ? `\n送貨日：週${s.deliveryDays.join('、')}` : ''}${s.phone ? `\n聯絡電話：${s.phone}` : ''}`,
              }))}
              onChange={handleSupplierChange}
              placeholder="請選擇廠商"
            />
          </div>
          {draft.length > 0 ? (
            <p className="text-[11px] text-stone-400">已有暫存品項，日期與廠商已鎖定（清空暫存即可更換）</p>
          ) : null}
        </div>
        {supplierId ? (
          <>
            <div className="space-y-1.5">
              {/* 第一排：品項選單（寬敞顯示完整菜名）＋ 獨立「台斤⇄ / 件⇄」切換按鈕 */}
              <div className="flex items-center gap-1.5">
                <div className="min-w-0 flex-1">
                  <SelectBox
                    value={itemId}
                    disabled={supplierItems.length === 0}
                    placeholder="尚無品項"
                    dialogTitle="請選擇進貨品項"
                    options={supplierItems.map((i) => ({
                      value: i.id,
                      label: draft.some((d) => d.itemId === i.id) ? `✓ ${i.name}` : i.name,
                      hint: `計價單位：${i.unit}\n${Number(i.lastUnitPrice) > 0 ? `預設單價：NT$ ${Math.round(Number(i.lastUnitPrice)).toLocaleString()} / ${i.unit}` : '計價方式：依當日市價輸入'}`,
                    }))}
                    onChange={handleItemChange}
                  />
                </div>
                {isDualUnit ? (
                  <RoMiniBtn
                    onClick={() => {
                      const nextU = activeUnit === '件' ? '台斤' : '件';
                      setActiveUnit(nextU);
                      if (nextU === '件') {
                        setUnitPrice('');
                        setPriceUnlocked(true);
                      } else {
                        const mkt = !(Number(selectedItem?.lastUnitPrice) > 0);
                        setUnitPrice(mkt ? '' : String(selectedItem?.lastUnitPrice || ''));
                        setPriceUnlocked(mkt);
                      }
                    }}
                    className="w-[4.75rem] shrink-0 border-[#4a6ba3] px-0 text-center font-semibold"
                  >
                    {unitLabel} ⇄
                  </RoMiniBtn>
                ) : null}
              </div>

              {/* 第二排：數量框 ＋ 單價/市價框 ＋ 與「整張送出」等寬等高的「加入暫存」按鈕 */}
              <div className="flex items-center gap-1.5">
                <div className="relative min-w-0 flex-1">
                  <NumberInput decimal value={qty} onChange={(e) => setQty(e.target.value)} placeholder={isJinUnit(unitLabel) ? "1.00" : "1"} className="pr-9 text-right" />
                  <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-[11px] font-medium text-stone-500">{unitLabel}</span>
                </div>
                <div className="relative min-w-0 flex-1">
                  {priceUnlocked ? (
                    <NumberInput decimal value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} placeholder={unitLabel === '件' ? '件價' : isMarketItem ? '市價' : '單價'} className="text-right" />
                  ) : (
                    <button
                      type="button"
                      disabled={!selectedItem}
                      onClick={() => { setUnitPrice(String(selectedItem?.lastUnitPrice || '')); setPriceUnlocked(true) }}
                      title="點擊微調單價"
                      className="flex min-h-11 w-full items-center justify-end gap-1 rounded-[2px] border border-stone-300 bg-stone-100 px-2 text-xs font-semibold tabular-nums text-stone-900 active:bg-stone-200"
                    >
                      <span>{Math.round(Number(selectedItem?.lastUnitPrice || 0)).toLocaleString()}</span>
                      <span className="text-[10px] text-stone-400">✎</span>
                    </button>
                  )}
                </div>
                <RoMiniBtn
                  type="submit"
                  disabled={supplierItems.length === 0}
                  className="w-[4.75rem] shrink-0 px-0 text-center"
                >
                  加入暫存
                </RoMiniBtn>
              </div>
              {isJinUnit(unitLabel) ? (
                <p className="text-[11px] text-stone-500">
                  台斤 16 兩制（小數兩位為兩數，如 1.08＝1斤8兩）{qty && !getInvalidTael(qty, unitLabel) ? ` → 目前：${formatJinLabel(qty)}` : ''}
                </p>
              ) : null}
            </div>
        {error ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        {notice ? <p role="status" className="rounded-[2px] bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{notice}</p> : null}

        <div className="space-y-2 border-t border-stone-200 pt-3">
          <RoSectionDot title={`暫存明細（${draft.length} 樣）`} right={<MoneyText amount={draftTotal} className="text-xs font-bold text-[#1f2b40]" />} />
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
                      <RoMiniBtn onClick={() => setDraft((prev) => prev.filter((d) => d.key !== row.key))} className="px-2 text-red-700">移除</RoMiniBtn>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
          <div className="flex items-center justify-between border-t border-[#c5d1e6] pt-2">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="rounded-[2px] border border-[#5c78a8] bg-gradient-to-b from-[#b7cef5] to-[#7fa4e0] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#1f2b40]">{draft.length}樣</span>
              <MoneyText amount={draftTotal} className="font-semibold text-[#1f2b40]" />
            </div>
            <RoMiniBtn disabled={draft.length === 0} onClick={() => setConfirmOpen(true)} className="w-[4.75rem] shrink-0 border-[#4a6ba3] px-0 text-center font-semibold">整張送出</RoMiniBtn>
          </div>
        </div>

        <Modal open={confirmOpen} title="確認送出進貨" onClose={() => setConfirmOpen(false)}>
          <div className="space-y-3 text-sm text-stone-700">
            <div className="flex items-baseline justify-between">
              <div><p>日期：<span className="font-semibold tabular-nums text-stone-900">{entryDate}</span></p><p>廠商：<span className="font-semibold text-stone-900">{supplier?.name || '未指定'}</span></p></div>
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
            <div className="flex items-center justify-end gap-1.5 border-t border-[#c5d1e6] pt-2">
              <RoMiniBtn onClick={() => setConfirmOpen(false)}>取消</RoMiniBtn>
              <RoMiniBtn onClick={handleConfirmSubmit} className="border-[#4a6ba3] font-semibold">確認送出</RoMiniBtn>
            </div>
          </div>
        </Modal>
          </>
        ) : (
          <p className="rounded-[2px] border border-dashed border-[#8d9cb8] bg-[#f8faff] px-3 py-4 text-center text-xs text-stone-500">
            請先確認上方進貨日期並選擇廠商，即可開始選取品項
          </p>
        )}
      </form>
    </WindowPanel>
  )
}
