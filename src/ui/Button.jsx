export function Button({ children, variant = 'primary', className = '', ...props }) {
  const styles =
    variant === 'secondary'
      ? 'border-[#8d9cb8] bg-gradient-to-b from-white to-[#e6ecf7] text-[#24324d] shadow-[inset_0_1px_0_#ffffff] active:from-[#dde5f4] active:to-[#d3ddf0]'
      : 'border-[#334b7a] bg-gradient-to-b from-[#6989c7] to-[#46639c] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] active:from-[#46639c] active:to-[#395282]'

  return (
    <button
      className={`min-h-11 rounded-[4px] border px-4 text-sm font-medium transition-transform active:translate-y-px disabled:opacity-40 ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
