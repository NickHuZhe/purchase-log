import { RoTitleGem } from './RoTitleGem'

export function RoTitleBar({ title, right = null, as = 'h2' }) {
  const Heading = as
  return (
    <div className="flex min-h-[30px] shrink-0 items-center justify-between gap-2 rounded-t-[3px] border-b border-[#5b7199] bg-gradient-to-b from-[#f4f8ff] via-[#bfd0eb] to-[#dce7f7] px-2.5 py-1 shadow-[inset_0_1px_0_#ffffff,inset_0_-1px_0_#eef5ff]">
      <Heading className="flex items-center gap-1.5 text-sm font-semibold text-[#1f2b40]">
        <RoTitleGem />
        <span>{title}</span>
      </Heading>
      {right ? <div className="flex shrink-0 items-center gap-1.5">{right}</div> : null}
    </div>
  )
}
