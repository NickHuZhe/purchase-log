import { useEffect, useRef, useState } from 'react'
import { supabase } from '../storage/supabase'
import { Button, Modal, MoneyText, NumPad, RoMiniBtn, RoQuestRow, RoScrollBox, RoSectionDot, RoSheet, RoTabs, RoWatermarkPanel, WindowPanel } from '../ui'

const SHIFTS = ['早上', '中午', '晚上']
const EDIT_FIELDS = [
  ['revenue', '營業額'], ['uber', 'Uber Eats'],
  ['cash', '現金 Cash'], ['panda', 'Foodpanda'],
  ['line', 'Line Pay'], ['bank', '匯款'],
]
const ENTER_ORDER = ['cash', 'line', 'uber', 'panda', 'bank']
const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10
const sumShift = (s) => (!s ? 0 : round1((Number(s.cash) || 0) + (Number(s.line) || 0) + (Number(s.uber) || 0) + (Number(s.panda) || 0) + (Number(s.bank) || 0)))
const calcRevenue = (s) => round1(sumShift(s) - 10000)
const getEveningTotal = (shifts = {}) => sumShift(shifts['晚上'])

function getLocalToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function isWithin3Days(dateStr) {
  if (!dateStr) return false
  const t = new Date(`${dateStr}T00:00:00`).getTime()
  if (Number.isNaN(t)) return false
  return (Date.now() - t) <= 3 * 24 * 60 * 60 * 1000
}

function getDefaultVals(rec, shiftName) {
  const existing = rec?.shifts?.[shiftName]
  if (existing) {
    return {
      cash: String(existing.cash ?? 0), line: String(existing.line ?? 0),
      uber: String(existing.uber ?? 0), panda: String(existing.panda ?? 0),
      bank: String(existing.bank ?? 0),
      bankName: existing.bankName || existing.bankContact || existing.note || '',
      bankPhone: existing.bankPhone || '',
      bankAddress: existing.bankAddress || '',
    }
  }
  const idx = SHIFTS.indexOf(shiftName)
  for (let i = idx - 1; i >= 0; i--) {
    const prev = rec?.shifts?.[SHIFTS[i]]
    if (prev) {
      return {
        cash: String(prev.cash ?? 0), line: String(prev.line ?? 0),
        uber: String(prev.uber ?? 0), panda: String(prev.panda ?? 0),
        bank: String(prev.bank ?? 0),
        bankName: prev.bankName || '', bankPhone: prev.bankPhone || '', bankAddress: prev.bankAddress || '',
      }
    }
  }
  return { cash: '10000', line: '0', uber: '0', panda: '0', bank: '0', bankName: '', bankPhone: '', bankAddress: '' }
}

export function CashCheckView({ user, perms = {} }) {
  const today = getLocalToday()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeRec, setActiveRec] = useState(null)
  const [activeShift, setActiveShift] = useState('早上')
  const [editingShift, setEditingShift] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [vals, setVals] = useState({ cash: '10000', line: '0', uber: '0', panda: '0', bank: '0', bankName: '', bankPhone: '', bankAddress: '' })
  const [activeField, setActiveField] = useState('cash')
  const [freshField, setFreshField] = useState(true)
  const [err, setErr] = useState('')
  const nameRef = useRef(null)

  useEffect(() => {
    if (!supabase) return setLoading(false)
    let alive = true
    const loadCash = () => {
      supabase.from('cash_checks').select('*').order('check_date', { ascending: false }).then(({ data }) => {
        if (!alive) return
        if (data) {
          setRecords(data)
          setActiveRec((prev) => (prev?.id ? data.find((r) => r.id === prev.id) || prev : prev))
        }
        setLoading(false)
      })
    }
    loadCash()
    const ch = supabase
      .channel('cash-live-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cash_checks' }, loadCash)
      .subscribe()
    const onVis = () => { if (document.visibilityState === 'visible') loadCash() }
    document.addEventListener('visibilitychange', onVis)
    const iv = setInterval(() => { if (document.visibilityState === 'visible') loadCash() }, 15000)
    return () => {
      alive = false
      clearInterval(iv)
      document.removeEventListener('visibilitychange', onVis)
      supabase.removeChannel(ch)
    }
  }, [])

  const todayRec = records.find((r) => r.check_date === today) || null
  const maxCashViewDays = Number(perms.cashViewDays ?? (perms.viewOver7Days ? 9999 : 7))
  const minCashDate = (() => { const d = new Date(); d.setDate(d.getDate() - Math.max(0, maxCashViewDays - 1)); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })()
  const visibleRecords = maxCashViewDays >= 9999 ? records : records.filter((r) => r.check_date >= minCashDate)

  function openDayModal(rec, preferredShift) {
    const targetRec = rec || { id: '', check_date: today, shifts: {} }
    const s = preferredShift || SHIFTS.find((k) => !targetRec?.shifts?.[k]) || '早上'
    setActiveRec(targetRec); setActiveShift(s); setEditingShift(false); setErr('')
    setActiveField('cash'); setFreshField(true); setVals(getDefaultVals(targetRec, s))
  }

  function switchShift(s) {
    setActiveShift(s); setEditingShift(false); setErr('')
    setActiveField('cash'); setFreshField(true); setVals(getDefaultVals(activeRec, s))
  }

  function handlePadKey(k) {
    if (k === 'Enter') {
      const idx = ENTER_ORDER.indexOf(activeField)
      if (idx >= 0 && idx < ENTER_ORDER.length - 1) {
        setActiveField(ENTER_ORDER[idx + 1])
        setFreshField(true)
      } else if (round1(vals.bank) > 0) {
        nameRef.current?.focus()
      }
      return
    }
    setVals((prev) => {
      const cur = String(prev[activeField] ?? '')
      if (k === '⌫') { setFreshField(false); return { ...prev, [activeField]: cur.length > 1 ? cur.slice(0, -1) : '0' } }
      if (freshField) { setFreshField(false); return { ...prev, [activeField]: k } }
      return { ...prev, [activeField]: cur === '0' ? k : (cur + k).slice(0, 8) }
    })
  }

  async function handleSaveShift(e) {
    e.preventDefault(); setErr('')
    const existingData = activeRec?.shifts?.[activeShift]
    const isSelfShift = Boolean(existingData && ((existingData.recorderId && existingData.recorderId === user?.id) || (user?.name && existingData.recorderName === user.name)))
    const canEditThisShift = Boolean(perms.cashEdit || (isSelfShift && isWithin3Days(activeRec?.check_date)))
    if (existingData && !canEditThisShift) return setErr('此時段已驗證完成，需更高權限才能修改')
    if (!activeRec?.id && today !== getLocalToday()) return setErr('僅限新增當日盤點')

    const hasBank = round1(vals.bank) > 0
    if (hasBank) {
      if (!vals.bankName.trim()) return setErr('請填寫匯款資訊的姓名')
      if (!vals.bankPhone.trim()) return setErr('請填寫匯款資訊的電話')
      if (!vals.bankAddress.trim()) return setErr('請填寫匯款資訊的地址')
    }

    const currentTotal = sumShift(vals)
    const idx = SHIFTS.indexOf(activeShift)
    for (let i = 0; i < idx; i++) {
      const prevShift = SHIFTS[i]
      if (activeRec?.shifts?.[prevShift]) {
        const prevTotal = sumShift(activeRec.shifts[prevShift])
        if (currentTotal < prevTotal) return setErr(`${activeShift}盤點總額（${currentTotal}）不可低於${prevShift}盤點（${prevTotal}）`)
      }
    }
    for (let i = idx + 1; i < SHIFTS.length; i++) {
      const nextShift = SHIFTS[i]
      if (activeRec?.shifts?.[nextShift]) {
        const nextTotal = sumShift(activeRec.shifts[nextShift])
        if (currentTotal > nextTotal) return setErr(`${activeShift}盤點總額（${currentTotal}）不可高於${nextShift}盤點（${nextTotal}）`)
      }
    }

    const shiftData = {
      revenue: calcRevenue(vals), cash: round1(vals.cash), line: round1(vals.line),
      uber: round1(vals.uber), panda: round1(vals.panda), bank: round1(vals.bank),
      bankName: hasBank ? vals.bankName.trim() : '',
      bankPhone: hasBank ? vals.bankPhone.trim() : '',
      bankAddress: hasBank ? vals.bankAddress.trim() : '',
      recorderId: user?.id || '', recorderName: user?.name || '同仁',
    }
    const nextShifts = { ...(activeRec?.shifts || {}), [activeShift]: shiftData }

    if (!activeRec?.id) {
      const row = { id: crypto.randomUUID(), check_date: today, shifts: nextShifts }
      const { error } = await supabase.from('cash_checks').insert(row)
      if (error) return setErr('儲存失敗：' + error.message)
      setRecords((prev) => [row, ...prev]); setActiveRec(row)
    } else {
      const { error } = await supabase.from('cash_checks').update({ shifts: nextShifts }).eq('id', activeRec.id)
      if (error) return setErr('更新失敗：' + error.message)
      const updated = { ...activeRec, shifts: nextShifts }
      setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r))); setActiveRec(updated)
    }
    setEditingShift(false)
  }

  function exportCashCsv() {
    if (visibleRecords.length === 0) return;
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['盤點日期', '時段', '自動營業額', '現金盤點', 'LINE Pay', 'Uber Eats', 'Foodpanda', '匯款金額', '匯款姓名', '匯款電話', '匯款地址', '盤點人'];
    const rows = [];
    for (const r of visibleRecords) {
      for (const s of SHIFTS) {
        const d = r.shifts?.[s];
        if (!d) continue;
        rows.push([
          r.check_date, s, calcRevenue(d), d.cash || 0, d.line || 0, d.uber || 0, d.panda || 0,
          d.bank || 0, d.bankName || '', d.bankPhone || '', d.bankAddress || '', d.recorderName || ''
        ]);
      }
    }
    if (rows.length === 0) return;
    const csv = '\uFEFF' + [header, ...rows].map((row) => row.map(esc).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `現金盤點_${today}.csv` });
    a.click(); URL.revokeObjectURL(url);
  }

  async function confirmDeleteDay() {
    if (!deleteTarget) return
    await supabase.from('cash_checks').delete().eq('id', deleteTarget.id)
    setRecords((prev) => prev.filter((r) => r.id !== deleteTarget.id))
    setDeleteTarget(null); setActiveRec(null)
  }

  const currentShiftData = activeRec?.shifts?.[activeShift] || null
  const showForm = Boolean(activeRec) && (!currentShiftData || editingShift)
  const isSelfCurrent = Boolean(currentShiftData && ((currentShiftData.recorderId && currentShiftData.recorderId === user?.id) || (user?.name && currentShiftData.recorderName === user.name)))
  const canEditCurrent = Boolean(perms.cashEdit || (isSelfCurrent && isWithin3Days(activeRec?.check_date)))
  const showBankDetail = round1(vals.bank) > 0
  const autoRev = calcRevenue(vals)

  return (
    <WindowPanel title="現金盤點" fixedHeight right={perms.exportCsv ? <RoMiniBtn disabled={visibleRecords.length === 0} onClick={exportCashCsv} className="!min-h-6 !min-w-[3.75rem] px-2">匯出</RoMiniBtn> : null}>
      <RoSheet className="flex min-h-0 flex-1 flex-col p-2">
        <RoScrollBox maxHeight="flex-1"><div className="space-y-1.5">
          {loading ? (
            <div className="flex h-44 items-center justify-center text-xs text-stone-400">載入盤點紀錄中...</div>
          ) : visibleRecords.length === 0 ? (
            <div className="flex h-44 items-center justify-center text-xs text-stone-400">尚無盤點紀錄，請點擊右下角「新增盤點」建立</div>
          ) : (
            visibleRecords.map((r) => {
              const doneShifts = SHIFTS.filter((k) => Boolean(r.shifts?.[k]));
              const isToday = r.check_date === today;
              const allDone = doneShifts.length === 3;
              return (
                <RoQuestRow
                  key={r.id}
                  badge={`${doneShifts.length}/3`}
                  title={`${r.check_date}${isToday ? '（今日任務）' : ''}`}
                  sub={`已完成：${doneShifts.join('・') || '尚未盤點'}`}
                  checked={allDone}
                  active={isToday}
                  rightMeta={<MoneyText amount={getEveningTotal(r.shifts)} className="text-xs font-bold text-[#1f2b40]" />}
                  onClick={() => openDayModal(r)}
                />
              );
            })
          )}
        </div></RoScrollBox>
      </RoSheet>

      <div className="flex items-center justify-between gap-2 border-t border-[#c5d1e6] pt-2">
        <div className="flex items-center gap-1.5 text-xs">
          <span className="rounded-[2px] border border-[#5c78a8] bg-gradient-to-b from-[#b7cef5] to-[#7fa4e0] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#1f2b40]">
            {visibleRecords.length}日
          </span>
          <span className="font-medium text-stone-600">晚盤合計</span>
          <MoneyText amount={visibleRecords.reduce((s, r) => s + getEveningTotal(r.shifts), 0)} className="font-semibold text-[#1f2b40]" />
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openDayModal(todayRec)}
            className="min-h-7 min-w-[4.75rem] rounded-[3px] border border-[#4a6ba3] bg-gradient-to-b from-[#f4f8ff] via-[#dce8fc] to-[#b8cef5] px-2 text-xs font-semibold text-[#1f2b40] shadow-[inset_0_1px_0_#ffffff]"
          >
            {todayRec ? '今日盤點' : '新增盤點'}
          </button>
        </div>
      </div>

      <Modal open={Boolean(activeRec)} hideClose={editingShift} title={activeRec ? `${activeRec.check_date} 現金盤點` : '今日現金盤點'} onClose={() => setActiveRec(null)}>
        {activeRec ? (
          <div className="space-y-2.5 text-sm text-stone-700">
            <div className="-mx-4 -mt-3 border-b border-[#7083a6] bg-gradient-to-b from-[#eef3fc] to-[#d9e3f5] px-2 pt-1.5">
              <RoTabs
                active={activeShift}
                onChange={(s) => switchShift(s)}
                tabs={SHIFTS.map((s) => ({
                  value: s,
                  label: activeRec.shifts?.[s] ? `${s} ✓` : s,
                }))}
              />
            </div>

            {showForm ? (
              <form onSubmit={handleSaveShift} className="space-y-2">
                <div className="grid grid-cols-2 gap-1.5">
                  {EDIT_FIELDS.map(([k, label]) => {
                    if (k === 'revenue') {
                      return (
                        <div key={k} className="flex h-9 w-full items-center justify-between gap-1 rounded-[2px] border border-dashed border-[#8d9cb8] bg-[#f4f7fd] px-2 text-xs">
                          <span className="shrink-0 font-medium text-stone-500">{label}</span>
                          <span className="truncate font-semibold tabular-nums text-[#1f2b40]">{autoRev}</span>
                        </div>
                      )
                    }
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => { setActiveField(k); setFreshField(true) }}
                        className={`flex h-9 w-full items-center justify-between gap-1 rounded-[2px] border px-2 text-xs transition-colors ${activeField === k ? 'border-[#5574a8] bg-gradient-to-b from-[#e8f0fc] via-[#cfe0fa] to-[#b7cef5] shadow-[inset_0_1px_0_#ffffff]' : 'border-[#7083a6] bg-white'}`}
                      >
                        <span className="shrink-0 font-medium text-[#1f2b40]">{label}</span>
                        <span className="truncate font-semibold tabular-nums text-[#1f2b40]">{vals[k] || '0'}</span>
                      </button>
                    )
                  })}
                </div>

                {showBankDetail ? (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-[#1f2b40]">匯款資訊（必填）</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="flex h-9 items-center gap-1.5 rounded-[2px] border border-[#8d9cb8] bg-[#f8faff] px-2 text-xs">
                        <span className="shrink-0 font-medium text-[#1f2b40]">姓名</span>
                        <input ref={nameRef} type="text" value={vals.bankName} onChange={(e) => setVals((p) => ({ ...p, bankName: e.target.value }))} placeholder="必填" className="min-w-0 flex-1 bg-transparent text-right font-semibold text-[#1f2b40] focus:outline-none" />
                      </div>
                      <div className="flex h-9 items-center gap-1.5 rounded-[2px] border border-[#8d9cb8] bg-[#f8faff] px-2 text-xs">
                        <span className="shrink-0 font-medium text-[#1f2b40]">電話</span>
                        <input type="tel" value={vals.bankPhone} onChange={(e) => setVals((p) => ({ ...p, bankPhone: e.target.value }))} placeholder="必填" className="min-w-0 flex-1 bg-transparent text-right font-semibold tabular-nums text-[#1f2b40] focus:outline-none" />
                      </div>
                    </div>
                    <div className="flex h-9 items-center gap-1.5 rounded-[2px] border border-[#8d9cb8] bg-[#f8faff] px-2 text-xs">
                      <span className="shrink-0 font-medium text-[#1f2b40]">地址</span>
                      <input type="text" value={vals.bankAddress} onChange={(e) => setVals((p) => ({ ...p, bankAddress: e.target.value }))} placeholder="必填" className="min-w-0 flex-1 bg-transparent text-right font-semibold text-[#1f2b40] focus:outline-none" />
                    </div>
                  </div>
                ) : null}

                <NumPad onKey={handlePadKey} />
                {err ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-1.5 text-xs text-red-700">{err}</p> : null}
                <div className="flex items-center justify-between border-t border-[#c5d1e6] pt-2">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-stone-500">晚上總額</span>
                    <MoneyText amount={getEveningTotal(activeRec.shifts)} className="font-bold text-[#1f2b40]" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {editingShift ? <RoMiniBtn onClick={() => setEditingShift(false)}>取消</RoMiniBtn> : perms.cashDel && activeRec?.id ? <RoMiniBtn onClick={() => setDeleteTarget(activeRec)} className="text-red-700">刪除整日</RoMiniBtn> : null}
                    <RoMiniBtn type="submit" className="border-[#4a6ba3] font-semibold">{editingShift ? '儲存修改' : `送出${activeShift}`}</RoMiniBtn>
                  </div>
                </div>
              </form>
            ) : (
              <RoWatermarkPanel bannerTitle={`${activeShift}盤點結算報告`}>
                <RoSectionDot title="盤點明細" right={<span className="text-[11px] text-stone-500">盤點人：{currentShiftData.recorderName}</span>} />
                <div className="grid grid-cols-2 gap-1.5">
                  {EDIT_FIELDS.map(([k, label]) => (
                    <div key={k} className="flex items-center justify-between gap-1 rounded-[2px] border border-[#c5d1e6] bg-white/85 px-2 py-1.5 text-xs">
                      <span className="shrink-0 text-stone-500">{label}</span>
                      <MoneyText amount={k === 'revenue' ? calcRevenue(currentShiftData) : (currentShiftData[k] || 0)} className="font-semibold text-stone-900" />
                    </div>
                  ))}
                </div>
                {round1(currentShiftData.bank) > 0 && (currentShiftData.bankName || currentShiftData.bankPhone || currentShiftData.bankAddress || currentShiftData.bankContact || currentShiftData.note) ? (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-[#1f2b40]">匯款資訊</p>
                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      <div className="flex items-center justify-between gap-1 rounded-[2px] border border-stone-200 bg-stone-50 px-2 py-1.5">
                        <span className="shrink-0 text-stone-500">姓名</span>
                        <span className="truncate font-semibold text-stone-900">{currentShiftData.bankName || currentShiftData.bankContact || currentShiftData.note || '未填'}</span>
                      </div>
                      <div className="flex items-center justify-between gap-1 rounded-[2px] border border-stone-200 bg-stone-50 px-2 py-1.5">
                        <span className="shrink-0 text-stone-500">電話</span>
                        <span className="truncate font-semibold tabular-nums text-stone-900">{currentShiftData.bankPhone || '未填'}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-1 rounded-[2px] border border-stone-200 bg-stone-50 px-2 py-1.5 text-xs">
                      <span className="shrink-0 text-stone-500">地址</span>
                      <span className="truncate font-semibold text-stone-900">{currentShiftData.bankAddress || '未填'}</span>
                    </div>
                  </div>
                ) : null}
                <div className="flex items-baseline justify-between border-t border-stone-200 pt-1.5">
                  <span className="text-xs text-stone-500">{activeShift}盤點人：{currentShiftData.recorderName}</span>
                  <MoneyText amount={sumShift(currentShiftData)} className="text-base font-semibold text-stone-900" />
                </div>
                {canEditCurrent ? <Button type="button" variant="secondary" onClick={() => setEditingShift(true)} className="w-full">編輯</Button> : null}
              </RoWatermarkPanel>
            )}

            {!showForm ? (
              <div className="flex items-center justify-between border-t border-[#c5d1e6] pt-2">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-stone-500">晚上總額</span>
                  <MoneyText amount={getEveningTotal(activeRec.shifts)} className="font-bold text-[#1f2b40]" />
                </div>
                {perms.cashDel && activeRec?.id ? <RoMiniBtn onClick={() => setDeleteTarget(activeRec)} className="text-red-700">刪除整日</RoMiniBtn> : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>

      <Modal open={Boolean(deleteTarget)} title="確認刪除盤點" onClose={() => setDeleteTarget(null)}>
        <div className="space-y-3 text-sm text-stone-700">
          <p>確定要刪除 <span className="font-semibold text-stone-900">{deleteTarget?.check_date}</span> 的整日現金盤點紀錄嗎？</p>
          <Button type="button" onClick={confirmDeleteDay} className="w-full text-red-200">確認刪除</Button>
        </div>
      </Modal>
    </WindowPanel>
  )
}
