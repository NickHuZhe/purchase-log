import { useState } from 'react'
import { Modal } from './Modal'

export function Button({
  children,
  variant = 'primary',
  confirmTitle,
  confirmText,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  ...rest
}) {
  const [ask, setAsk] = useState(false)

  const base =
    'inline-flex min-h-7 min-w-[4.75rem] items-center justify-center rounded-[3px] border px-2 text-center text-xs transition-colors select-none shadow-[inset_0_1px_0_#ffffff] disabled:pointer-events-none disabled:opacity-45'

  const styleByVariant =
    variant === 'secondary'
      ? 'border-[#7c8ea8] bg-gradient-to-b from-[#ffffff] via-[#f2f5fb] to-[#dce4f2] font-medium text-[#1f2b40] active:from-[#dce4f2] active:to-[#cfd9eb]'
      : 'border-[#4a6ba3] bg-gradient-to-b from-[#f4f8ff] via-[#dce8fc] to-[#b8cef5] font-semibold text-[#1f2b40] active:from-[#b8cef5] active:to-[#9ab9ed]'

  function handleClick(e) {
    if (confirmTitle || confirmText) {
      e.preventDefault()
      setAsk(true)
      return
    }
    onClick?.(e)
  }

  return (
    <>
      <button
        type={type}
        disabled={disabled}
        onClick={handleClick}
        className={`${base} ${styleByVariant} ${className}`}
        {...rest}
      >
        {children}
      </button>

      {confirmTitle || confirmText ? (
        <Modal open={ask} title={confirmTitle || '確認操作'} onClose={() => setAsk(false)}>
          <div className="space-y-2.5 text-xs text-[#1f2b40]">
            {confirmText ? <p className="leading-relaxed text-stone-700">{confirmText}</p> : null}
            <div className="flex items-center justify-end gap-1.5 border-t border-[#c5d1e6] pt-2">
              <button
                type="button"
                onClick={() => setAsk(false)}
                className="min-h-7 min-w-[4.75rem] rounded-[3px] border border-[#7c8ea8] bg-gradient-to-b from-white via-[#f2f5fb] to-[#dce4f2] px-2.5 text-xs font-medium text-[#1f2b40] shadow-[inset_0_1px_0_#ffffff]"
              >
                取消
              </button>
              <button
                type="button"
                onClick={(e) => {
                  setAsk(false)
                  onClick?.(e)
                }}
                className="min-h-7 min-w-[4.75rem] rounded-[3px] border border-[#4a6ba3] bg-gradient-to-b from-[#f4f8ff] via-[#dce8fc] to-[#b8cef5] px-2.5 text-xs font-semibold text-[#1f2b40] shadow-[inset_0_1px_0_#ffffff]"
              >
                確認
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  )
}
