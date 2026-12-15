export function RoAddButton({ onClick, label = '新增', active = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-transform active:scale-95 ${
        active
          ? 'border-[#1f3154] bg-gradient-to-b from-[#4a6aa8] to-[#2f497a] text-white shadow-[inset_0_1px_0_#9cb5e6]'
          : 'border-[#466299] bg-gradient-to-b from-[#ffffff] via-[#dce6f7] to-[#adc2eb] text-[#1f2b40] shadow-[inset_0_1px_0_#ffffff,0_1px_2px_rgba(31,43,64,0.2)]'
      }`}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4">
        <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </button>
  )
}
