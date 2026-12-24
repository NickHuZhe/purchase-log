const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '⌫', '0', 'Enter']

export function NumPad({ onKey }) {
  return (
    <div className="grid grid-cols-3 gap-1.5 select-none">
      {KEYS.map((k) => {
        const isEnter = k === 'Enter'
        return (
          <button
            key={k}
            type="button"
            onClick={() => onKey?.(k)}
            className={`h-9 rounded-[3px] border text-xs font-semibold tabular-nums transition-colors shadow-[inset_0_1px_0_#ffffff] ${
              isEnter
                ? 'border-[#4a6ba3] bg-gradient-to-b from-[#f4f8ff] via-[#dce8fc] to-[#b8cef5] text-[#1f2b40] active:from-[#b8cef5] active:to-[#9ab9ed]'
                : 'border-[#7c8ea8] bg-gradient-to-b from-[#ffffff] via-[#f2f5fb] to-[#dce4f2] text-[#1f2b40] active:from-[#dce4f2] active:to-[#cfd9eb]'
            }`}
          >
            {k}
          </button>
        )
      })}
    </div>
  )
}
