import { useEffect, useState } from 'react'
import { supabase } from '../storage/supabase'
import { Button, Modal, MoneyText, NumPad, WindowPanel } from '../ui'

const SHIFTS = ['早上', '中午', '晚上']
function getDefaultVals(rec, shiftName) {
  const existing = rec?.shifts?.[shiftName]
  if (existing) {
    return {
      cash: String(existing.cash ?? 0),
      line: String(existing.line ?? 0),
      uber: String(existing.uber ?? 0),
      panda: String(existing.panda ?? 0),
      bank: String(existing.bank ?? 0),
      note: existing.note || "",
    }
  }
  const idx = SHIFTS.indexOf(shiftName)
  for (let i = idx - 1; i >= 0; i--) {
    const prev = rec?.shifts?.[SHIFTS[i]]
    if (prev) {
      return {
        cash: String(prev.cash ?? 0),
        line: String(prev.line ?? 0),
        uber: String(prev.uber ?? 0),
        panda: String(prev.panda ?? 0),
        bank: String(prev.bank ?? 0),
        note: "",
      }
    }
  }
  return { cash: "10000", line: "0", uber: "0", panda: "0", bank: "0", note: "" }
}
const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10
const sumShift = (s) => (!s ? 0 : round1((Number(s.cash) || 0) + (Number(s.line) || 0) + (Number(s.uber) || 0) + (Number(s.panda) || 0) + (Number(s.bank) || 0)))
const getLatestTotal = (shifts = {}) => {
  for (let i = SHIFTS.length - 1; i >= 0; i--) {
    if (shifts[SHIFTS[i]]) return sumShift(shifts[SHIFTS[i]])
  }
  return 0
}

function getLocalToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function CashCheckView({ user, isOwner = false }) {
  const today = getLocalToday()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeRec, setActiveRec] = useState(null)
  const [activeShift, setActiveShift] = useState('早上')
  const [editingShift, setEditingShift] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [vals, setVals] = useState({ cash: '', line: '', uber: '', panda: '', bank: '', note: '' })
  const [err, setErr] = useState('')
  const [activeField, setActiveField] = useState('cash')
  const [freshField, setFreshField] = useState(true)

  useEffect(() => {
    if (!supabase) return setLoading(false)
    supabase.from('cash_checks').select('*').order('check_date', { ascending: false }).then(({ data }) => {
      if (data) setRecords(data)
      setLoading(false)
    })
  }, [])

  const todayRec = records.find((r) => r.check_date === today) || null

  function openDayModal(rec, preferredShift) {
    const targetRec = rec || { id: "", check_date: today, shifts: {} }
    const s = preferredShift || SHIFTS.find((k) => !targetRec?.shifts?.[k]) || '早上'
    setActiveRec(targetRec)
    setActiveShift(s)
    setEditingShift(false)
    setErr('')
    setActiveField('cash')
    setFreshField(true)
    setVals(getDefaultVals(targetRec, s))
  }

  function switchShift(s) {
    setActiveShift(s)
    setEditingShift(false)
    setErr('')
    setActiveField('cash')
    setFreshField(true)
    setVals(getDefaultVals(activeRec, s))
  }

  async function handleSaveShift(e) {
    e.preventDefault()
    setErr('')
    const isNewEntry = !activeRec?.shifts?.[activeShift]
    if (!isNewEntry && !isOwner) return setErr('此時段已驗證完成，需店長權限才能修改')
    if (!activeRec?.id && today !== getLocalToday()) return setErr('僅限新增當日盤點')

    const currentTotal = round1(round1(vals.cash) + round1(vals.line) + round1(vals.uber) + round1(vals.panda) + round1(vals.bank))
    const idx = SHIFTS.indexOf(activeShift)
    for (let i = 0; i < idx; i++) {
      const prevShift = SHIFTS[i]
      if (activeRec?.shifts?.[prevShift]) {
        const prevTotal = sumShift(activeRec.shifts[prevShift])
        if (currentTotal < prevTotal) {
          return setErr(`${activeShift}盤點總額（${currentTotal}）不可低於${prevShift}盤點（${prevTotal}）`)
        }
      }
    }
    for (let i = idx + 1; i < SHIFTS.length; i++) {
      const nextShift = SHIFTS[i]
      if (activeRec?.shifts?.[nextShift]) {
        const nextTotal = sumShift(activeRec.shifts[nextShift])
        if (currentTotal > nextTotal) {
          return setErr(`${activeShift}盤點總額（${currentTotal}）不可高於${nextShift}盤點（${nextTotal}）`)
        }
      }
    }

    const shiftData = {
      cash: round1(vals.cash),
      line: round1(vals.line),
      uber: round1(vals.uber),
      panda: round1(vals.panda),
      bank: round1(vals.bank),
      note: vals.note.trim(),
      recorderName: user?.name || '同仁',
    }
    const nextShifts = { ...(activeRec?.shifts || {}), [activeShift]: shiftData }

    if (!activeRec?.id) {
      const row = { id: crypto.randomUUID(), check_date: today, shifts: nextShifts }
      const { error } = await supabase.from('cash_checks').insert(row)
      if (error) return setErr('儲存失敗：' + error.message)
      setRecords((prev) => [row, ...prev])
      setActiveRec(row)
    } else {
      const { error } = await supabase.from('cash_checks').update({ shifts: nextShifts }).eq('id', activeRec.id)
      if (error) return setErr('更新失敗：' + error.message)
      const updated = { ...activeRec, shifts: nextShifts }
      setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
      setActiveRec(updated)
    }
    setEditingShift(false)
  }

  async function confirmDeleteDay() {
    if (!deleteTarget) return
    await supabase.from('cash_checks').delete().eq('id', deleteTarget.id)
    setRecords((prev) => prev.filter((r) => r.id !== deleteTarget.id))
    setDeleteTarget(null)
    setActiveRec(null)
  }

  function handlePadKey(k) {
    setVals((prev) => {
      const cur = String(prev[activeField] ?? "")
      if (k === "C") {
        setFreshField(true)
        return { ...prev, [activeField]: "0" }
      }
      if (k === "⌫") {
        setFreshField(false)
        const next = cur.length > 1 ? cur.slice(0, -1) : "0"
        return { ...prev, [activeField]: next }
      }
      if (freshField) {
        setFreshField(false)
        return { ...prev, [activeField]: k }
      }
      const next = cur === "0" ? k : (cur + k).slice(0, 8)
      return { ...prev, [activeField]: next }
    })
  }
  const currentShiftData = activeRec?.shifts?.[activeShift] || null
  const showForm = Boolean(activeRec) && (!currentShiftData || editingShift)

  return (
    <WindowPanel
      title="現金盤點"
      right={
        <Button type="button" onClick={() => openDayModal(todayRec)} className="px-2.5">
          {todayRec ? '今日盤點' : '新增今日盤點'}
        </Button>
      }
    >
      {loading ? (
        <p className="text-sm text-stone-500">載入盤點紀錄中...</p>
      ) : records.length === 0 ? (
        <p className="text-sm text-stone-500">尚無盤點紀錄，請點擊右上角新增今日盤點</p>
      ) : (
        <div className="space-y-2">
          {records.map((r) => {
            const doneCount = SHIFTS.filter((k) => Boolean(r.shifts?.[k])).length
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => openDayModal(r)}
                className="flex min-h-11 w-full items-center justify-between gap-2 rounded-[2px] border border-[#8d9cb8] px-3 py-2 text-left active:bg-[#eef3fc]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-stone-900">{r.check_date}{r.check_date === today ? '（今日）' : ''}</p>
                  <p className="text-xs text-stone-500">已完成 {doneCount} / 3 時段（{SHIFTS.filter((k) => r.shifts?.[k]).join('、') || '無'}）</p>
                </div>
                <MoneyText amount={getLatestTotal(r.shifts)} className="shrink-0 text-sm font-semibold text-stone-900" />
              </button>
            )
          })}
        </div>
      )}

      <Modal
        open={Boolean(activeRec)}
        hideClose={editingShift}
        title={activeRec ? `${activeRec.check_date} 現金盤點` : '今日現金盤點'}
        onClose={() => setActiveRec(null)}
      >
        {activeRec ? (
          <div className="space-y-3 text-sm text-stone-700">
            <div className="grid grid-cols-3 gap-1.5">
              {SHIFTS.map((s) => {
                const done = Boolean(activeRec.shifts?.[s])
                const active = activeShift === s
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => switchShift(s)}
                    className={`h-10 rounded-[2px] border text-xs font-medium ${active ? 'border-[#2b3f66] bg-[#3f5a8c] text-white' : 'border-[#8d9cb8] bg-[#f8faff] text-[#24324d]'}`}
                  >
                    {s}{done ? ' ✓' : ''}
                  </button>
                )
              })}
            </div>

            {showForm ? (
              <form onSubmit={handleSaveShift} className="space-y-2.5">
                <div className="space-y-1.5">
                  {[
                    ["cash", "收銀機現金"],
                    ["line", "Line Pay"],
                    ["uber", "Uber Eats"],
                    ["panda", "Foodpanda"],
                    ["bank", "匯款金額"],
                  ].map(([k, label]) => {
                    const focused = activeField === k
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => { setActiveField(k); setFreshField(true) }}
                        className={`flex h-9 w-full items-center justify-between rounded-[2px] border px-2.5 text-sm ${focused ? "border-[#2b3f66] bg-[#eef3fc] ring-1 ring-[#3f5a8c]" : "border-[#8d9cb8] bg-[#f8faff]"}`}
                      >
                        <span className="font-medium text-[#1f2b40]">{label}</span>
                        <span className="font-semibold tabular-nums text-[#1f2b40]">{vals[k] || "0"}</span>
                      </button>
                    )
                  })}
                </div>
                <NumPad onKey={handlePadKey} />
                <input type="text" value={vals.note} onChange={setV('note')} placeholder="備註（選填）" className="h-10 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-2.5 text-sm text-[#1f2b40]" />
                {err ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-xs text-red-700">{err}</p> : null}
                <div className={editingShift ? 'grid grid-cols-2 gap-2' : ''}>
                  {editingShift ? <Button type="button" variant="secondary" onClick={() => setEditingShift(false)}>取消</Button> : null}
                  <Button type="submit" className="w-full">{editingShift ? '儲存修改' : `送出${activeShift}盤點`}</Button>
                </div>
              </form>
            ) : (
              <div className="space-y-2.5">
                <div className="divide-y divide-stone-100 rounded-[2px] border border-stone-200 bg-stone-50 px-3">
                  <div className="flex justify-between py-2"><span>收銀機現金</span><MoneyText amount={currentShiftData.cash} className="font-semibold text-stone-900" /></div>
                  <div className="flex justify-between py-2"><span>Line Pay</span><MoneyText amount={currentShiftData.line} className="font-semibold text-stone-900" /></div>
                  <div className="flex justify-between py-2"><span>Uber Eats</span><MoneyText amount={currentShiftData.uber} className="font-semibold text-stone-900" /></div>
                  <div className="flex justify-between py-2"><span>Foodpanda</span><MoneyText amount={currentShiftData.panda} className="font-semibold text-stone-900" /></div>
                  <div className="flex justify-between py-2"><span>匯款</span><MoneyText amount={currentShiftData.bank} className="font-semibold text-stone-900" /></div>
                </div>
                {currentShiftData.note ? <p className="text-xs text-stone-500">備註：{currentShiftData.note}</p> : null}
                <div className="flex items-baseline justify-between border-t border-stone-200 pt-2">
                  <span className="text-xs text-stone-500">{activeShift}盤點人：{currentShiftData.recorderName}</span>
                  <MoneyText amount={sumShift(currentShiftData)} className="text-base font-semibold text-stone-900" />
                </div>
                {isOwner ? (
                  <Button type="button" variant="secondary" onClick={() => setEditingShift(true)} className="w-full">編輯</Button>
                ) : null}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-stone-200 pt-2.5">
              <span className="text-xs font-medium text-stone-500">當日最終盤點總額</span>
              <MoneyText amount={getLatestTotal(activeRec.shifts)} className="text-base font-bold text-[#1f2b40]" />
            </div>
            {isOwner ? (
              <Button type="button" variant="secondary" onClick={() => setDeleteTarget(activeRec)} className="w-full text-red-700">刪除整日盤點</Button>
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
