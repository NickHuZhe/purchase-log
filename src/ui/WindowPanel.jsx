export function WindowPanel({ title, right, children, className = '' }) {
  return (
    <section
      className={`overflow-visible rounded-[4px] border border-[#4c5d7a] bg-white shadow-[inset_0_1px_0_#ffffff] ${className}`}
    >
      <div className="flex min-h-[38px] items-center justify-between gap-2 rounded-t-[3px] border-b border-[#8d9cb8] bg-gradient-to-b from-[#eef3fc] to-[#d9e3f5] px-3 py-1.5">
        <h2 className="text-sm font-semibold text-[#1f2b40]">{title}</h2>
        {right ? <div className="shrink-0">{right}</div> : null}
      </div>
      <div className="space-y-3 p-4">{children}</div>
    </section>
  )
}
