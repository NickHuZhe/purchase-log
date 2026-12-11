import { useEffect, useRef, useState } from 'react'

export function SelectBox({ value, options, onChange, placeholder = '請選擇', disabled = false }) {
  const [open, setOpen] = useState(false)
  const boxRef = useRef(null)
  const selected = options.find((o) => o.value === value) || null

  useEffect(() => {
    if (!open) return
    function onDown(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-3 text-left text-base text-[#1f2b40] disabled:bg-stone-100 disabled:text-stone-400"
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <span className="shrink-0 text-xs text-stone-500">{open ? '▴' : '▾'}</span>
      </button>

      {open ? (
        <div className="absolute left-0 right-0 z-30 mt-1 max-h-56 overflow-y-auto rounded-[4px] border border-[#4c5d7a] bg-white p-1 shadow-lg">
          {options.map((opt) => {
            const active = opt.value === value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange?.(opt.value)
                  setOpen(false)
                }}
                className={`flex min-h-10 w-full items-center justify-between rounded-[2px] px-3 text-left text-sm ${
                  active ? 'bg-[#eef3fc] font-semibold text-[#1f2b40]' : 'text-stone-800 active:bg-[#eef3fc]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {active ? <span className="shrink-0 text-xs text-[#4c5d7a]">✓</span> : null}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
