export const ROLES = [
  { label: '兼職 PT', en: 'Part-Time', sys: 'staff' },
  { label: '正職 CS', en: 'Customer Service', sys: 'staff' },
  { label: '資深人員 SCS', en: 'Senior CS', sys: 'staff' },
  { label: '儲備幹部 MT', en: 'Management Associate', sys: 'staff' },
  { label: '副店長 AM', en: 'Assistant Manager', sys: 'owner' },
  { label: '店長 SM', en: 'Store Manager', sys: 'owner' },
  { label: 'GM', en: 'General Manager', sys: 'owner' },
]

export const ALL_PERMS = {
  noticeWrite: true,
  noticeDel: true,
  supplierWrite: true,
  supplierDel: true,
  orderViewDays: 9999,
  orderEditDays: 9999,
  orderDel: true,
  cashViewDays: 9999,
  cashViewDays: 14, cashEdit: true,
  cashDel: true,
  staffAdd: true,
  staffRole: true,
  staffView: true,
  staffUnlock: true,
  viewOver7Days: true,
  exportCsv: true,
}

export const DEFAULT_ROLE_PERMS = {
  '兼職 PT': { noticeWrite: false, noticeDel: false, supplierWrite: false, supplierDel: false, orderViewDays: 7, orderEditDays: 3, orderDel: false, cashViewDays: 7, cashEdit: false, cashDel: false, staffAdd: false, staffRole: false, staffView: false, staffUnlock: false, viewOver7Days: false, exportCsv: false },
  '正職 CS': { noticeWrite: false, noticeDel: false, supplierWrite: false, supplierDel: false, orderViewDays: 7, orderEditDays: 7, orderDel: false, cashViewDays: 7, cashEdit: false, cashDel: false, staffAdd: false, staffRole: false, staffView: false, staffUnlock: false, viewOver7Days: false, exportCsv: false },
  '資深人員 SCS': { noticeWrite: false, noticeDel: false, supplierWrite: true, supplierDel: false, orderViewDays: 7, orderEditDays: 7, orderDel: false, cashViewDays: 7, cashEdit: false, cashDel: false, staffAdd: false, staffRole: false, staffView: false, staffUnlock: false, viewOver7Days: false, exportCsv: false },
  '儲備幹部 MT': { noticeWrite: true, noticeDel: false, supplierWrite: true, supplierDel: false, orderViewDays: 14, orderEditDays: 14, orderDel: false, cashViewDays: 14, cashEdit: true, cashDel: false, staffAdd: false, staffRole: false, staffView: false, staffUnlock: false, viewOver7Days: false, exportCsv: false },
  '副店長 AM': { ...ALL_PERMS, staffRole: false, staffView: false, staffUnlock: false, viewOver7Days: false, exportCsv: false },
  '店長 SM': { ...ALL_PERMS, staffView: false, staffUnlock: false, viewOver7Days: false, exportCsv: false },
  'GM': { ...ALL_PERMS },
}

export function isSuperGM(user) {
  return Boolean(user && (user.jobTitle === 'GM' || user.email === '7777777@store.local' || user.email === '7777777@store.app'))
}

export function getRoleMeta(title, sysRole) {
  return ROLES.find((r) => r.label === title) || (sysRole === 'owner' ? ROLES[5] : ROLES[0])
}

export function resolveUserPerms(user, permMap = {}) {
  if (!user) return DEFAULT_ROLE_PERMS['兼職 PT']
  if (isSuperGM(user)) return ALL_PERMS
  const meta = getRoleMeta(user.jobTitle, user.role)
  const saved = permMap[meta.label] || {}
  const base = { ...DEFAULT_ROLE_PERMS['兼職 PT'], ...(DEFAULT_ROLE_PERMS[meta.label] || {}), ...saved }
  if (saved.orderViewDays === undefined && saved.viewOver7Days !== undefined) base.orderViewDays = saved.viewOver7Days ? 9999 : 7
  if (saved.cashViewDays === undefined && saved.viewOver7Days !== undefined) base.cashViewDays = saved.viewOver7Days ? 9999 : 7
  if (saved.staffAdd === undefined && saved.staffManage !== undefined) base.staffAdd = Boolean(saved.staffManage)
  if (saved.staffRole === undefined && saved.staffManage !== undefined) base.staffRole = Boolean(saved.staffManage)
  return base
}
