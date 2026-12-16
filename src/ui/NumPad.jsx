const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '⌫', '0', 'Enter']

export function NumPad({ onKey }) {
  return (
    <div className="grid grid-cols-3 gap-1.5 rounded-[2px] border border-[#8d9cb8] bg-[#eef3fc] p-1.5">
      {KEYS.map((k) => {
        const isEnter = k === 'Enter'
        const isBack = k === '⌫'
        return (
          <button
            key={k}
            type="button"
            onClick={() => onKey?.(k)}
            className={`h-10 rounded-[2px] border text-base font-semibold tabular-nums transition-transform active:translate-y-[0.5px] ${
              isEnter
                ? 'border-[#2b3f66] bg-[#3f5a8c] text-sm text-white shadow-[inset_0_1px_0_#7693c9] active:bg-[#324973]'
                : isBack
                  ? 'border-[#7b8eb0] bg-gradient-to-b from-[#f0f4fc] to-[#d0dcf0] text-[#24324d] shadow-[inset_0_1px_0_#ffffff] active:from-[#d0dcf0] active:to-[#bccce6]'
                  : 'border-[#8d9cb8] bg-gradient-to-b from-white to-[#e6ecf7] text-[#1f2b40] shadow-[inset_0_1px_0_#ffffff] active:from-[#dde5f4] active:to-[#d3ddf0]'
            }`}
          >
            {k}
          </button>
        )
      })}
    </div>
  )
}
