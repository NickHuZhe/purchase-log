import { useEffect, useRef, useState } from 'react'

export function AccountMenu({ onOpenProfile, onOpenNotice, onOpenList, onOpenCash, onOpenSuppliers, onLogout }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!open) return
    function handlePointerDown(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="開啟選單"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
        className="flex h-[34px] w-[34px] items-center justify-center rounded-[2px] border border-[#8d9cb8] bg-gradient-to-b from-white to-[#e6ecf7] text-[#24324d] shadow-[inset_0_1px_0_#ffffff] active:from-[#dde5f4] active:to-[#d3ddf0]"
      >
        <svg viewBox="0 0 20 16" aria-hidden="true" className="h-3.5 w-4">
          <line x1="2" y1="3" x2="18" y2="3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="2" y1="8" x2="14" y2="8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="2" y1="13" x2="10" y2="13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute left-0 z-10 mt-1.5 w-44 rounded-[4px] border border-[#4c5d7a] bg-white p-1.5 shadow-md"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => { setOpen(false); onOpenProfile?.() }}
            className="flex min-h-11 w-full items-center rounded-[2px] px-3 text-left text-sm font-semibold text-[#1f2b40] active:bg-[#eef3fc]"
          >
            人事資料
          </button>

          <div className="my-1 border-t border-stone-100" />

          <button type="button" role="menuitem" onClick={() => { setOpen(false); onOpenNotice?.() }} className="flex min-h-11 w-full items-center rounded-[2px] px-3 text-left text-sm text-[#1f2b40] active:bg-[#eef3fc]">
            店內公告
          </button>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); onOpenList?.() }} className="flex min-h-11 w-full items-center rounded-[2px] px-3 text-left text-sm text-[#1f2b40] active:bg-[#eef3fc]">
            進貨紀錄
          </button>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); onOpenCash?.() }} className="flex min-h-11 w-full items-center rounded-[2px] px-3 text-left text-sm text-[#1f2b40] active:bg-[#eef3fc]">現金盤點</button>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); onOpenSuppliers?.() }} className="flex min-h-11 w-full items-center rounded-[2px] px-3 text-left text-sm text-[#1f2b40] active:bg-[#eef3fc]">
            廠商資訊
          </button>

          <div className="my-1 border-t border-stone-100" />

          <button type="button" role="menuitem" onClick={() => { setOpen(false); onLogout() }} className="flex min-h-11 w-full items-center rounded-[2px] px-3 text-left text-sm font-medium text-red-700 active:bg-red-50">
            登出
          </button>
        </div>
      ) : null}
    </div>
  )
}
