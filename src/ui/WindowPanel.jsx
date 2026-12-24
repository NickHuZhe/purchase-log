export function WindowPanel({ title, right, children, fixedHeight = false, hideHeader = false, className = '' }) {
  return (
    <section
      className={`flex flex-col overflow-visible rounded-[4px] border border-[#4c5d7a] bg-white shadow-[inset_0_1px_0_#ffffff] ${
        fixedHeight ? 'h-[74dvh] min-h-[26rem] max-h-[42rem]' : ''
      } ${className}`}
    >
      {!hideHeader ? (
        <div className="flex min-h-[38px] shrink-0 items-center justify-between gap-2 rounded-t-[3px] border-b border-[#8d9cb8] bg-gradient-to-b from-[#eef3fc] to-[#d9e3f5] px-3 py-1.5">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#1f2b40]"><span className="inline-block h-3 w-3 shrink-0 rounded-full border border-[#4a6ba3] bg-gradient-to-br from-[#e3f0ff] via-[#7ca6e8] to-[#3f66ab] shadow-[inset_0_1px_1px_#ffffff]" aria-hidden="true" /><span>{title}</span></h2>
          {right ? <div className="shrink-0">{right}</div> : null}
        </div>
      ) : null}
      <div className={`flex min-h-0 flex-1 flex-col gap-3 p-4 ${fixedHeight ? 'justify-between' : ''}`}>
        {children}
      </div>
    </section>
  )
}
