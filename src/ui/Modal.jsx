import { RoTitleGem } from './RoTitleGem'
import { RoScrollBox } from './RoScrollBox'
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
        <div className="flex items-center justify-between gap-2 border-b border-[#8d9cb8] bg-gradient-to-b from-[#eef3fc] to-[#d9e3f5] px-3 py-2">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#1f2b40]"><RoTitleGem /><span>{title}</span></h3>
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
