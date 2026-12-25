import { useEffect, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { supabase } from '../storage/supabase'
import { Button, Modal, RoBanner, RoMiniBtn, RoQuestRow, RoScrollBox, RoSectionDot, RoSelectDialog, SelectBox } from '../ui'

import { DEFAULT_ROLE_PERMS, ROLES, getRoleMeta, isSuperGM } from './permissions'

const PORING_GALLERY = [
  { file: 'Poring.webp', name: '波利（預設）' },
  { file: 'Drops.webp', name: '土波利' },
  { file: 'Poporing.webp', name: '波波利' },
  { file: 'Marin.webp', name: '冰波利' },
  { file: 'Mastering.webp', name: '波利之王' },
  { file: 'Angeling.webp', name: '天使波利' },
  { file: 'Deviling.webp', name: '惡魔波利' },
  { file: 'Ghostring.webp', name: '幽靈波利' },
]

const SlimeAvatar = ({ src, editable, onPick }) => {
  const displaySrc = src || '/ro-icons/Poring.webp'
  const isSprite = displaySrc.startsWith('/ro-icons/')
  return (
    <button
      type="button"
      disabled={!editable}
      onClick={onPick}
      className={`group relative flex h-full min-h-[132px] w-full items-center justify-center overflow-hidden rounded-[2px] border border-[#8d9cb8] bg-gradient-to-b from-[#eef6ff] to-[#d5e6fb] ${isSprite ? 'p-2' : 'p-0'} ${editable ? 'cursor-pointer active:opacity-90' : 'cursor-default'}`}
    >
      <img
        src={displaySrc}
        alt="大頭照"
        style={isSprite ? { imageRendering: 'pixelated' } : undefined}
        className={isSprite ? 'h-20 w-20 object-contain' : 'h-full w-full object-cover'}
      />
      {editable ? (
        <span className="absolute inset-x-0 bottom-0 bg-[#1f2b40]/75 py-0.5 text-center text-[10px] font-medium text-white">
          更換頭像
        </span>
      ) : null}
    </button>
  )
}

const FieldBox = ({ label, value }) => (
  <div className="min-w-0 rounded-[2px] border border-stone-200 bg-stone-50/80 px-1.5 sm:px-2 py-1.5">
    <p className="whitespace-nowrap text-[11px] text-stone-500">{label}</p>
    <p className="truncate text-[11.5px] sm:text-xs font-semibold tabular-nums tracking-tight text-[#1f2b40]">{value || '未填寫'}</p>
  </div>
)

const EditInput = ({ label, value, onChange, placeholder = '', maxLength, readOnly = false }) => (
  <div className="min-w-0">
    <label className="mb-0.5 block text-[11px] text-stone-500">{label}</label>
    <input type="text" value={value} readOnly={readOnly} maxLength={maxLength} onChange={(e) => onChange?.(e.target.value)} placeholder={placeholder} className={`h-9 w-full rounded-[2px] border px-2 text-sm tabular-nums ${readOnly ? 'border-stone-200 bg-stone-100 text-stone-500' : 'border-[#6f82a3] bg-[#f8faff] text-[#1f2b40]'}`} />
  </div>
)

const formatPhone = (raw) => {
  const d = String(raw || '').replace(/\D/g, '').slice(0, 10)
  if (d.length <= 4) return d
  if (d.length <= 7) return `${d.slice(0, 4)}-${d.slice(4)}`
  return `${d.slice(0, 4)}-${d.slice(4, 7)}-${d.slice(7)}`
}

const formatBankAcc = (raw) => {
  const d = String(raw || '').replace(/\D/g, '').slice(0, 14)
  if (d.length <= 3) return d
  if (d.length <= 6) return `${d.slice(0, 3)}-${d.slice(3)}`
  if (d.length <= 13) return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`
  return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6, 13)}-${d.slice(13)}`
}

const formatRoc7 = (raw) => {
  const d = raw.replace(/\D/g, '').slice(0, 7)
  if (d.length <= 3) return d
  if (d.length <= 5) return `${d.slice(0, 3)}/${d.slice(3)}`
  return `${d.slice(0, 3)}/${d.slice(3, 5)}/${d.slice(5)}`
}

const ProfileCard = ({ data, editable = false, onPickAvatar }) => {
  const code = (data?.email || '').replace(/@store\.(local|app)$/, '')
  return (
    <div className="space-y-3">
            <div className="grid grid-cols-[1fr_5.25rem] sm:grid-cols-[1fr_6.5rem] gap-2">
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2"><FieldBox label="中文姓名" value={data?.name} /><FieldBox label="員工編號" value={code} /></div>
                <div className="grid grid-cols-2 gap-2"><FieldBox label="出生日期" value={data?.birthDate} />{(() => {
    const m = getRoleMeta(data?.jobTitle, data?.role)
    return (
      <div className="min-w-0 rounded-[2px] border border-stone-200 bg-stone-50/80 px-2.5 py-1.5">
        <p className="text-[11px] text-stone-500">職務稱號</p>
        <p className="truncate text-sm font-medium text-[#1f2b40]">{data?.jobTitle || m.label}</p>
        <p className="truncate text-[10px] leading-tight text-stone-400">{m.en}</p>
      </div>
    )
  })()}</div>
                <div className="grid grid-cols-2 gap-2"><FieldBox label="身分證號" value={data?.nationalId} /><FieldBox label="聯絡電話" value={formatPhone(data?.phone)} /></div>
              </div>
              <SlimeAvatar src={data?.avatarUrl || data?.avatar_url} editable={editable} onPick={onPickAvatar} />
            </div>
            <div className="space-y-2">
              <RoSectionDot title="薪轉資料" />
              <div className="grid grid-cols-[4.25rem_5.25rem_1fr] gap-1.5">
                <FieldBox label="銀行代號" value={data?.bankCode} />
                <FieldBox label="分行名稱" value={data?.bankBranch} />
                <FieldBox label="銀行帳號" value={formatBankAcc(data?.bankAccount)} />
              </div>
            </div>
            <div className="border-t border-stone-200 pt-1" />
            <div className="space-y-2">
              <RoSectionDot title="緊急聯絡人資訊" />
              <div className="grid grid-cols-[4.25rem_5.25rem_1fr] gap-1.5"><FieldBox label="姓名" value={data?.emergencyName} /><FieldBox label="關係" value={data?.emergencyRelation} /><FieldBox label="聯絡電話" value={formatPhone(data?.emergencyPhone)} /></div>
            </div>
    </div>
  )
}

export function ProfileView({ open, user, perms = {}, permMap = {}, onUpdatePermMap, onUpdateUser, onClose }) {
  const [editing, setEditing] = useState(false)
  const [addStaffOpen, setAddStaffOpen] = useState(false)
  const [roleOpen, setRoleOpen] = useState(false)
  const [controlOpen, setControlOpen] = useState(false)
  const [controlRole, setControlRole] = useState('兼職 PT')
  const [form, setForm] = useState({})
  const [staffList, setStaffList] = useState([])
  const [newAcc, setNewAcc] = useState('')
  const [newPwd, setNewPwd] = useState('')
  const [newName, setNewName] = useState('')
  const [newTitle, setNewTitle] = useState('兼職 PT')
  const [selectedStaffId, setSelectedStaffId] = useState('')
  const [viewTarget, setViewTarget] = useState(null)

  async function handleUnbindDevice(target) {
    if (!target?.id || !supabase) return
    const { error } = await supabase.from('staff_profiles').update({ bound_device_id: '', bound_device_info: '' }).eq('id', target.id)
    if (error) return setErr('解除裝置綁定失敗：' + error.message)
    setStaffList((prev) => prev.map((s) => (s.id === target.id ? { ...s, bound_device_id: '', bound_device_info: '' } : s)))
    setMsg(`已解除「${target.name}」的裝置綁定，下次登入將自動綁定新裝置`)
  }
  const [pwdOpen, setPwdOpen] = useState(false)
  const [oldPwd, setOldPwd] = useState('')
  const [pwdVerified, setPwdVerified] = useState(false)
  const [pwdChecking, setPwdChecking] = useState(false)
  const [pwd1, setPwd1] = useState('')
  const [pwd2, setPwd2] = useState('')
  const [avatarTarget, setAvatarTarget] = useState(null)
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false)

  async function saveAvatarValue(val) {
    const target = avatarTarget || user
    if (!gmMode || !target?.id || !supabase) return
    const { error } = await supabase.from('staff_profiles').upsert({ id: target.id, name: target.name, role: target.role, avatar_url: val })
    if (error) return setErr('頭像儲存失敗：' + error.message)
    if (target.id === user.id) {
      onUpdateUser?.({ ...user, avatarUrl: val })
    } else {
      setViewTarget((prev) => (prev && prev.id === target.id ? { ...prev, avatar_url: val, avatarUrl: val } : prev))
      setStaffList((prev) => prev.map((s) => (s.id === target.id ? { ...s, avatar_url: val } : s)))
    }
    setAvatarPickerOpen(false)
    setMsg('大頭照已更新')
  }
  const fileRef = useRef(null)

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    const target = avatarTarget || user
    if (!gmMode || !file || !target?.id || !supabase) return
    const img = new Image()
    img.src = URL.createObjectURL(file)
    await new Promise((res) => { img.onload = res })
    const canvas = document.createElement('canvas')
    canvas.width = 200; canvas.height = 200
    const side = Math.min(img.width, img.height)
    const sx = (img.width - side) / 2
    const sy = (img.height - side) / 2
    canvas.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, 200, 200)
    URL.revokeObjectURL(img.src)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8)
    await saveAvatarValue(dataUrl)
  }

  async function handleVerifyOldPwd(e) {
    e.preventDefault()
    if (!oldPwd) return setErr('請輸入當前密碼')
    if (!user?.email || !supabase) return setErr('無法驗證目前帳號')
    setErr('')
    setPwdChecking(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: user.email, password: oldPwd })
      if (error) return setErr('當前密碼錯誤，請重新確認')
      setPwdVerified(true)
      setErr('')
    } finally {
      setPwdChecking(false)
    }
  }

  async function handleChangeMyPwd(e) {
    e.preventDefault()
    if (!pwdVerified) return handleVerifyOldPwd(e)
    if (pwd1.length < 6) return setErr('新密碼至少需要 6 碼')
    if (pwd1 === oldPwd) return setErr('新密碼不可與當前密碼相同')
    if (pwd1 !== pwd2) return setErr('兩次輸入的新密碼不一致')
    setPwdChecking(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: pwd1 })
      if (error) return setErr('修改密碼失敗：' + error.message)
      setPwdOpen(false); setOldPwd(''); setPwdVerified(false); setPwd1(''); setPwd2(''); setErr(''); setMsg('登入密碼已更新')
    } finally {
      setPwdChecking(false)
    }
  }
  const [roleTarget, setRoleTarget] = useState(null)
  const [returnConfirmTarget, setReturnConfirmTarget] = useState(null)
  const [pendingRoleChange, setPendingRoleChange] = useState(null)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const canAddStaff = Boolean(perms.staffAdd)
  const canManageRole = Boolean(perms.staffRole)
  const canViewStaff = Boolean(perms.staffView)
  const canUnlockStaff = Boolean(perms.staffUnlock)
  const gmMode = isSuperGM(user)
  const profileLocked = !canManageRole && !gmMode && Boolean(user?.createdAt && (Date.now() - new Date(user.createdAt).getTime()) > 7 * 24 * 60 * 60 * 1000)
  const staffCode = (user?.email || '').replace(/@store\.(local|app)$/, '')

  useEffect(() => {
    if (!open || !user) return
    setEditing(false); setAddStaffOpen(false); setRoleOpen(false); setControlOpen(false); setSelectedStaffId(''); setViewTarget(null); setRoleTarget(null); setReturnConfirmTarget(null); setPendingRoleChange(null); setMsg(''); setErr('')
    setForm({
      name: user.name || '', birthDate: user.birthDate || '', jobTitle: user.jobTitle || '',
      nationalId: user.nationalId || '', phone: formatPhone(user.phone),
      bankCode: user.bankCode || '', bankBranch: user.bankBranch || '', bankAccount: formatBankAcc(user.bankAccount),
      emergencyName: user.emergencyName || '', emergencyPhone: formatPhone(user.emergencyPhone), emergencyRelation: user.emergencyRelation || '',
    })
    if ((canAddStaff || canManageRole) && supabase) {
      supabase.from('staff_profiles').select('*').order('created_at').then(({ data }) => { if (data) setStaffList(data) })
    }
  }, [open, user, (canAddStaff || canManageRole)])

  async function handleSaveProfile(e) {
    e.preventDefault(); setErr('')
    const cName = form.name.trim(), cBirth = form.birthDate.trim(), cNid = form.nationalId.trim().toUpperCase()
    const cPhone = form.phone.trim(), cEname = form.emergencyName.trim(), cEphone = form.emergencyPhone.trim(), cErel = form.emergencyRelation.trim()
    if (!/^[\u4e00-\u9fa5]{2,4}$/.test(cName)) return setErr('中文姓名僅限 2～4 個中文字')
    if (cBirth && !/^\d{3}\/\d{2}\/\d{2}$/.test(cBirth)) return setErr('出生日期須為 7 位數字（xxx/xx/xx）')
    if (cNid && !/^[A-Z]\d{9}$/.test(cNid)) return setErr('身分證號須為首位英文＋後 9 碼數字')
    if (cPhone && !/^\d{10}$/.test(cPhone)) return setErr('聯絡電話須為 10 碼數字')
    if (cEname && !/^[\u4e00-\u9fa5]{2,4}$/.test(cEname)) return setErr('緊急聯絡人姓名僅限 2～4 個中文字')
    if (cEphone && !/^\d{10}$/.test(cEphone)) return setErr('緊急聯絡人電話須為 10 碼數字')
    if (!supabase || !user?.id) return
    const p = {
      name: cName, birth_date: cBirth, national_id: cNid, phone: cPhone,
      bank_code: form.bankCode.trim(), bank_branch: form.bankBranch.trim(), bank_account: form.bankAccount.trim(),
      emergency_name: cEname, emergency_phone: cEphone, emergency_relation: cErel,
    }
    const { error } = await supabase.from('staff_profiles').update(p).eq('id', user.id)
    if (error) return setErr('儲存失敗：' + error.message)
    onUpdateUser?.({
      name: p.name, birthDate: p.birth_date, nationalId: p.national_id, phone: p.phone,
      bankCode: p.bank_code, bankBranch: p.bank_branch, bankAccount: p.bank_account,
      emergencyName: p.emergency_name, emergencyPhone: p.emergency_phone, emergencyRelation: p.emergency_relation,
    })
    setEditing(false); setMsg('人事資料已儲存')
  }

  async function handleCreateStaff(e) {
    e.preventDefault(); setErr('')
    const cleanAcc = newAcc.trim(), cleanName = newName.trim()
    if (!/^[\u4e00-\u9fa5]{2,4}$/.test(cleanName)) return setErr('同仁中文姓名僅限 2～4 個中文字')
    if (!cleanAcc || newPwd.length < 6) return setErr('請輸入員工編號（帳號）與至少 6 碼密碼')
    const email = cleanAcc.includes('@') ? cleanAcc : `${cleanAcc}@store.app`
    const temp = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
    const { data, error } = await temp.auth.signUp({ email, password: newPwd, options: { data: { display_name: cleanName } } })
    if (error || !data?.user) return setErr('建立失敗：' + (error?.message || '請確認已關閉信箱驗證'))
    const safeTitle = (newTitle === '兼職 PT' || newTitle === '正職 CS') ? newTitle : '兼職 PT'
    const meta = getRoleMeta(safeTitle, 'staff')
    const row = { id: data.user.id, email, name: cleanName, role: meta.sys, job_title: meta.label, created_at: new Date().toISOString() }
    const { error: dbErr } = await supabase.from('staff_profiles').upsert(row)
    if (dbErr) return setErr('權限寫入失敗：' + dbErr.message)
    setStaffList((prev) => [...prev, row])
    setNewAcc(''); setNewPwd(''); setNewName(''); setNewTitle('兼職 PT'); setMsg(`已新增同仁「${cleanName}」`)
  }

  async function handleReturnEdit(staff) {
    if (!supabase || !staff) return
    const nowIso = new Date().toISOString()
    const { error } = await supabase.from('staff_profiles').update({ created_at: nowIso }).eq('id', staff.id)
    if (error) return setErr('退回失敗：' + error.message)
    setStaffList((prev) => prev.map((s) => (s.id === staff.id ? { ...s, created_at: nowIso } : s)))
    setErr('')
    setMsg(`已退回「${staff.name}」並重新開放 7 日編輯權限`)
  }

  async function handleStaffUpdate(targetId, patch) {
    if (!supabase) return
    const { error } = await supabase.from('staff_profiles').update(patch).eq('id', targetId)
    if (error) return setErr('更新失敗：' + error.message)
    setStaffList((prev) => prev.map((s) => (s.id === targetId ? { ...s, ...patch } : s)))
    if (targetId === user?.id) {
      onUpdateUser?.({ ...(patch.role ? { role: patch.role } : {}), ...(patch.job_title !== undefined ? { jobTitle: patch.job_title } : {}) })
    }
    setMsg('已儲存職稱與權限')
  }

  const setF = (k) => (v) => setForm((p) => ({ ...p, [k]: v }))

  return (
    <Modal
      open={open}
      hideClose={editing}
      title="人事資料"
      headerRight={
        canAddStaff && !editing ? (
          <button
            type="button"
            onClick={() => { setAddStaffOpen(true); setMsg(''); setErr('') }}
            aria-label="新增同仁"
            title="新增同仁"
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#5c7299] bg-gradient-to-b from-[#f8fbff] to-[#c4d5f0] text-[12px] font-black leading-none text-[#1f2b40] shadow-[inset_0_1px_0_#ffffff] active:from-[#c4d5f0] active:to-[#aebfdf]"
          >
            +
          </button>
        ) : null
      }
      onClose={onClose}
    >
      <div className="max-h-[75vh] space-y-3 overflow-y-auto pr-0.5">
        {editing ? (
          <form onSubmit={handleSaveProfile} className="space-y-2.5">
            <div className="grid grid-cols-[1fr_5.25rem] sm:grid-cols-[1fr_6.5rem] gap-2">
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2"><EditInput label="中文姓名" value={form.name} onChange={setF('name')} maxLength={4} placeholder="王小明" /><EditInput label="員工編號" value={staffCode} readOnly /></div>
                <div className="grid grid-cols-2 gap-2"><EditInput label="出生日期" value={form.birthDate} onChange={(v) => setF('birthDate')(formatRoc7(v))} maxLength={9} placeholder="xxx/xx/xx" /><EditInput label="職務稱號" value={getRoleMeta(user?.jobTitle, user?.role).label} readOnly /></div>
                <div className="grid grid-cols-2 gap-2"><EditInput label="身分證號" value={form.nationalId} onChange={(v) => setF('nationalId')(v.toUpperCase())} maxLength={12} placeholder="A123456789" /><EditInput label="聯絡電話" value={form.phone} onChange={(v) => setF('phone')(v.replace(/\D/g, '').slice(0, 10))} maxLength={12} placeholder="0912-345-678" /></div>
              </div>
              <SlimeAvatar />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#1f2b40]">薪轉資料</p>
              <div className="grid grid-cols-[4.25rem_5.25rem_1fr] gap-1.5">
                <EditInput label="銀行代號" value={form.bankCode} onChange={(v) => setF('bankCode')(v.replace(/\D/g, '').slice(0, 3))} maxLength={3} placeholder="807" />
                <EditInput label="分行名稱" value={form.bankBranch} onChange={setF('bankBranch')} placeholder="彰化分行" />
                <EditInput label="銀行帳號" value={form.bankAccount} onChange={(v) => setF('bankAccount')(formatBankAcc(v))} placeholder="123-123-1234567-1" maxLength={17} />
              </div>
            </div>
            <div className="border-t border-stone-200 pt-1" />
            <p className="text-xs font-semibold text-[#1f2b40]">緊急聯絡人資訊</p>
            <div className="grid grid-cols-[4.25rem_5.25rem_1fr] gap-1.5">
              <EditInput label="姓名" value={form.emergencyName} onChange={setF('emergencyName')} maxLength={4} placeholder="王小明" />
              <EditInput label="聯絡電話" value={form.emergencyPhone} onChange={(v) => setF('emergencyPhone')(formatPhone(v))} maxLength={12} placeholder="0912-345-678" />
              <div className="min-w-0"><label className="mb-0.5 block text-[11px] text-stone-500">關係</label><select value={form.emergencyRelation} onChange={(e) => setF('emergencyRelation')(e.target.value)} className="h-9 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-1.5 text-xs tabular-nums tracking-tight text-[#1f2b40]"><option value="">請選擇</option><option value="父親">父親</option><option value="母親">母親</option><option value="配偶">配偶</option><option value="兄弟">兄弟</option><option value="姐妹">姐妹</option><option value="子女">子女</option><option value="親友">親友</option></select></div>
            </div>
            {err ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-xs text-red-700">{err}</p> : null}
            <div className="grid grid-cols-2 gap-2 pt-1"><Button type="button" variant="secondary" onClick={() => { setEditing(false); setErr('') }}>取消</Button><Button type="submit">儲存修改</Button></div>
          </form>
        ) : (
          <div className="space-y-3">
            <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" /><ProfileCard data={user} editable={gmMode} onPickAvatar={() => { setAvatarTarget(user); setAvatarPickerOpen(true); }} />
            <div className="space-y-2">
              {profileLocked ? (
                <p className="rounded-[2px] bg-stone-100 px-3 py-2 text-center text-xs text-stone-500">
                  人事資料建檔已滿 7 日並鎖定，如需異動請洽主管
                </p>
              ) : null}
              <div className="flex flex-wrap items-center justify-end gap-1.5 border-t border-[#c5d1e6] pt-2">
                <RoMiniBtn onClick={() => { setPwdOpen(true); setOldPwd(''); setPwdVerified(false); setPwd1(''); setPwd2(''); setErr('') }}>改密碼</RoMiniBtn>
                {!profileLocked ? <Button type="button" variant="secondary" onClick={() => { setEditing(true); setMsg(''); setErr('') }}>編輯</Button> : null}
                {canManageRole ? <Button type="button" variant="secondary" onClick={() => { setRoleOpen(true); setMsg(''); setErr('') }}>職稱與權限</Button> : null}
                {gmMode ? <Button type="button" onClick={() => { setControlOpen(true); setMsg(''); setErr('') }}>總控室</Button> : null}
              </div>
            </div>
          </div>
        )}
        {msg && !editing ? <p className="rounded-[2px] bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{msg}</p> : null}
        {err && !editing ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-xs text-red-700">{err}</p> : null}
        </div>
      <Modal open={avatarPickerOpen} title={`更換頭像（${(avatarTarget || user)?.name || ''}）`} onClose={() => setAvatarPickerOpen(false)}>
        <div className="space-y-2.5 text-xs text-[#1f2b40]">
          <RoBanner>點擊選擇 RO 波利角色頭像，或從裝置上傳照片。</RoBanner>
          <div className="grid grid-cols-4 gap-1.5">
            {PORING_GALLERY.map((item) => {
              const path = `/ro-icons/${item.file}`
              const current = ((avatarTarget || user)?.avatarUrl || (avatarTarget || user)?.avatar_url || '/ro-icons/Poring.webp') === path
              return (
                <button
                  key={item.file}
                  type="button"
                  onClick={() => saveAvatarValue(path)}
                  className={`flex flex-col items-center justify-center rounded-[3px] border p-1.5 transition-colors ${
                    current
                      ? 'border-[#4a6ba3] bg-gradient-to-b from-[#e8f0fc] via-[#cfe0fa] to-[#b7cef5] font-bold shadow-[inset_0_1px_0_#ffffff]'
                      : 'border-[#8d9cb8] bg-white hover:bg-[#f4f7fd]'
                  }`}
                >
                  <img src={path} alt={item.name} style={{ imageRendering: 'pixelated' }} className="h-11 w-11 object-contain" />
                  <span className="mt-1 truncate text-[10px] text-[#1f2b40]">{item.name}</span>
                </button>
              )
            })}
          </div>
          <div className="flex items-center justify-between border-t border-[#c5d1e6] pt-2">
            <RoMiniBtn onClick={() => fileRef.current?.click()}>上傳自訂照片</RoMiniBtn>
            <RoMiniBtn onClick={() => setAvatarPickerOpen(false)}>取消</RoMiniBtn>
          </div>
        </div>
      </Modal>
      <Modal open={pwdOpen} title="修改登入密碼" onClose={() => { setPwdOpen(false); setErr('') }}>
        <form onSubmit={handleChangeMyPwd} className="space-y-2.5 text-xs text-[#1f2b40]">
          {!pwdVerified ? (
            <>
              <RoBanner>請先輸入當前密碼以驗證身分。</RoBanner>
              <input
                type="password"
                autoComplete="current-password"
                value={oldPwd}
                onChange={(e) => setOldPwd(e.target.value)}
                placeholder="請輸入當前密碼"
                className="h-9 w-full rounded-[2px] border border-[#7083a6] bg-white px-2.5 text-xs"
              />
            </>
          ) : (
            <>
              <RoBanner>身分驗證通過，請輸入新的登入密碼。</RoBanner>
              <input
                type="password"
                autoComplete="new-password"
                value={pwd1}
                onChange={(e) => setPwd1(e.target.value)}
                placeholder="輸入新密碼（至少 6 碼）"
                className="h-9 w-full rounded-[2px] border border-[#7083a6] bg-white px-2.5 text-xs"
              />
              <input
                type="password"
                autoComplete="new-password"
                value={pwd2}
                onChange={(e) => setPwd2(e.target.value)}
                placeholder="再次確認新密碼"
                className="h-9 w-full rounded-[2px] border border-[#7083a6] bg-white px-2.5 text-xs"
              />
            </>
          )}
          {err ? <p role="alert" className="rounded-[2px] bg-red-50 px-2.5 py-1.5 text-xs text-red-700">{err}</p> : null}
          <div className="flex items-center justify-end gap-1.5 border-t border-[#c5d1e6] pt-2">
            <RoMiniBtn onClick={() => setPwdOpen(false)}>取消</RoMiniBtn>
            <RoMiniBtn type="submit" disabled={pwdChecking} className="border-[#4a6ba3] font-semibold">
              {pwdChecking ? '驗證中…' : !pwdVerified ? '下一步' : '確認修改'}
            </RoMiniBtn>
          </div>
        </form>
      </Modal>
      <Modal open={addStaffOpen} title="新增同仁" onClose={() => { setAddStaffOpen(false); setErr('') }}>
        <form onSubmit={handleCreateStaff} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input type="text" maxLength={4} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="王小明" className="h-9 rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-2 text-sm text-[#1f2b40]" />
            <div>
              <select value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="h-9 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-1 text-[11px] tabular-nums tracking-tighter text-[#1f2b40]">
                {ROLES.filter((r) => r.label === '兼職 PT' || r.label === '正職 CS').map((r) => <option key={r.label} value={r.label}>{r.label}</option>)}
              </select>
              <p className="mt-0.5 px-0.5 text-[10px] text-stone-400">{getRoleMeta(newTitle).en}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="text" value={newAcc} onChange={(e) => setNewAcc(e.target.value)} placeholder="員工編號（登入帳號）" className="h-9 rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-2 text-sm text-[#1f2b40]" />
            <input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="密碼（至少 6 碼）" className="h-9 rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-2 text-sm text-[#1f2b40]" />
          </div>
          {err ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-1.5 text-xs text-red-700">{err}</p> : null}
          {msg ? <p className="rounded-[2px] bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800">{msg}</p> : null}
          <Button type="submit" className="w-full">建立同仁帳號</Button>
        </form>
      </Modal>

      <Modal open={roleOpen} title="職稱與權限" onClose={() => { setRoleOpen(false); setErr('') }}>
        <div className="max-h-[65vh] space-y-2.5 overflow-y-auto pr-0.5">
          {err ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-1.5 text-xs text-red-700">{err}</p> : null}
          {msg ? <p className="rounded-[2px] bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800">{msg}</p> : null}
          {staffList.filter((s) => s.id !== user?.id && s.email !== '7777777@store.local').length === 0 ? (
            <p className="text-sm text-stone-500">目前尚無其他同仁帳號，請點擊右上角 ＋ 新增</p>
          ) : (
            <div className="space-y-1.5">
              {staffList.filter((s) => s.id !== user?.id && s.email !== '7777777@store.local' && s.email !== '7777777@store.app').map((s) => {
                const m = getRoleMeta(s.job_title, s.role);
                const label = s.job_title || m.label;
                const shortBadge = label.split(' ').pop();
                const empNo = s.email?.replace(/@store\.(local|app)$/, '') || '';
                const selected = selectedStaffId === s.id;
                const showActions = selected && (canViewStaff || canUnlockStaff || gmMode);
                const profileDone = Boolean(s.phone && s.birthday && s.address && s.bank_account && s.emergency_name && s.emergency_phone);
                return (
                  <div key={s.id} className="space-y-1.5">
                    <RoQuestRow
                      badge={shortBadge}
                      avatarSrc={s.avatar_url || '/ro-icons/Poring.webp'}
                      title={`${s.name}（${empNo}）`}
                      sub={`${label}${s.bound_device_id ? ` · 已綁定(${s.bound_device_info || "裝置"})` : " · 未綁定裝置"}`}
                      checked={profileDone}
                      active={selected}
                      onClick={() => { setSelectedStaffId(selected ? '' : s.id); setMsg(''); setErr('') }}
                    />
                    {showActions ? (
                      <div className="flex items-center justify-end gap-1.5 px-1 pb-1">
                        {canViewStaff ? <RoMiniBtn onClick={() => setViewTarget(s)}>查看</RoMiniBtn> : null}
                        {canUnlockStaff ? <RoMiniBtn onClick={() => setReturnConfirmTarget(s)}>退回</RoMiniBtn> : null}
                        {(canUnlockStaff || gmMode) && s.bound_device_id ? <RoMiniBtn onClick={() => handleUnbindDevice(s)}>解綁裝置</RoMiniBtn> : null}
                        {gmMode ? <RoMiniBtn onClick={() => setRoleTarget(s)} className="border-[#4a6ba3] font-semibold">職位調整</RoMiniBtn> : null}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Modal>
      <Modal open={controlOpen} title="總控室 · 職位權限設定" onClose={() => { setControlOpen(false); setErr('') }}>
        <div className="max-h-[72vh] space-y-3 overflow-y-auto pr-0.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="shrink-0 font-mono text-[11px] font-black text-[#1f2b40]">ROLE</span>
            <div className="min-w-0 flex-1">
              <SelectBox
                compact
                value={controlRole}
                dialogTitle="選擇要設定權限的職位"
                options={ROLES.filter((r) => r.label !== 'GM').map((r) => ({
                  value: r.label,
                  label: `${r.label}（${r.en}）`,
                  hint: `系統層級：${r.sys === 'owner' ? '店務主管層（Owner）' : '門市夥伴層（Staff）'}\n確認後可自由調整此職級的各項操作權限。`,
                }))}
                onChange={(val) => { setControlRole(val); setMsg(''); setErr('') }}
              />
            </div>
          </div>

          {(() => {
            const savedRole = permMap[controlRole] || {}
            const curPerms = {
              ...DEFAULT_ROLE_PERMS['兼職 PT'],
              ...(DEFAULT_ROLE_PERMS[controlRole] || {}),
              ...savedRole,
              ...(savedRole.staffAdd === undefined && savedRole.staffManage !== undefined ? { staffAdd: Boolean(savedRole.staffManage) } : {}),
              ...(savedRole.staffRole === undefined && savedRole.staffManage !== undefined ? { staffRole: Boolean(savedRole.staffManage) } : {}),
            }
            async function togglePerm(key, nextVal) {
              const updatedPerms = { ...curPerms, [key]: nextVal }
              const nextMap = { ...permMap, [controlRole]: updatedPerms }
              onUpdatePermMap?.(nextMap)
              const { error } = await supabase.from('role_permissions').upsert({ job_title: controlRole, perms: updatedPerms, updated_at: new Date().toISOString() })
              if (error) setErr('儲存失敗：' + error.message)
              else setMsg(`已更新「${controlRole}」權限`)
            }
            const btnCls = (on) => `h-7 rounded-[2px] border px-2 text-xs font-medium transition-colors ${on ? "border-[#2b3f66] bg-[#3f5a8c] text-white" : "border-stone-300 bg-white text-stone-400"}`
            return (
              <div className="divide-y divide-stone-200 rounded-[2px] border border-stone-200 bg-stone-50 px-2.5">
                <div className="flex items-center justify-between gap-2 py-2">
                  <span className="font-semibold text-[#1f2b40]">店內公告</span>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => togglePerm('noticeWrite', !curPerms.noticeWrite)} className={btnCls(curPerms.noticeWrite)}>新增 / 編輯</button>
                    <button type="button" onClick={() => togglePerm('noticeDel', !curPerms.noticeDel)} className={btnCls(curPerms.noticeDel)}>刪除</button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 py-2">
                  <span className="font-semibold text-[#1f2b40]">廠商與品項</span>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => togglePerm('supplierWrite', !curPerms.supplierWrite)} className={btnCls(curPerms.supplierWrite)}>管理</button>
                    <button type="button" onClick={() => togglePerm('supplierDel', !curPerms.supplierDel)} className={btnCls(curPerms.supplierDel)}>刪除</button>
                  </div>
                </div>

                <div className="space-y-1.5 py-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#1f2b40]">進貨紀錄</span>
                    <button type="button" onClick={() => togglePerm('orderDel', !curPerms.orderDel)} className={btnCls(curPerms.orderDel)}>刪除</button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <SelectBox
                      compact
                      value={String(Number(curPerms.orderViewDays ?? (curPerms.viewOver7Days ? 9999 : 7)))}
                      dialogTitle="設定進貨紀錄最高查閱天數"
                      options={[
                        { value: '1', label: '僅查閱當天', hint: '僅可查閱當日進貨紀錄。' },
                        { value: '3', label: '3 日內查閱', hint: '僅可查閱最近 3 日內的進貨紀錄。' },
                        { value: '7', label: '7 日內查閱', hint: '僅可查閱最近 7 日內的進貨紀錄。' },
                        { value: '14', label: '14 日內查閱', hint: '僅可查閱最近 14 日內的進貨紀錄。' },
                        { value: '30', label: '30 日內查閱', hint: '僅可查閱最近 30 日內的進貨紀錄。' },
                        { value: '9999', label: '不限天數查閱', hint: '可查閱所有歷史進貨紀錄（不限天數）。' },
                      ]}
                      onChange={(val) => togglePerm('orderViewDays', Number(val))}
                    />
                    <SelectBox
                      compact
                      value={String(Number(curPerms.orderEditDays ?? 7))}
                      dialogTitle="設定進貨紀錄最高編輯天數"
                      options={[
                        { value: '0', label: '禁止編輯', hint: '除本人 3 日內自我修正期外，不可編輯進貨紀錄。' },
                        { value: '3', label: '3 日內編輯', hint: '僅可編輯最近 3 日內的進貨紀錄。' },
                        { value: '7', label: '7 日內編輯', hint: '可編輯最近 7 日內的進貨紀錄。' },
                        { value: '14', label: '14 日內編輯', hint: '可編輯最近 14 日內的進貨紀錄。' },
                        { value: '9999', label: '不限天數編輯', hint: '可修改所有歷史進貨紀錄（不限天數）。' },
                      ]}
                      onChange={(val) => togglePerm('orderEditDays', Number(val))}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 py-2">
                  <span className="font-semibold text-[#1f2b40]">現金盤點</span>
                  <div className="flex items-center gap-1.5">
                    <div className="w-28">
                      <SelectBox
                        compact
                        value={String(Number(curPerms.cashViewDays ?? (curPerms.viewOver7Days ? 9999 : 7)))}
                        dialogTitle="設定現金盤點最高查閱天數"
                        options={[
                          { value: '1', label: '僅查閱當天', hint: '僅可查閱當日現金盤點紀錄。' },
                          { value: '3', label: '3 日內查閱', hint: '僅可查閱最近 3 日內的盤點紀錄。' },
                          { value: '7', label: '7 日內查閱', hint: '僅可查閱最近 7 日內的盤點紀錄。' },
                          { value: '14', label: '14 日內查閱', hint: '僅可查閱最近 14 日內的盤點紀錄。' },
                          { value: '30', label: '30 日內查閱', hint: '僅可查閱最近 30 日內的盤點紀錄。' },
                          { value: '9999', label: '不限天數查閱', hint: '可查閱所有歷史盤點紀錄（不限天數）。' },
                        ]}
                        onChange={(val) => togglePerm('cashViewDays', Number(val))}
                      />
                    </div>
                    <button type="button" onClick={() => togglePerm('cashEdit', !curPerms.cashEdit)} className={btnCls(curPerms.cashEdit)}>編輯</button>
                    <button type="button" onClick={() => togglePerm('cashDel', !curPerms.cashDel)} className={btnCls(curPerms.cashDel)}>刪除</button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 py-2">
                  <span className="font-semibold text-[#1f2b40]">歷史與報表</span>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => togglePerm('exportCsv', !curPerms.exportCsv)} className={btnCls(curPerms.exportCsv)}>匯出 CSV</button>
                  </div>
                </div>

                <div className="space-y-1.5 py-2">
                  <span className="block font-semibold text-[#1f2b40]">人事管理</span>
                  <div className="grid grid-cols-4 gap-1">
                    <button type="button" onClick={() => togglePerm('staffAdd', !curPerms.staffAdd)} className={btnCls(curPerms.staffAdd) + " px-1"}>新增同仁</button>
                    <button type="button" onClick={() => togglePerm('staffRole', !curPerms.staffRole)} className={btnCls(curPerms.staffRole) + " px-1"}>職稱權限</button>
                    <button type="button" onClick={() => togglePerm('staffView', !curPerms.staffView)} className={btnCls(curPerms.staffView) + " px-1"}>查看</button>
                    <button type="button" onClick={() => togglePerm('staffUnlock', !curPerms.staffUnlock)} className={btnCls(curPerms.staffUnlock) + " px-1"}>退回</button>
                  </div>
                </div>
              </div>
            )
          })()}
          {err ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-1.5 text-xs text-red-700">{err}</p> : null}
          {msg ? <p className="rounded-[2px] bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800">{msg}</p> : null}
        </div>
      </Modal>
      <Modal open={Boolean(viewTarget)} title={viewTarget ? `${viewTarget.name} · 人事資料` : '人事資料'} onClose={() => setViewTarget(null)}>
        {viewTarget ? (
          <ProfileCard
            data={{
              name: viewTarget.name,
              email: viewTarget.email,
              role: viewTarget.role,
              jobTitle: viewTarget.job_title,
              birthDate: viewTarget.birth_date,
              nationalId: viewTarget.national_id,
              phone: viewTarget.phone,
              bankCode: viewTarget.bank_code,
              bankBranch: viewTarget.bank_branch,
              bankAccount: viewTarget.bank_account,
              emergencyName: viewTarget.emergency_name,
              emergencyRelation: viewTarget.emergency_relation,
              emergencyPhone: viewTarget.emergency_phone,
            }}
          />
        ) : null}
      </Modal>

      <RoSelectDialog
        open={Boolean(roleTarget)}
        title={roleTarget ? `請選擇「${roleTarget.name}」的新職位` : '職位調整'}
        value={roleTarget ? (roleTarget.job_title || getRoleMeta(roleTarget.job_title, roleTarget.role).label) : ''}
        options={ROLES.filter((r) => r.label !== 'GM').map((r) => ({
          value: r.label,
          label: `${r.label}（${r.en}）`,
          hint: roleTarget
            ? `目前職位：${roleTarget.job_title || getRoleMeta(roleTarget.job_title, roleTarget.role).label}\n包含權限：${r.sys === 'owner' ? '店務主管層（Owner）' : '門市夥伴層（Staff）'}`
            : '',
        }))}
        onConfirm={(nextLabel) => {
          const nextRole = ROLES.find((r) => r.label === nextLabel);
          if (roleTarget && nextRole) setPendingRoleChange({ staff: roleTarget, nextRole });
        }}
        onClose={() => setRoleTarget(null)}
      />
      <Modal open={Boolean(returnConfirmTarget)} title="確認退回編輯" onClose={() => setReturnConfirmTarget(null)}>
        {returnConfirmTarget ? (
          <div className="space-y-3 text-sm text-stone-700">
            <p>確定要退回 <span className="font-semibold text-stone-900">{returnConfirmTarget.name}</span> 的人事資料並重新開放 <span className="font-semibold text-stone-900">7 日</span> 編輯權限嗎？</p>
            <Button
              type="button"
              onClick={() => {
                const target = returnConfirmTarget
                setReturnConfirmTarget(null)
                handleReturnEdit(target)
              }}
              className="w-full"
            >
              確認退回
            </Button>
          </div>
        ) : null}
      </Modal>

      <Modal open={Boolean(pendingRoleChange)} title="確認職位調整" onClose={() => setPendingRoleChange(null)}>
        {pendingRoleChange ? (
          <div className="space-y-3 text-sm text-stone-700">
            <p>
              確定要將 <span className="font-semibold text-stone-900">{pendingRoleChange.staff.name}</span> 的職位調整為{' '}
              <span className="font-semibold text-[#1f2b40]">{pendingRoleChange.nextRole.label}</span> 嗎？
            </p>
            <Button
              type="button"
              onClick={() => {
                const { staff, nextRole } = pendingRoleChange
                setPendingRoleChange(null)
                setRoleTarget(null)
                handleStaffUpdate(staff.id, { job_title: nextRole.label, role: nextRole.sys })
              }}
              className="w-full"
            >
              確認調整
            </Button>
          </div>
        ) : null}
      </Modal>
    </Modal>
  )
}
