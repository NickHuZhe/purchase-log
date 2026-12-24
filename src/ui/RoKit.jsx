export function RoTabs({ tabs = [], active, onChange }) {
  return (
    <div className="flex items-end gap-0.5 px-0.5">
      {tabs.map((t) => {
        const isOn = active === t.value
        return (
          <button
            key={t.value}
            type="button"
            onClick={() => onChange?.(t.value)}
            className={`flex-1 rounded-t-[3px] border border-b-0 py-1.5 text-center text-xs font-semibold transition-colors ${
              isOn
                ? 'relative z-10 -mb-[1px] border-[#7083a6] bg-white text-[#1f2b40]'
                : 'border-[#9aa8c2] bg-gradient-to-b from-[#f4f7fc] to-[#dde5f4] text-stone-500 hover:text-[#1f2b40]'
            }`}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

export function RoBanner({ children }) {
  return (
    <div className="flex items-center justify-between rounded-[2px] border border-[#d6e0f2] bg-[#f4f7fd] px-2.5 py-1 text-xs font-semibold text-[#1f2b40]">
      <span className="text-[#7aa2e3]">✦</span>
      <span className="truncate px-1">{children}</span>
      <span className="text-[#7aa2e3]">✦</span>
    </div>
  )
}

export function RoMiniBtn({ children, onClick, disabled = false, type = 'button', className = '' }) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`min-h-7 rounded-[3px] border border-[#7c8ea8] bg-gradient-to-b from-white via-[#f2f5fb] to-[#dce4f2] px-2.5 text-xs font-medium text-[#1f2b40] shadow-[inset_0_1px_0_#ffffff] active:from-[#dce4f2] active:to-[#cfd9eb] disabled:opacity-45 ${className}`}
    >
      {children}
    </button>
  )
}

export function RoSheet({ children, className = '' }) {
  return (
    <div className={`rounded-[2px] border border-[#7083a6] bg-white shadow-[inset_0_1px_2px_rgba(31,43,64,0.08)] ${className}`}>
      {children}
    </div>
  )
}
