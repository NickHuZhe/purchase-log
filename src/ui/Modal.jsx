import { useEffect } from 'react'
import { RoTitleBar } from './RoTitleBar'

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
        <RoTitleBar
          title={title}
          as="h3"
          right={
            <>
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
            </>
          }
        />
        <div className="p-4">{children}</div>
      </div>
    </div>
  )
}
