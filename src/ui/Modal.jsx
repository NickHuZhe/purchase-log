import { RoTitleGem } from './RoTitleGem'
import { useEffect } from 'react'

export function Modal({ open, title, onClose, hideClose = false, headerRight = null, children }) {
  useEffect(() => {
    if (!open) return
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-sm overflow-hidden rounded-[4px] border border-[#4c5d7a] bg-white shadow-lg">
        <div className="flex min-h-[30px] shrink-0 items-center justify-between gap-2 rounded-t-[3px] border-b border-[#5b7199] bg-gradient-to-b from-[#f4f8ff] via-[#bfd0eb] to-[#dce7f7] px-2.5 py-1 shadow-[inset_0_1px_0_#ffffff,inset_0_-1px_0_#eef5ff]">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#1f2b40]">
            <RoTitleGem />
            <span>{title}</span>
          </h3>
          <div className="flex shrink-0 items-center gap-1.5">
            {headerRight}
            {hideClose ? null : (
              <button
                type="button"
                onClick={onClose}
                aria-label="關閉視窗"
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#5c7299] bg-gradient-to-b from-[#f8fbff] to-[#c4d5f0] text-[11px] font-black leading-none text-[#1f2b40] shadow-[inset_0_1px_0_#ffffff] active:from-[#c4d5f0] active:to-[#aebfdf]"
              >
                ×
              </button>
            )}
          </div>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  )
}
