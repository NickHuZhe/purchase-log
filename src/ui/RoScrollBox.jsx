import { useCallback, useEffect, useRef, useState } from 'react'

export function RoScrollBox({ children, maxHeight = 'max-h-[52vh]', className = '' }) {
  const viewRef = useRef(null)
  const trackRef = useRef(null)
  const [info, setInfo] = useState({ show: false, topPct: 0, heightPct: 35 })

  const sync = useCallback(() => {
    const el = viewRef.current
    if (!el) return
    const { scrollTop, scrollHeight, clientHeight } = el
    if (scrollHeight <= clientHeight + 2) {
      setInfo((p) => (p.show ? { ...p, show: false } : p))
      return
    }
    const hPct = Math.max(18, Math.min(85, (clientHeight / scrollHeight) * 100))
    const maxScroll = scrollHeight - clientHeight
    const tPct = maxScroll > 0 ? (scrollTop / maxScroll) * (100 - hPct) : 0
    setInfo({ show: true, topPct: tPct, heightPct: hPct })
  }, [])

  useEffect(() => {
    sync()
    const el = viewRef.current
    if (!el) return
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    if (el.firstElementChild) ro.observe(el.firstElementChild)
    const mo = new MutationObserver(sync)
    mo.observe(el, { childList: true, subtree: true, attributes: true })
    return () => {
      ro.disconnect()
      mo.disconnect()
    }
  }, [sync, children])

  function stepScroll(delta) {
    viewRef.current?.scrollBy({ top: delta, behavior: 'smooth' })
  }

  function onThumbPointerDown(e) {
    e.preventDefault()
    e.stopPropagation()
    const el = viewRef.current
    const track = trackRef.current
    if (!el || !track) return
    const startY = e.clientY
    const startScroll = el.scrollTop
    const trackH = track.getBoundingClientRect().height
    const maxScroll = el.scrollHeight - el.clientHeight
    const availH = trackH * (1 - info.heightPct / 100)
    const onMove = (ev) => {
      if (availH <= 0) return
      el.scrollTop = startScroll + ((ev.clientY - startY) / availH) * maxScroll
    }
    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  return (
    <div className={`relative flex items-stretch ${maxHeight === "flex-1" ? "min-h-0 flex-1" : ""}`}>
      <div
        ref={viewRef}
        onScroll={sync}
        className={`ro-no-native-scroll min-w-0 flex-1 overflow-y-auto ${maxHeight === "flex-1" ? "h-full" : maxHeight} ${info.show ? 'pr-1.5' : ''} ${className}`}
      >
        {children}
      </div>

      {info.show ? (
        <div className="flex w-3.5 shrink-0 select-none flex-col items-center py-0.5">
          <button
            type="button"
            aria-label="向上捲動"
            onClick={() => stepScroll(-90)}
            className="flex h-3 w-3.5 shrink-0 items-center justify-center active:scale-90"
          >
            <svg width="13" height="10" viewBox="0 0 14 11">
              <polygon points="7,1 13,9.5 1,9.5" fill="#8cb3f0" stroke="#4868a0" strokeWidth="1.2" strokeLinejoin="round" />
              <polygon points="7,2.6 10.5,8 3.5,8" fill="#d4e6ff" />
            </svg>
          </button>

          <div ref={trackRef} className="relative my-0.5 w-2 flex-1 rounded-full border border-[#a9b7cc] bg-gradient-to-r from-[#cfd8e3] via-[#e6ecf2] to-[#cfd8e3]">
            <div
              onPointerDown={onThumbPointerDown}
              style={{ top: `${info.topPct}%`, height: `${info.heightPct}%` }}
              className="touch-none absolute -left-[1.5px] -right-[1.5px] cursor-grab rounded-full border border-[#4d6fa8] bg-gradient-to-r from-[#cce0fc] via-[#6d9be3] to-[#9bc0f5] shadow-[inset_0_2px_2px_#ffffff,inset_0_-2px_2px_#4f74b3] active:cursor-grabbing"
            />
          </div>

          <button
            type="button"
            aria-label="向下捲動"
            onClick={() => stepScroll(90)}
            className="flex h-3 w-3.5 shrink-0 items-center justify-center active:scale-90"
          >
            <svg width="13" height="10" viewBox="0 0 14 11">
              <polygon points="7,10 13,1.5 1,1.5" fill="#8cb3f0" stroke="#4868a0" strokeWidth="1.2" strokeLinejoin="round" />
              <polygon points="7,8.4 10.5,3 3.5,3" fill="#d4e6ff" />
            </svg>
          </button>
        </div>
      ) : null}
    </div>
  )
}
