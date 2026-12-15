const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', 'C', '0', '⌫']

export function NumPad({ onKey }) {
  return (
    <div className="grid grid-cols-3 gap-1.5 rounded-[2px] border border-[#8d9cb8] bg-[#eef3fc] p-1.5">
      {KEYS.map((k) => {
        const isAction = k === 'C' || k === '⌫'
        return (
          <button
            key={k}
            type="button"
            onClick={() => onKey?.(k)}
            className={`h-10 rounded-[2px] border text-base font-semibold tabular-nums shadow-[inset_0_1px_0_#ffffff] active:translate-y-[0.5px] ${
              isAction
                ? 'border-[#7b8eb0] bg-gradient-to-b from-[#f0f4fc] to-[#d0dcf0] text-[#24324d] active:from-[#d0dcf0] active:to-[#bccce6]'
                : 'border-[#8d9cb8] bg-gradient-to-b from-white to-[#e6ecf7] text-[#1f2b40] active:from-[#dde5f4] active:to-[#d3ddf0]'
            }`}
          >
            {k}
          </button>
        )
      })}
    </div>
  )
}
