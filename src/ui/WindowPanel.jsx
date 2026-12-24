import { RoTitleGem } from './RoTitleGem'
export function WindowPanel({ title, right, children, fixedHeight = false, hideHeader = false, className = '' }) {
  return (
    <section
      className={`flex flex-col overflow-visible rounded-[4px] border border-[#4c5d7a] bg-white shadow-[inset_0_1px_0_#ffffff] ${
        fixedHeight ? 'h-[74dvh] min-h-[26rem] max-h-[42rem]' : ''
      } ${className}`}
    >
      {!hideHeader ? (
        <div className="flex min-h-[30px] shrink-0 items-center justify-between gap-2 rounded-t-[3px] border-b border-[#5b7199] bg-gradient-to-b from-[#f4f8ff] via-[#bfd0eb] to-[#dce7f7] px-2.5 py-1 shadow-[inset_0_1px_0_#ffffff,inset_0_-1px_0_#eef5ff]">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#1f2b40]"><RoTitleGem /><span>{title}</span></h2>
          {right ? <div className="shrink-0">{right}</div> : null}
        </div>
      ) : null}
      <div className={`flex min-h-0 flex-1 flex-col gap-3 p-4 ${fixedHeight ? 'justify-between' : ''}`}>
        {children}
      </div>
    </section>
  )
}
