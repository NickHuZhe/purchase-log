import { useState } from 'react'
import { Modal, RoBanner, RoMiniBtn } from '../ui'

const PIXEL_NUM = {
  textShadow: '-1px -1px 0 #1f2b40, 1px -1px 0 #1f2b40, -1px 1px 0 #1f2b40, 1px 1px 0 #1f2b40',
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
    {
      key: 'notice',
      num: '1',
      name: '公告',
      onClick: onOpenNotice,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24">
          <rect x="4" y="4" width="16" height="16" rx="3" fill="#ffe89e" stroke="#8a5a19" strokeWidth="1.5" />
          <path d="M7 8h10M7 12h10M7 16h6" stroke="#8a5a19" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="17.5" cy="6.5" r="2.2" fill="#ff6b6b" />
        </svg>
      ),
    },
    {
      key: 'suppliers',
      num: '2',
      name: '廠商',
      onClick: onOpenSuppliers,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24">
          <rect x="3" y="6" width="18" height="14" rx="2" fill="#d99b52" stroke="#6e4113" strokeWidth="1.5" />
          <path d="M3 11h18M9 6v14M15 6v14" stroke="#6e4113" strokeWidth="1.3" />
          <circle cx="17.5" cy="16.5" r="3.2" fill="#ffd43b" stroke="#8a5a19" strokeWidth="1.2" />
        </svg>
      ),
    },
    {
      key: 'list',
      num: '3',
      name: '進貨',
      onClick: onOpenList,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24">
          <rect x="5" y="3" width="14" height="18" rx="2" fill="#74a8f2" stroke="#284682" strokeWidth="1.5" />
          <rect x="7.5" y="6" width="9" height="4" rx="1" fill="#ffffff" />
          <path d="M8 13h8M8 16.5h6" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      key: 'cash',
      num: '4',
      name: '盤點',
      onClick: onOpenCash,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24">
          <path d="M7 9 C5 12, 5 19, 12 19 C19 19, 19 12, 17 9 L15 6 L9 6 Z" fill="#ffd43b" stroke="#8a5a19" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M8.5 9h7" stroke="#c92a2a" strokeWidth="1.8" strokeLinecap="round" />
          <text x="12" y="16" textAnchor="middle" fontSize="7.5" fontWeight="bold" fill="#8a5a19">$</text>
        </svg>
      ),
    },
    {
      key: 'profile',
      num: '5',
      name: '人事',
      onClick: onOpenProfile,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 22">
          <ellipse cx="12" cy="14" rx="8.5" ry="6.5" fill="#ff9ec2" stroke="#a64d70" strokeWidth="1.4" />
          <path d="M12 7.5 C11 4.5, 14 3.5, 13 7.5" fill="none" stroke="#a64d70" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="9.2" cy="13" r="1.1" fill="#4a1d30" />
          <circle cx="14.8" cy="13" r="1.1" fill="#4a1d30" />
          <path d="M11 15.2 Q12 16.2 13 15.2" fill="none" stroke="#4a1d30" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      ),
    },
  ]

  return (
    <>
      <div className="flex w-full items-stretch overflow-hidden rounded-[4px] border border-[#6f82a3] bg-gradient-to-b from-[#ffffff] to-[#edf2fa] p-0.5 shadow-[inset_0_1px_0_#ffffff]">
        {/* RO 快捷欄左側直立灰底欄號 */}
        <div className="flex w-3.5 shrink-0 items-center justify-center rounded-l-[2px] border-r border-[#c5d1e6] bg-[#e9eef6] font-mono text-[10px] font-bold text-stone-500 select-none">
          1
        </div>

        {/* 8 格 RO 快捷技能插槽 */}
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
                  {s.icon}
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

          {/* 2 格 RO 經典純白凹陷空插槽 */}
          <div className="rounded-[2px] border border-[#c5d1e6] bg-[#f8faff] shadow-[inset_0_1px_2px_rgba(31,43,64,0.06)]" aria-hidden="true" />
          <div className="rounded-[2px] border border-[#c5d1e6] bg-[#f8faff] shadow-[inset_0_1px_2px_rgba(31,43,64,0.06)]" aria-hidden="true" />

          {/* 最後一格：登出（帶二次確認防誤觸） */}
          <button
            type="button"
            onClick={() => setLogoutAsk(true)}
            title="登出"
            className="relative flex flex-col items-center justify-center rounded-[2px] border border-[#9aa8c2] bg-white py-0.5 transition-colors hover:bg-red-50/60 active:bg-red-100"
          >
            <div className="relative flex h-6 w-6 items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="8" fill="#ffe3e3" stroke="#c92a2a" strokeWidth="1.5" />
                <path d="M12 6v5M8.5 8.5a5.5 5.5 0 1 0 7 0" fill="none" stroke="#c92a2a" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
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
