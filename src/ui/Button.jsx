import { useState } from 'react'
import { Modal } from './Modal'

export function Button({
  children,
  variant = 'primary',
  className = '',
  confirmText = '',
  confirmTitle = '確認操作',
  onClick,
  ...props
}) {
  const [askOpen, setAskOpen] = useState(false)
  const label = typeof children === 'string' ? children.trim() : ''
  const isAutoEdit = !confirmText && (label === '編輯' || label === '編輯資料')
  const finalConfirmText = confirmText || (isAutoEdit ? '確定要編輯這筆資料嗎？' : '')
  const finalConfirmTitle = confirmText ? confirmTitle : (isAutoEdit ? '確認編輯' : confirmTitle)

  const base =
    'min-h-11 rounded-[2px] border px-3.5 text-sm font-medium transition-colors disabled:opacity-45'
  const styles = {
    primary:
      'border-[#2b3f66] bg-gradient-to-b from-[#5d7ab3] to-[#3f5a8c] text-white shadow-[inset_0_1px_0_#9cb2dc] active:from-[#3f5a8c] active:to-[#324973]',
    secondary:
      'border-[#8d9cb8] bg-gradient-to-b from-[#ffffff] to-[#e6ecf7] text-[#24324d] shadow-[inset_0_1px_0_#ffffff] active:from-[#dde5f4] active:to-[#d3ddf0]',
  }

  function handleClick(e) {
    if (finalConfirmText) {
      e.preventDefault()
      setAskOpen(true)
      return
    }
    onClick?.(e)
  }

  return (
    <>
      <button
        onClick={handleClick}
        className={`${base} ${styles[variant]} ${className}`}
        {...props}
      >
        {children}
      </button>

      {finalConfirmText ? (
        <Modal open={askOpen} title={finalConfirmTitle} onClose={() => setAskOpen(false)}>
          <div className="space-y-3 text-sm text-stone-700">
            <p>{finalConfirmText}</p>
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="secondary" onClick={() => setAskOpen(false)}>
                取消
              </Button>
              <Button
                type="button"
                onClick={(e) => {
                  setAskOpen(false)
                  onClick?.(e)
                }}
              >
                確認
              </Button>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  )
}
