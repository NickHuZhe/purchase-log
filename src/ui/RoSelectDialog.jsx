import { useEffect, useState } from 'react'

export function RoSelectDialog({
  open,
  title = '請選擇項目',
  options = [],
  value = '',
  onConfirm,
  onClose,
}) {
  const [tempVal, setTempVal] = useState(value)

  useEffect(() => {
    if (open) {
      setTempVal(value || options[0]?.value || '')
    }
  }, [open, value, options])

  if (!open) return null

  const activeOpt = options.find((o) => o.value === tempVal) || options[0] || null

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <div className="w-full max-w-[22rem] space-y-2.5 text-sm text-[#1f2b40]">
        {/* 上方 RO NPC 資訊對話框 */}
        <div className="rounded-[3px] border border-[#7083a6] bg-white p-[2px] shadow-md">
          <div className="max-h-40 overflow-y-auto rounded-[2px] border border-[#c5d1e6] bg-white px-3.5 py-3 leading-relaxed">
            <p className="font-semibold text-[#1f2b40]">{title}</p>
            <div className="my-2 border-b border-dashed border-[#c5d1e6]" />
            {activeOpt ? (
              <div className="space-y-1">
                <p className="font-semibold text-[#1f2b40]">{activeOpt.label}</p>
                {activeOpt.hint ? (
                  <p className="whitespace-pre-line text-xs text-stone-600">{activeOpt.hint}</p>
                ) : (
                  <p className="text-xs text-stone-500">點選下方列表項目後，按「確認」套用選擇。</p>
                )}
              </div>
            ) : (
              <p className="text-xs text-stone-400">目前沒有可選擇的項目</p>
            )}
          </div>
        </div>

        {/* 下方 RO 選項列表與確認/取消按鈕框 */}
        <div className="rounded-[3px] border border-[#7083a6] bg-white p-[2px] shadow-md">
          <div className="rounded-[2px] border border-[#c5d1e6] bg-white px-2 pt-2 pb-2">
            <div className="max-h-36 overflow-y-auto pr-1">
              {options.length === 0 ? (
                <p className="px-2 py-3 text-xs text-stone-400">尚無選項</p>
              ) : (
                options.map((opt) => {
                  const selected = opt.value === tempVal
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setTempVal(opt.value)}
                      onDoubleClick={() => {
                        onConfirm?.(opt.value)
                        onClose?.()
                      }}
                      className={`block w-full truncate px-2 py-1.5 text-left text-sm transition-colors ${
                        selected
                          ? 'bg-[#dce6f7] font-semibold text-[#1f2b40]'
                          : 'text-[#1f2b40] hover:bg-[#f2f6fd]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })
              )}
            </div>

            <div className="mt-2 flex items-center justify-end gap-1.5 border-t border-stone-100 pt-2">
              <button
                type="button"
                disabled={!activeOpt}
                onClick={() => {
                  if (!activeOpt) return
                  onConfirm?.(activeOpt.value)
                  onClose?.()
                }}
                className="min-h-7 min-w-[3.75rem] rounded-[3px] border border-[#7c8ea8] bg-gradient-to-b from-[#ffffff] via-[#f2f5fb] to-[#dce4f2] px-3 text-xs font-medium text-[#1f2b40] shadow-[inset_0_1px_0_#ffffff] active:from-[#dce4f2] active:to-[#cfd9eb] disabled:opacity-45"
              >
                確認
              </button>
              <button
                type="button"
                onClick={() => onClose?.()}
                className="min-h-7 min-w-[3.75rem] rounded-[3px] border border-[#7c8ea8] bg-gradient-to-b from-[#ffffff] via-[#f2f5fb] to-[#dce4f2] px-3 text-xs font-medium text-[#1f2b40] shadow-[inset_0_1px_0_#ffffff] active:from-[#dce4f2] active:to-[#cfd9eb]"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
