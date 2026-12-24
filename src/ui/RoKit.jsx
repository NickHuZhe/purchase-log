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
                ? 'relative z-[1] -mb-[1px] border-[#7083a6] bg-white text-[#1f2b40]'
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
      className={`inline-flex min-h-[26px] min-w-[4.75rem] items-center justify-center rounded-[5px] border border-[#6e7785] bg-gradient-to-b from-[#ffffff] via-[#f4f5f7] to-[#d5d9e0] px-2.5 text-center text-xs font-medium text-[#1f2b40] shadow-[inset_0_1.5px_1px_#ffffff,inset_0_-1.5px_1px_#b8bec7,0_1px_0_#ffffff] active:from-[#d5d9e0] active:to-[#e6e9ef] disabled:opacity-45 ${className}`}
    >
      {children}
    </button>
  )
}

export function RoSheet({ children, className = '' }) {
  return (
    <div className={`${className}`}>
      {children}
    </div>
  )
}

export function RoSideTabs({ tabs = [], active, onChange }) {
  return (
    <div className="flex w-7 shrink-0 flex-col gap-1 pt-1">
      {tabs.map((t) => {
        const isOn = active === t.value
        return (
          <button
            key={t.value}
            type="button"
            onClick={() => onChange?.(t.value)}
            className={`rounded-l-[4px] border border-r-0 py-2.5 px-1 text-center text-[11px] font-semibold leading-tight tracking-tighter transition-colors ${
              isOn
                ? 'relative z-[1] -mr-[1px] border-[#7083a6] bg-white text-[#1f2b40]'
                : 'border-[#9aa8c2] bg-gradient-to-r from-[#dfe7f5] to-[#eef3fc] text-stone-500 hover:text-[#1f2b40]'
            }`}
            style={{ writingMode: 'vertical-rl' }}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

export function RoSectionDot({ title, right }) {
  return (
    <div className="flex items-center justify-between border-b border-dashed border-[#c5d1e6] pb-1">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1f2b40]">
        <span className="inline-block h-2.5 w-2.5 rounded-full border border-[#c96a6a] bg-gradient-to-br from-[#ff9e9e] to-[#d9534f] shadow-[inset_0_1px_0_#ffffff]" />
        <span>{title}</span>
      </div>
      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  )
}

export function RoQuestRow({ title, sub, checked = false, badge = 'EP', rightMeta, active = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-2 rounded-[3px] border px-2 py-1.5 text-left transition-colors ${
        active
          ? 'border-[#7083a6] bg-[#dce6f7]/80'
          : 'border-[#d6e0f2] bg-gradient-to-b from-[#ffffff] to-[#f4f7fd] hover:border-[#8d9cb8]'
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <div className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] border border-[#b88699] bg-gradient-to-b from-[#ffeef4] to-[#ffd4e4]">
          <svg width="20" height="18" viewBox="0 0 24 22" aria-hidden="true">
            <ellipse cx="12" cy="14" rx="8.5" ry="6.5" fill="#ff9ec2" stroke="#a64d70" strokeWidth="1.2" />
            <path d="M12 7.5 C11 4.5, 14 3.5, 13 7.5" fill="none" stroke="#a64d70" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="9.2" cy="13" r="1" fill="#4a1d30" />
            <circle cx="14.8" cy="13" r="1" fill="#4a1d30" />
            <path d="M11 15.2 Q12 16.2 13 15.2" fill="none" stroke="#4a1d30" strokeWidth="1" strokeLinecap="round" />
          </svg>
          {badge ? (
            <span className="absolute -top-1 -left-1 rounded-[2px] border border-[#5c78a8] bg-[#eef3fc] px-0.5 font-mono text-[8px] font-black leading-none text-[#1f2b40]">
              {badge}
            </span>
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold text-[#2b6cb0]">{title}</p>
          {sub ? <p className="truncate text-[11px] text-stone-500">{sub}</p> : null}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {rightMeta}
        <span
          className={`flex h-4 w-4 items-center justify-center rounded-[2px] border ${
            checked
              ? 'border-[#5574a8] bg-gradient-to-b from-[#d8e7fc] via-[#9bbcf0] to-[#7aa2e3]'
              : 'border-[#9aa8c2] bg-white'
          }`}
        >
          {checked ? (
            <svg width="10" height="10" viewBox="0 0 12 12">
              <polyline points="2,6.5 5,9.5 10,2.5" fill="none" stroke="#1f2b40" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
        </span>
      </div>
    </button>
  )
}

export function RoWatermarkPanel({ bannerTitle, children, className = '' }) {
  return (
    <div className={`relative overflow-hidden rounded-[2px] border border-[#7083a6] bg-white p-2.5 shadow-[inset_0_1px_2px_rgba(31,43,64,0.06)] ${className}`}>
      {/* RO 經典右下角半透明淡天空藍大波利浮水印 */}
      <svg
        width="165"
        height="150"
        viewBox="0 0 160 145"
        className="pointer-events-none absolute -bottom-3 -right-2 select-none opacity-45"
        aria-hidden="true"
      >
        <path
          d="M82 28 C78 12, 95 8, 90 28 C124 31, 146 56, 146 86 C146 116, 118 134, 80 134 C42 134, 14 116, 14 86 C14 56, 38 31, 82 28 Z"
          fill="#dff0ff"
          stroke="#c2e0fa"
          strokeWidth="2.5"
        />
        <ellipse cx="52" cy="52" rx="14" ry="7" transform="rotate(-24 52 52)" fill="#ffffff" opacity="0.7" />
        <ellipse cx="62" cy="82" rx="4.5" ry="6" fill="#9bc7ed" />
        <ellipse cx="102" cy="82" rx="4.5" ry="6" fill="#9bc7ed" />
        <path d="M70 96 Q76 104 82 96 Q88 104 94 96" fill="none" stroke="#9bc7ed" strokeWidth="3" strokeLinecap="round" />
      </svg>

      {bannerTitle ? (
        <div className="relative z-10 mb-2.5 rounded-[2px] border border-[#c5d1e6] bg-gradient-to-b from-[#eef4fc] to-[#dce7f7] px-3 py-1.5 text-center text-xs font-bold text-[#1f2b40]">
          {bannerTitle}
        </div>
      ) : null}
      <div className="relative z-10 space-y-2.5">{children}</div>
    </div>
  )
}

export function RoBottomBar({ children, className = '' }) {
  return (
    <div
      style={{
        backgroundImage: 'repeating-linear-gradient(180deg, #f3f4f6 0px, #f3f4f6 2px, #e3e6eb 2px, #e3e6eb 4px)',
      }}
      className={`-mx-4 -mb-4 mt-auto flex min-h-[38px] shrink-0 items-center justify-between gap-2 rounded-b-[3px] border-t border-[#9aa3b2] px-3 py-1.5 shadow-[inset_0_1px_0_#ffffff] ${className}`}
    >
      {children}
    </div>
  )
}
