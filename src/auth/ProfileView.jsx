import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { supabase } from '../storage/supabase'
import { Button, Modal } from '../ui'

import { DEFAULT_ROLE_PERMS, ROLES, getRoleMeta, isSuperGM } from './permissions'

const SlimeAvatar = () => (
  <div className="flex h-full min-h-[132px] w-full items-center justify-center rounded-[2px] border border-[#8d9cb8] bg-gradient-to-b from-[#eef6ff] to-[#d5e6fb] p-2">
    <svg viewBox="0 0 80 72" aria-label="預設史萊姆大頭照" className="h-20 w-20">
      <defs>
        <radialGradient id="slimeBody" cx="38%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#a5d8ff" /><stop offset="55%" stopColor="#339af0" /><stop offset="100%" stopColor="#1864ab" />
        </radialGradient>
      </defs>
      <ellipse cx="40" cy="65" rx="28" ry="4.5" fill="#1864ab" opacity="0.18" />
      <path d="M40 7 C43 18, 68 26, 68 47 C68 60, 56 64, 40 64 C24 64, 12 60, 12 47 C12 26, 37 18, 40 7 Z" fill="url(#slimeBody)" stroke="#1864ab" strokeWidth="2.2" strokeLinejoin="round" />
      <ellipse cx="28" cy="30" rx="6" ry="3.5" transform="rotate(-25 28 30)" fill="#ffffff" opacity="0.75" />
      <circle cx="24" cy="37" r="2" fill="#ffffff" opacity="0.65" />
      <ellipse cx="31" cy="46" rx="2.8" ry="3.6" fill="#102a43" /><ellipse cx="49" cy="46" rx="2.8" ry="3.6" fill="#102a43" />
      <circle cx="30" cy="45" r="1" fill="#ffffff" /><circle cx="48" cy="45" r="1" fill="#ffffff" />
      <path d="M35 53 Q40 57 45 53" fill="none" stroke="#102a43" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="23" cy="50" rx="3.2" ry="1.8" fill="#ff8787" opacity="0.55" /><ellipse cx="57" cy="50" rx="3.2" ry="1.8" fill="#ff8787" opacity="0.55" />
    </svg>
  </div>
)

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
            <div className="grid grid-cols-[1fr_5.25rem] sm:grid-cols-[1fr_6.5rem] gap-2">
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2"><FieldBox label="中文姓名" value={user?.name} /><FieldBox label="員工編號" value={staffCode} /></div>
                <div className="grid grid-cols-2 gap-2"><FieldBox label="出生日期" value={user?.birthDate} />{(() => {
    const m = getRoleMeta(user?.jobTitle, user?.role)
    return (
      <div className="min-w-0 rounded-[2px] border border-stone-200 bg-stone-50/80 px-2.5 py-1.5">
        <p className="text-[11px] text-stone-500">職務稱號</p>
        <p className="truncate text-sm font-medium text-[#1f2b40]">{user?.jobTitle || m.label}</p>
        <p className="truncate text-[10px] leading-tight text-stone-400">{m.en}</p>
      </div>
    )
  })()}</div>
                <div className="grid grid-cols-2 gap-2"><FieldBox label="身分證號" value={user?.nationalId} /><FieldBox label="聯絡電話" value={formatPhone(user?.phone)} /></div>
              </div>
              <SlimeAvatar />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#1f2b40]">薪轉資料</p>
              <div className="grid grid-cols-[4.25rem_5.25rem_1fr] gap-1.5">
                <FieldBox label="銀行代號" value={user?.bankCode} />
                <FieldBox label="分行名稱" value={user?.bankBranch} />
                <FieldBox label="銀行帳號" value={formatBankAcc(user?.bankAccount)} />
              </div>
            </div>
            <div className="border-t border-stone-200 pt-1" />
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#1f2b40]">緊急聯絡人資訊</p>
              <div className="grid grid-cols-[4.25rem_5.25rem_1fr] gap-1.5"><FieldBox label="姓名" value={user?.emergencyName} /><FieldBox label="關係" value={user?.emergencyRelation} /><FieldBox label="聯絡電話" value={formatPhone(user?.emergencyPhone)} /></div>
            </div>
            <div className="space-y-2">
              {profileLocked ? (
                <p className="rounded-[2px] bg-stone-100 px-3 py-2 text-center text-xs text-stone-500">
                  人事資料建檔已滿 7 日並鎖定，如需異動請洽主管
                </p>
              ) : null}
              <div className={`grid ${gmMode ? (profileLocked ? "grid-cols-2" : "grid-cols-3") : canManageRole ? (profileLocked ? "grid-cols-1" : "grid-cols-2") : "grid-cols-1"} gap-2`}>
                {!profileLocked ? <Button type="button" variant="secondary" onClick={() => { setEditing(true); setMsg(''); setErr('') }} className="w-full">編輯</Button> : null}
                {canManageRole ? <Button type="button" variant="secondary" onClick={() => { setRoleOpen(true); setMsg(''); setErr('') }} className="w-full">職稱與權限</Button> : null}
                {gmMode ? <Button type="button" onClick={() => { setControlOpen(true); setMsg(''); setErr('') }} className="w-full">總控室</Button> : null}
              </div>
            </div>
          </div>
        )}
        {msg && !editing ? <p className="rounded-[2px] bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{msg}</p> : null}
        {err && !editing ? <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-xs text-red-700">{err}</p> : null}
        </div>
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
            <ul className="divide-y divide-stone-100 rounded-[2px] border border-stone-200 bg-white px-2.5">
              {staffList.filter((s) => s.id !== user?.id && s.email !== '7777777@store.local' && s.email !== '7777777@store.app').map((s) => {
    const m = getRoleMeta(s.job_title, s.role)
    const selected = selectedStaffId === s.id
    const showActions = selected && (canViewStaff || canUnlockStaff || gmMode)
    return (
      <li key={s.id} className="py-2 text-sm">
        <button type="button" onClick={() => { setSelectedStaffId(selected ? '' : s.id); setMsg(''); setErr('') }} className="flex w-full items-center gap-2.5 text-left">
          <span className="shrink-0 font-mono text-xs text-stone-500">{s.email?.replace(/@store\.(local|app)$/, '')}</span>
          <span className="font-semibold text-stone-900">{s.name}</span>
          <div className="ml-auto shrink-0 text-right">
            <p className="text-xs font-medium text-[#1f2b40]">{s.job_title || m.label}</p>
            <p className="text-[10px] leading-tight text-stone-400">{m.en}</p>
          </div>
        </button>
        {showActions ? (
          <div className={`mt-2 grid ${[canViewStaff, canUnlockStaff, gmMode].filter(Boolean).length === 3 ? "grid-cols-3" : [canViewStaff, canUnlockStaff, gmMode].filter(Boolean).length === 2 ? "grid-cols-2" : "grid-cols-1"} gap-1.5`}>
            {canViewStaff ? <Button type="button" variant="secondary" onClick={() => setViewTarget(s)} className="!min-h-0 h-8 px-0 text-xs">查看</Button> : null}
            {canUnlockStaff ? <Button type="button" variant="secondary" onClick={() => setReturnConfirmTarget(s)} className="!min-h-0 h-8 px-0 text-xs">退回</Button> : null}
            {gmMode ? <Button type="button" variant="secondary" onClick={() => setRoleTarget(s)} className="!min-h-0 h-8 px-0 text-xs">職位調整</Button> : null}
          </div>
        ) : null}
      </li>
    )
  })}
            </ul>
          )}
        </div>
      </Modal>
      <Modal open={controlOpen} title="總控室 · 職位權限設定" onClose={() => { setControlOpen(false); setErr('') }}>
        <div className="max-h-[72vh] space-y-3 overflow-y-auto pr-0.5 text-xs">
          <div className="grid grid-cols-[4.25rem_5.25rem_1fr] gap-1.5">
            {ROLES.filter((r) => r.label !== 'GM').map((r) => (
              <button
                key={r.label}
                type="button"
                onClick={() => { setControlRole(r.label); setMsg(''); setErr('') }}
                className={`rounded-[2px] border px-1 py-1.5 text-center font-medium ${controlRole === r.label ? "border-[#2b3f66] bg-[#3f5a8c] text-white" : "border-[#8d9cb8] bg-[#f8faff] text-[#1f2b40]"}`}
              >
                <p className="truncate">{r.label}</p>
                <p className={`text-[8.5px] leading-tight tracking-tighter ${controlRole === r.label ? "text-blue-100" : "text-stone-400"}`}>{r.en}</p>
              </button>
            ))}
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

                <div className="flex items-center justify-between gap-2 py-2">
                  <span className="font-semibold text-[#1f2b40]">進貨紀錄</span>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={Number(curPerms.orderEditDays ?? 7)}
                      onChange={(e) => togglePerm('orderEditDays', Number(e.target.value))}
                      className="h-7 rounded-[2px] border border-[#8d9cb8] bg-white px-1.5 text-xs font-medium text-[#1f2b40]"
                    >
                      <option value={0}>禁止編輯</option>
                      <option value={3}>3 日內編輯</option>
                      <option value={7}>7 日內編輯</option>
                      <option value={14}>14 日內編輯</option>
                      <option value={9999}>不限天數</option>
                    </select>
                    <button type="button" onClick={() => togglePerm('orderDel', !curPerms.orderDel)} className={btnCls(curPerms.orderDel)}>刪除</button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 py-2">
                  <span className="font-semibold text-[#1f2b40]">現金盤點</span>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => togglePerm('cashEdit', !curPerms.cashEdit)} className={btnCls(curPerms.cashEdit)}>編輯</button>
                    <button type="button" onClick={() => togglePerm('cashDel', !curPerms.cashDel)} className={btnCls(curPerms.cashDel)}>刪除</button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 py-2">
                  <span className="font-semibold text-[#1f2b40]">歷史紀錄</span>
                  <button type="button" onClick={() => togglePerm('viewOver7Days', !curPerms.viewOver7Days)} className={btnCls(curPerms.viewOver7Days)}>查看 7 日前資料</button>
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
          <div className="space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-1.5">
              <FieldBox label="中文姓名" value={viewTarget.name} />
              <FieldBox label="員工編號" value={(viewTarget.email || '').replace(/@store\.(local|app)$/, '')} />
              <FieldBox label="出生日期" value={viewTarget.birth_date} />
              <FieldBox label="職務稱號" value={getRoleMeta(viewTarget.job_title, viewTarget.role).label} />
              <FieldBox label="身分證號" value={viewTarget.national_id} />
              <FieldBox label="聯絡電話" value={formatPhone(viewTarget.phone)} />
            </div>
            <div className="grid grid-cols-[4.25rem_5.25rem_1fr] gap-1.5">
              <FieldBox label="銀行代碼" value={viewTarget.bank_code} />
              <FieldBox label="分行代碼" value={viewTarget.bank_branch} />
              <FieldBox label="薪轉帳號" value={formatBankAcc(viewTarget.bank_account)} />
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <FieldBox label="緊急聯絡人" value={viewTarget.emergency_name} />
              <FieldBox label="關係" value={viewTarget.emergency_relation} />
              <FieldBox label="聯絡電話" value={formatPhone(viewTarget.emergency_phone)} />
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal open={Boolean(roleTarget)} title={roleTarget ? `${roleTarget.name} · 職位調整` : '職位調整'} onClose={() => setRoleTarget(null)}>
        {roleTarget ? (
          <div className="space-y-1.5">
            {ROLES.filter((r) => r.label !== 'GM').map((r) => {
              const active = (roleTarget.job_title || getRoleMeta(roleTarget.job_title, roleTarget.role).label) === r.label
              return (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => setPendingRoleChange({ staff: roleTarget, nextRole: r })}
                  className={`flex w-full items-center justify-between rounded-[2px] border px-3 py-2 text-left text-sm ${active ? "border-[#2b3f66] bg-[#3f5a8c] text-white" : "border-[#8d9cb8] bg-[#f8faff] text-[#1f2b40]"}`}
                >
                  <span className="font-semibold">{r.label}</span>
                  <span className={`text-xs ${active ? "text-blue-100" : "text-stone-400"}`}>{r.en}</span>
                </button>
              )
            })}
          </div>
        ) : null}
      </Modal>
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
