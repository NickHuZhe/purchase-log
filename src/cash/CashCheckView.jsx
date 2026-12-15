import { useEffect, useState } from 'react'
import { supabase } from '../storage/supabase'
import { Button, Modal, MoneyText, NumberInput, WindowPanel } from '../ui'

const SHIFTS = ['早上', '中午', '晚上']
const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10
const sumRow = (r) => round1((Number(r.cash_amount) || 0) + (Number(r.line_pay) || 0) + (Number(r.uber_eats) || 0) + (Number(r.foodpanda) || 0) + (Number(r.transfer_amount) || 0))

function getLocalToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function CashCheckView({ user, isOwner = false }) {
  const today = getLocalToday()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [dateFilter, setDateFilter] = useState(today)
  const [addOpen, setAddOpen] = useState(false)
  const [detailTarget, setDetailTarget] = useState(null)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const [formDate, setFormDate] = useState(today)
  const [shift, setShift] = useState('早上')
  const [vals, setVals] = useState({ cash: '', line: '', uber: '', panda: '', bank: '', note: '' })
  const [err, setErr] = useState('')

  useEffect(() => {
    if (!supabase) return setLoading(false)
    supabase.from('cash_checks').select('*').order('check_date', { ascending: false }).order('created_at', { ascending: false }).then(({ data }) => {
      if (data) setRecords(data)
      setLoading(false)
    })
  }, [])

  function openAdd() {
    const taken = records.filter((r) => r.check_date === today).map((r) => r.shift)
    const nextShift = SHIFTS.find((s) => !taken.includes(s)) || '早上'
    setFormDate(today)
    setShift(nextShift)
    setVals({ cash: '', line: '', uber: '', panda: '', bank: '', note: '' })
    setErr('')
    setAddOpen(true)
  }

  async function handleCreate(e) {
    e.preventDefault()
    setErr('')
    if (!formDate) return setErr('請選擇盤點日期')
    if (records.some((r) => r.check_date === formDate && r.shift === shift)) {
      return setErr(`${formDate} 的「${shift}」已經盤點過了，每日每個時段僅限一筆`)
    }
    const row = {
      id: crypto.randomUUID(),
      check_date: formDate,
      shift,
      cash_amount: round1(vals.cash),
      line_pay: round1(vals.line),
      uber_eats: round1(vals.uber),
      foodpanda: round1(vals.panda),
      transfer_amount: round1(vals.bank),
      note: vals.note.trim(),
      recorder_id: user?.id || '',
      recorder_name: user?.name || '同仁',
    }
    const { error } = await supabase.from('cash_checks').insert(row)
    if (error) {
      if (error.code === '23505') return setErr(`${formDate} 的「${shift}」已經盤點過了`)
      return setErr('新增失敗：' + error.message)
    }
    setRecords((prev) => [row, ...prev])
    setDateFilter(formDate)
    setAddOpen(false)
  }

  function startEdit(r) {
    setEditTarget(r)
    setVals({
      cash: String(r.cash_amount || 0),
      line: String(r.line_pay || 0),
      uber: String(r.uber_eats || 0),
      panda: String(r.foodpanda || 0),
      bank: String(r.transfer_amount || 0),
      note: r.note || '',
    })
    setErr('')
  }

  async function handleSaveEdit(e) {
    e.preventDefault()
    if (!editTarget) return
    const patch = {
      cash_amount: round1(vals.cash),
      line_pay: round1(vals.line),
      uber_eats: round1(vals.uber),
      foodpanda: round1(vals.panda),
      transfer_amount: round1(vals.bank),
      note: vals.note.trim(),
    }
    const { error } = await supabase.from('cash_checks').update(patch).eq('id', editTarget.id)
    if (error) return setErr('更新失敗：' + error.message)
    const updated = { ...editTarget, ...patch }
    setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
    setDetailTarget(updated)
    setEditTarget(null)
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    const id = deleteTarget.id
    await supabase.from('cash_checks').delete().eq('id', id)
    setRecords((prev) => prev.filter((r) => r.id !== id))
    setDeleteTarget(null)
    setDetailTarget(null)
  }
  const dayRecords = records.filter((r) => !dateFilter || r.check_date === dateFilter).sort((a, b) => SHIFTS.indexOf(a.shift) - SHIFTS.indexOf(b.shift))
  const dayTotal = round1(dayRecords.reduce((s, r) => s + sumRow(r), 0))
  const setV = (k) => (e) => setVals((p) => ({ ...p, [k]: e.target.value }))

  return (
    <WindowPanel title="現金盤點" right={<Button type="button" onClick={openAdd} className="px-2.5">新增盤點</Button>}>
      <div className="flex items-center justify-between gap-2">
        <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="h-10 rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-2.5 text-sm text-[#1f2b40]" />
        <div className="text-right"><p className="text-[11px] text-stone-500">當日盤點合計</p><MoneyText amount={dayTotal} className="text-sm font-semibold text-[#1f2b40]" /></div>
      </div>
      {loading ? <p className="text-sm text-stone-500">載入盤點紀錄中...</p> : dayRecords.length === 0 ? <p className="text-sm text-stone-500">這一天尚未有盤點紀錄</p> : (
        <div className="space-y-2">
          {dayRecords.map((r) => (
            <button key={r.id} type="button" onClick={() => setDetailTarget(r)} className="flex min-h-11 w-full items-center justify-between gap-2 rounded-[2px] border border-[#8d9cb8] px-3 py-2 text-left active:bg-[#eef3fc]">
              <div className="min-w-0"><p className="text-sm font-semibold text-stone-900">{r.shift}盤點</p><p className="text-xs text-stone-500">{r.check_date} · {r.recorder_name}</p></div>
              <MoneyText amount={sumRow(r)} className="shrink-0 text-sm font-semibold text-stone-900" />
            </button>
          ))}
        </div>
      )}
      <Modal open={addOpen} title="新增現金盤點" onClose={() => setAddOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} className="h-10 rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-2 text-sm text-[#1f2b40]" />
            <div className="grid grid-cols-3 gap-1">
              {SHIFTS.map((s) => {
                const done = records.some((r) => r.check_date === formDate && r.shift === s)
                return <button key={s} type="button" disabled={done} onClick={() => setShift(s)} className={`h-10 rounded-[2px] border text-xs font-medium ${shift === s && !done ? "border-[#2b3f66] bg-[#3f5a8c] text-white" : "border-[#8d9cb8] bg-[#f8faff] text-[#24324d]"} disabled:opacity-35`}>{s}</button>
              })}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <NumberInput decimal value={vals.cash} onChange={setV("cash")} placeholder="收銀機現金" />
            <NumberInput decimal value={vals.line} onChange={setV("line")} placeholder="Line Pay" />
            <NumberInput decimal value={vals.uber} onChange={setV("uber")} placeholder="Uber Eats" />
            <NumberInput decimal value={vals.panda} onChange={setV("panda")} placeholder="Foodpanda" />
          </div>
          <NumberInput decimal value={vals.bank} onChange={setV("bank")} placeholder="匯款金額" />
          <input type="text" value={vals.note} onChange={setV("note")} placeholder="備註（選填）" className="h-10 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-2.5 text-sm text-[#1f2b40]" />
          {err ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-xs text-red-700">{err}</p> : null}
          <Button type="submit" className="w-full">送出盤點</Button>
        </form>
      </Modal>

      <Modal open={Boolean(detailTarget) && !editTarget} title={detailTarget ? `${detailTarget.check_date} · ${detailTarget.shift}盤點` : '盤點明細'} onClose={() => setDetailTarget(null)}>
        {detailTarget ? (
          <div className="space-y-2.5 text-sm text-stone-700">
            <div className="divide-y divide-stone-100 rounded-[2px] border border-stone-200 bg-stone-50 px-3">
              <div className="flex justify-between py-2"><span>收銀機現金</span><MoneyText amount={detailTarget.cash_amount} className="font-semibold text-stone-900" /></div>
              <div className="flex justify-between py-2"><span>Line Pay</span><MoneyText amount={detailTarget.line_pay} className="font-semibold text-stone-900" /></div>
              <div className="flex justify-between py-2"><span>Uber Eats</span><MoneyText amount={detailTarget.uber_eats} className="font-semibold text-stone-900" /></div>
              <div className="flex justify-between py-2"><span>Foodpanda</span><MoneyText amount={detailTarget.foodpanda} className="font-semibold text-stone-900" /></div>
              <div className="flex justify-between py-2"><span>匯款</span><MoneyText amount={detailTarget.transfer_amount} className="font-semibold text-stone-900" /></div>
            </div>
            {detailTarget.note ? <p className="text-xs text-stone-500">備註：{detailTarget.note}</p> : null}
            <div className="flex items-baseline justify-between border-t border-stone-200 pt-2">
              <span className="text-xs text-stone-500">盤點人：{detailTarget.recorder_name}</span>
              <MoneyText amount={sumRow(detailTarget)} className="text-base font-semibold text-stone-900" />
            </div>
            {isOwner ? (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button type="button" variant="secondary" onClick={() => startEdit(detailTarget)}>編輯</Button>
                <Button type="button" variant="secondary" onClick={() => setDeleteTarget(detailTarget)} className="text-red-700">刪除</Button>
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>

      <Modal open={Boolean(editTarget)} title="編輯現金盤點" onClose={() => setEditTarget(null)}>
        <form onSubmit={handleSaveEdit} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <NumberInput decimal value={vals.cash} onChange={setV('cash')} placeholder="收銀機現金" />
            <NumberInput decimal value={vals.line} onChange={setV('line')} placeholder="Line Pay" />
            <NumberInput decimal value={vals.uber} onChange={setV('uber')} placeholder="Uber Eats" />
            <NumberInput decimal value={vals.panda} onChange={setV('panda')} placeholder="Foodpanda" />
          </div>
          <NumberInput decimal value={vals.bank} onChange={setV('bank')} placeholder="匯款金額" />
          <input type="text" value={vals.note} onChange={setV('note')} placeholder="備註（選填）" className="h-10 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-2.5 text-sm text-[#1f2b40]" />
          {err ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-xs text-red-700">{err}</p> : null}
          <Button type="submit" className="w-full">儲存修改</Button>
        </form>
      </Modal>

      <Modal open={Boolean(deleteTarget)} title="確認刪除盤點" onClose={() => setDeleteTarget(null)}>
        <div className="space-y-3 text-sm text-stone-700">
          <p>確定要刪除 <span className="font-semibold text-stone-900">{deleteTarget?.check_date} {deleteTarget?.shift}盤點</span> 嗎？</p>
          <Button type="button" onClick={confirmDelete} className="w-full text-red-200">確認刪除</Button>
        </div>
      </Modal>
    </WindowPanel>
  )
}
