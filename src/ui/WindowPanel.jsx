import { RoTitleBar } from './RoTitleBar'

export function WindowPanel({ title, right, children, fixedHeight = false, hideHeader = false, className = '' }) {
  return (
    <section
      className={`flex flex-col overflow-visible rounded-[4px] border border-[#4c5d7a] bg-white shadow-[inset_0_1px_0_#ffffff] ${
        fixedHeight ? 'h-[74dvh] min-h-[26rem] max-h-[42rem]' : ''
      } ${className}`}
    >
      {!hideHeader ? <RoTitleBar title={title} right={right} as="h2" /> : null}
      <div className={`flex min-h-0 flex-1 flex-col gap-3 p-4 ${fixedHeight ? 'justify-between' : ''}`}>
        {children}
      </div>
    </section>
  )
}
