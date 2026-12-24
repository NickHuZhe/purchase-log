import { useState } from 'react'
import { Modal, RoBanner, RoMiniBtn } from '../ui'

const PIXEL_NUM = {
  textShadow: '-1px -1px 0 #1f2b40, 1px -1px 0 #1f2b40, -1px 1px 0 #1f2b40, 1px 1px 0 #1f2b40',
}

function RoSlotIcon({ file, label, isLogout = false }) {
  const [missing, setMissing] = useState(false)

  if (!missing) {
    return (
      <img
        src={`/ro-icons/${file}`}
        alt={label}
        onError={() => setMissing(true)}
        style={{ imageRendering: 'pixelated' }}
        className="h-6 w-6 object-contain"
      />
    )
  }

  // 尚未放入真實 PNG 圖檔時的優雅降級顯示：經典 RO 四角紅寶石微縮標籤框（絕不破圖）
  return (
    <div
      className={`relative flex h-6 w-6 items-center justify-center rounded-[2px] border text-[10px] font-bold tracking-tighter ${
        isLogout
          ? 'border-[#8f2d2d] bg-gradient-to-b from-[#4a1c24] to-[#2e1015] text-[#ffd8d8]'
          : 'border-[#3b4e7a] bg-gradient-to-b from-[#2f3c63] to-[#1e2742] text-[#eef5ff]'
      }`}
    >
      <span className="absolute top-0 left-0 h-1 w-1 bg-[#ff7b39]" />
      <span className="absolute top-0 right-0 h-1 w-1 bg-[#ff7b39]" />
      <span className="absolute bottom-0 left-0 h-1 w-1 bg-[#ff7b39]" />
      <span className="absolute bottom-0 right-0 h-1 w-1 bg-[#ff7b39]" />
      <span>{label}</span>
    </div>
  )
}

export function AccountMenu({
  activeTab = 'notice',
  onOpenProfile,
  onOpenNotice,
  onOpenSuppliers,
  onOpenList,
  onOpenCash,
  onLogout,
}) {
  const [logoutAsk, setLogoutAsk] = useState(false)

  const slots = [
    { key: 'notice', num: '1', name: '公告', file: 'notice.png', onClick: onOpenNotice },
    { key: 'suppliers', num: '2', name: '廠商', file: 'suppliers.png', onClick: onOpenSuppliers },
    { key: 'list', num: '3', name: '進貨', file: 'list.png', onClick: onOpenList },
    { key: 'cash', num: '4', name: '盤點', file: 'cash.png', onClick: onOpenCash },
    { key: 'profile', num: '5', name: '人事', file: 'profile.png', onClick: onOpenProfile },
  ]

  return (
    <>
      <div className="flex w-full items-stretch overflow-hidden rounded-[4px] border border-[#6f82a3] bg-gradient-to-b from-[#ffffff] to-[#edf2fa] p-0.5 shadow-[inset_0_1px_0_#ffffff]">
        <div className="flex w-3.5 shrink-0 items-center justify-center rounded-l-[2px] border-r border-[#c5d1e6] bg-[#e9eef6] font-mono text-[10px] font-bold text-stone-500 select-none">
          1
        </div>

        <div className="grid min-w-0 flex-1 grid-cols-8 gap-0.5 pl-0.5">
          {slots.map((s) => {
            const isOn = activeTab === s.key
            return (
              <button
                key={s.key}
                type="button"
                onClick={s.onClick}
                title={s.name}
                className={`relative flex flex-col items-center justify-center rounded-[2px] border py-0.5 transition-colors ${
                  isOn
                    ? 'border-[#3f66ab] bg-gradient-to-b from-[#d8e8ff] to-[#a6c8fa] shadow-[inset_0_0_0_1px_#ffffff]'
                    : 'border-[#9aa8c2] bg-white hover:bg-[#f4f7fd] active:bg-[#dce6f7]'
                }`}
              >
                <div className="relative flex h-6 w-6 items-center justify-center">
                  <RoSlotIcon file={s.file} label={s.name} />
                  <span
                    style={PIXEL_NUM}
                    className="pointer-events-none absolute -bottom-0.5 right-0 font-mono text-[9px] font-black leading-none text-white"
                  >
                    {s.num}
                  </span>
                </div>
                <span className={`mt-0.5 text-[9.5px] leading-none ${isOn ? 'font-bold text-[#1f2b40]' : 'font-medium text-stone-600'}`}>
                  {s.name}
                </span>
              </button>
            )
          })}

          <div className="rounded-[2px] border border-[#c5d1e6] bg-[#f8faff] shadow-[inset_0_1px_2px_rgba(31,43,64,0.06)]" aria-hidden="true" />
          <div className="rounded-[2px] border border-[#c5d1e6] bg-[#f8faff] shadow-[inset_0_1px_2px_rgba(31,43,64,0.06)]" aria-hidden="true" />

          <button
            type="button"
            onClick={() => setLogoutAsk(true)}
            title="登出"
            className="relative flex flex-col items-center justify-center rounded-[2px] border border-[#9aa8c2] bg-white py-0.5 transition-colors hover:bg-red-50/60 active:bg-red-100"
          >
            <div className="relative flex h-6 w-6 items-center justify-center">
              <RoSlotIcon file="logout.png" label="登出" isLogout />
              <span
                style={PIXEL_NUM}
                className="pointer-events-none absolute -bottom-0.5 right-0 font-mono text-[9px] font-black leading-none text-white"
              >
                0
              </span>
            </div>
            <span className="mt-0.5 text-[9.5px] font-medium leading-none text-red-700">登出</span>
          </button>
        </div>
      </div>

      <Modal open={logoutAsk} title="確認登出帳號" onClose={() => setLogoutAsk(false)}>
        <div className="space-y-2.5 text-xs text-[#1f2b40]">
          <RoBanner>確定要離開目前帳號並返回登入畫面嗎？</RoBanner>
          <div className="flex items-center justify-end gap-1.5 border-t border-[#c5d1e6] pt-2">
            <RoMiniBtn onClick={() => setLogoutAsk(false)}>取消</RoMiniBtn>
            <RoMiniBtn
              onClick={() => {
                setLogoutAsk(false)
                onLogout?.()
              }}
              className="border-red-300 font-semibold text-red-700"
            >
              確認登出
            </RoMiniBtn>
          </div>
        </div>
      </Modal>
    </>
  )
}
