import { useEffect, useState } from 'react'
import { Modal } from './Modal'

export function Button({
  children,
  variant = 'primary',
  className = '',
  confirmText = '',
  confirmTitle = '確認操作',
  disabled = false,
  onClick,
  ...props
}) {
  const [askOpen, setAskOpen] = useState(false)
  const label = typeof children === 'string' ? children.trim() : ''
  const isAutoEdit = !confirmText && (label === '編輯' || label === '編輯資料')
  const isDangerDelete = label === '確認刪除'
  const [cooldown, setCooldown] = useState(isDangerDelete ? 7 : 0)

  useEffect(() => {
    if (!isDangerDelete) return
    setCooldown(7)
    const timer = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [isDangerDelete])

  const finalConfirmText = confirmText || (isAutoEdit ? '確定要編輯這筆資料嗎？' : '')
  const finalConfirmTitle = confirmText ? confirmTitle : (isAutoEdit ? '確認編輯' : confirmTitle)
  const isLocked = disabled || (isDangerDelete && cooldown > 0)

  const base =
    'min-h-11 rounded-[2px] border px-3.5 text-sm font-medium transition-colors disabled:opacity-45'
  const styles = {
    primary: isDangerDelete
      ? 'border-[#8f2424] bg-gradient-to-b from-[#e05252] to-[#b82525] text-white shadow-[inset_0_1px_0_#ffa8a8] active:from-[#b82525] active:to-[#961b1b]'
      : 'border-[#2b3f66] bg-gradient-to-b from-[#5d7ab3] to-[#3f5a8c] text-white shadow-[inset_0_1px_0_#9cb2dc] active:from-[#3f5a8c] active:to-[#324973]',
    secondary:
      'border-[#8d9cb8] bg-gradient-to-b from-[#ffffff] to-[#e6ecf7] text-[#24324d] shadow-[inset_0_1px_0_#ffffff] active:from-[#dde5f4] active:to-[#d3ddf0]',
  }

  function handleClick(e) {
    if (isLocked) {
      e.preventDefault()
      return
    }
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
        disabled={isLocked}
        onClick={handleClick}
        className={`${base} ${styles[variant]} ${className}`}
        {...props}
      >
        {isDangerDelete && cooldown > 0 ? `確認刪除 (${cooldown}s)` : children}
      </button>

      {finalConfirmText ? (
        <Modal open={askOpen} title={finalConfirmTitle} onClose={() => setAskOpen(false)}>
          <div className="space-y-3 text-sm text-stone-700">
            <p>{finalConfirmText}</p>
            <Button
              type="button"
              className="w-full"
              onClick={(e) => {
                setAskOpen(false)
                onClick?.(e)
              }}
            >
              確認
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  )
}
