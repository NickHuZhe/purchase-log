import { useState } from 'react'
import { Button } from './Button'

const DAY_MS = 86400000
const fmt = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
const toRoc = (s) => `${Number(s.slice(0, 4)) - 1911}/${s.slice(5, 7)}/${s.slice(8, 10)}`
const toShort = (s) => `${s.slice(5, 7)}/${s.slice(8, 10)}`
const span = (a, b) => Math.floor((new Date(`${b}T00:00:00`) - new Date(`${a}T00:00:00`)) / DAY_MS) + 1

export function DateRangePicker({ from, to, today, onChange }) {
  const [open, setOpen] = useState(false)
  const [pickStart, setPickStart] = useState('')
  const [cursor, setCursor] = useState(() => new Date(`${from}T00:00:00`))
  const [err, setErr] = useState('')

  const y = cursor.getFullYear()
  const m = cursor.getMonth()
  const lead = new Date(y, m, 1).getDay()
  const days = new Date(y, m + 1, 0).getDate()
  const cells = [...Array(lead).fill(''), ...Array.from({ length: days }, (_, i) => fmt(y, m, i + 1))]

  function pick(iso) {
    if (!pickStart) {
      setPickStart(iso)
      setErr('')
      return onChange(iso, iso)
    }
    const [a, b] = iso < pickStart ? [iso, pickStart] : [pickStart, iso]
    if (span(a, b) > 31) return setErr('日期區間最多 31 天')
    setErr('')
    setPickStart('')
    onChange(a, b)
    setOpen(false)
  }

  function quick(n) {
    const d = new Date(`${today}T00:00:00`)
    d.setDate(d.getDate() - n)
    setPickStart('')
    setErr('')
    onChange(fmt(d.getFullYear(), d.getMonth(), d.getDate()), today)
    setOpen(false)
  }

  const dayCount = span(from, to)
  const btnLabel = from === to
    ? `${toRoc(from)}（${from === today ? '今日' : '1天'}）`
    : `${toRoc(from)}~${toShort(to)}（${dayCount}天）`

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => { setOpen((v) => !v); setPickStart(''); setErr('') }}
        className="flex h-9 w-full items-stretch overflow-hidden rounded-[2px] border border-[#7083a6] bg-white text-left text-[#1f2b40]"
      >
        <span className="flex min-w-0 flex-1 items-center truncate px-2 text-xs font-medium tabular-nums">
          {btnLabel}
        </span>
        <span className="flex w-7 shrink-0 items-center justify-center border-l border-[#7083a6] bg-gradient-to-b from-[#e8f0fc] via-[#b7cef5] to-[#87ace6] shadow-[inset_0_1px_0_#ffffff] active:from-[#b7cef5] active:to-[#749ee0]">
          <svg width="10" height="8" viewBox="0 0 10 8" aria-hidden="true">
            <polygon points="1,1.5 9,1.5 5,6.8" fill="#8fb3eb" stroke="#364a6e" strokeWidth="1.1" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      {open ? (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full z-40 mt-1.5 w-[18.5rem] sm:w-80 space-y-2 rounded-[2px] border border-[#6f82a3] bg-[#f8faff] p-2.5 text-xs shadow-lg">
            <div className="flex items-center justify-between">
              <Button type="button" variant="secondary" onClick={() => setCursor(new Date(y, m - 1, 1))} className="!min-h-0 h-8 px-2.5">‹</Button>
              <span className="font-semibold tabular-nums text-[#1f2b40]">民國 {y - 1911} 年 {m + 1} 月</span>
              <Button type="button" variant="secondary" onClick={() => setCursor(new Date(y, m + 1, 1))} className="!min-h-0 h-8 px-2.5">›</Button>
            </div>
            <p className="text-stone-500">{pickStart ? `已選起日 ${toRoc(pickStart)}，再點迄日` : '點第 1 下選起日，第 2 下選迄日'}</p>
            <div className="grid grid-cols-7 gap-1 text-center tabular-nums">
              {['日', '一', '二', '三', '四', '五', '六'].map((w) => <span key={w} className="text-stone-400">{w}</span>)}
              {cells.map((iso, idx) => {
                if (!iso) return <span key={idx} />
                const edge = iso === from || iso === to || iso === pickStart
                const inside = iso > from && iso < to
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => pick(iso)}
                    className={`min-h-9 rounded-[2px] ${edge ? 'bg-[#46639c] font-semibold text-white' : inside ? 'bg-[#dce6f7] text-[#1f2b40]' : 'bg-white text-[#1f2b40]'}`}
                  >
                    {Number(iso.slice(8))}
                  </button>
                )
              })}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <Button type="button" variant="secondary" onClick={() => quick(0)} className="!min-h-0 h-8 px-0">今天</Button>
              <Button type="button" variant="secondary" onClick={() => quick(6)} className="!min-h-0 h-8 px-0">近 7 天</Button>
              <Button type="button" variant="secondary" onClick={() => quick(29)} className="!min-h-0 h-8 px-0">近 30 天</Button>
            </div>
            {err ? <p role="alert" className="rounded-[2px] bg-red-50 px-2.5 py-1.5 text-red-700">{err}</p> : null}
          </div>
        </>
      ) : null}
    </div>
  )
}
