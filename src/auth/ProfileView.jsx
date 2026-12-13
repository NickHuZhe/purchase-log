import { WindowPanel } from '../ui'

function SlimeAvatar() {
  return (
    <div className="flex h-full min-h-[132px] w-full flex-col items-center justify-center rounded-[2px] border border-[#8d9cb8] bg-gradient-to-b from-[#eef6ff] to-[#d5e6fb] p-2">
      <svg viewBox="0 0 80 72" aria-label="預設史萊姆大頭照" className="h-20 w-20">
        <defs>
          <radialGradient id="slimeBody" cx="38%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#a5d8ff" />
            <stop offset="55%" stopColor="#339af0" />
            <stop offset="100%" stopColor="#1864ab" />
          </radialGradient>
        </defs>
        <ellipse cx="40" cy="65" rx="28" ry="4.5" fill="#1864ab" opacity="0.18" />
        <path
          d="M40 7 C43 18, 68 26, 68 47 C68 60, 56 64, 40 64 C24 64, 12 60, 12 47 C12 26, 37 18, 40 7 Z"
          fill="url(#slimeBody)"
          stroke="#1864ab"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <ellipse cx="28" cy="30" rx="6" ry="3.5" transform="rotate(-25 28 30)" fill="#ffffff" opacity="0.75" />
        <circle cx="24" cy="37" r="2" fill="#ffffff" opacity="0.65" />
        <ellipse cx="31" cy="46" rx="2.8" ry="3.6" fill="#102a43" />
        <ellipse cx="49" cy="46" r="2.8" ry="3.6" fill="#102a43" />
        <circle cx="30" cy="45" r="1" fill="#ffffff" />
        <circle cx="48" cy="45" r="1" fill="#ffffff" />
        <path d="M35 53 Q40 57 45 53" fill="none" stroke="#102a43" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="23" cy="50" rx="3.2" ry="1.8" fill="#ff8787" opacity="0.55" />
        <ellipse cx="57" cy="50" rx="3.2" ry="1.8" fill="#ff8787" opacity="0.55" />
      </svg>
    </div>
  )
}

function FieldBox({ label, value }) {
  return (
    <div className="min-w-0 rounded-[2px] border border-stone-200 bg-stone-50/80 px-2.5 py-1.5">
      <p className="text-[11px] text-stone-500">{label}</p>
      <p className="truncate text-sm font-medium tabular-nums text-[#1f2b40]">{value || '未填寫'}</p>
    </div>
  )
}

export function ProfileView({ user }) {
  return (
    <WindowPanel title="人事資料">
      <div className="space-y-3">
        <div className="grid grid-cols-[1fr_6.5rem] gap-2.5">
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <FieldBox label="中文姓名" value={user?.name} />
              <FieldBox label="員工編號" value={user?.staffCode || '尚未編號'} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <FieldBox label="出生日期" value={user?.birthDate} />
              <FieldBox label="職務稱號" value={user?.role === 'owner' ? '店長 / 管理員' : '店內同仁'} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <FieldBox label="身份證號" value={user?.nationalId} />
              <FieldBox label="到職日期" value={user?.hireDate} />
            </div>
          </div>

          <SlimeAvatar />
        </div>

        <FieldBox label="薪轉資料" value={user?.bankAccount} />

        <div className="border-t border-stone-200 pt-1" />

        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#1f2b40]">緊急聯絡人資訊</p>
          <div className="grid grid-cols-3 gap-2">
            <FieldBox label="姓名" value={user?.emergencyName} />
            <FieldBox label="電話" value={user?.emergencyPhone} />
            <FieldBox label="關係" value={user?.emergencyRelation} />
          </div>
        </div>
      </div>
    </WindowPanel>
  )
}
