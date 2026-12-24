import { useState } from 'react'
import { RoSelectDialog } from './RoSelectDialog'

export function SelectBox({
  value,
  options = [],
  onChange,
  placeholder = '請選擇',
  dialogTitle,
  disabled = false,
  compact = false,
}) {
  const [open, setOpen] = useState(false)
  const selected = options.find((o) => o.value === value) || null

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className={`flex ${compact ? 'h-9' : 'min-h-11'} w-full items-stretch overflow-hidden rounded-[2px] border border-[#7083a6] bg-white text-left text-[#1f2b40] disabled:bg-stone-100 disabled:text-stone-400`}
      >
        <span className={`flex min-w-0 flex-1 items-center truncate ${compact ? 'px-2 text-xs font-medium' : 'px-3 text-base'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <span className={`flex ${compact ? 'w-7' : 'w-9'} shrink-0 items-center justify-center border-l border-[#7083a6] bg-gradient-to-b from-[#e8f0fc] via-[#b7cef5] to-[#87ace6] shadow-[inset_0_1px_0_#ffffff] active:from-[#b7cef5] active:to-[#749ee0]`}>
          <svg width="10" height="8" viewBox="0 0 10 8" aria-hidden="true">
            <polygon points="1,1.5 9,1.5 5,6.8" fill="#8fb3eb" stroke="#364a6e" strokeWidth="1.1" strokeLinejoin="round" />
          </svg>
        </span>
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
