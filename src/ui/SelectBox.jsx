import { useState } from 'react'
import { RoSelectDialog } from './RoSelectDialog'

export function SelectBox({
  value,
  options = [],
  onChange,
  placeholder = '請選擇',
  dialogTitle,
  disabled = false,
}) {
  const [open, setOpen] = useState(false)
  const selected = options.find((o) => o.value === value) || null

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-3 text-left text-base text-[#1f2b40] disabled:bg-stone-100 disabled:text-stone-400"
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <span className="shrink-0 text-xs text-stone-500">▾</span>
      </button>

      <RoSelectDialog
        open={open}
        title={dialogTitle || placeholder}
        options={options}
        value={value}
        onConfirm={(nextVal) => onChange?.(nextVal)}
        onClose={() => setOpen(false)}
      />
    </>
  )
}
