import { useEffect } from 'react'
import { Button } from './Button'

export function Modal({ open, title, onClose, hideClose = false, children }) {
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
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-sm overflow-hidden rounded-[4px] border border-[#4c5d7a] bg-white shadow-lg">
        <div className="flex items-center justify-between gap-2 border-b border-[#8d9cb8] bg-gradient-to-b from-[#eef3fc] to-[#d9e3f5] px-3 py-2">
          <h3 className="text-sm font-semibold text-[#1f2b40] min-w-0 flex-1">{title}</h3>
          {hideClose ? null : <Button type="button" variant="secondary" onClick={onClose} className="px-2.5">關閉</Button>}
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  )
}
