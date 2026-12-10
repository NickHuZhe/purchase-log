export function NumberInput({ decimal = false, className = '', ...props }) {
  return (
    <input
      type="text"
      inputMode={decimal ? 'decimal' : 'numeric'}
      className={`min-h-11 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-3 text-right text-base tabular-nums text-[#1f2b40] shadow-[inset_1px_1px_0_#c7d3e8,inset_-1px_-1px_0_#ffffff] focus:border-[#334b7a] focus:bg-white focus:outline-none ${className}`}
      {...props}
    />
  )
}
