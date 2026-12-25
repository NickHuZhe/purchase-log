import { useEffect, useRef, useState } from 'react'
import { AccountMenu, LoginView, NoticeView, ProfileView } from './auth'
import { resolveUserPerms } from './auth/permissions'
import { CashCheckView } from './cash/CashCheckView'
import { EntryForm, OrderList } from './ledger'
import { calcSubtotal, mergeEntryQty } from './ledger/calc'
import { loadStore, saveStore } from './storage'
import { cloud, fetchCloudStore } from './storage/cloud'
import { supabase } from './storage/supabase'
import {
  SupplierManager,
  getItemById,
  getSupplierById,
} from './suppliers'
import { Button } from './ui'

const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10

function getLocalToday() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}


const DEVICE_TOKEN_KEY = 'purchase_log_device_token'

function getOrCreateDeviceToken() {
  try {
    let tk = localStorage.getItem(DEVICE_TOKEN_KEY)
    if (!tk) {
      tk = 'dev_' + crypto.randomUUID()
      localStorage.setItem(DEVICE_TOKEN_KEY, tk)
    }
    return tk
  } catch {
    return ''
  }
}

function getDeviceSummary() {
  const ua = navigator.userAgent || ''
  const w = Math.min(window.screen?.width || 0, window.screen?.height || 0)
  const h = Math.max(window.screen?.width || 0, window.screen?.height || 0)
  const isStandalone = window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator?.standalone
  const browser = isStandalone ? '主畫面App' : /Line\//i.test(ua) ? 'LINE瀏覽器' : /CriOS|Chrome/i.test(ua) && !/Edg/i.test(ua) ? 'Chrome' : /Safari/i.test(ua) && !/Chrome|CriOS/i.test(ua) ? 'Safari' : '瀏覽器'

  if (/iPhone/.test(ua)) {
    const iosVer = (ua.match(/OS ([0-9_]+)/)?.[1] || '').replace(/_/g, '.')
    const map = {
      '375x667': 'iPhone SE / 8',
      '414x736': 'iPhone 8 Plus',
      '375x812': 'iPhone X / XS / 11 Pro / 13 mini',
      '414x896': 'iPhone XR / 11 / XS Max',
      '390x844': 'iPhone 12 / 13 / 14 / 16e',
      '428x926': 'iPhone 12 / 13 Pro Max / 14 Plus',
      '393x852': 'iPhone 14 Pro / 15 / 15 Pro / 16',
      '430x932': 'iPhone 14 Pro Max / 15 Plus / 16 Plus',
      '402x874': 'iPhone 16 Pro / 17',
      '440x956': 'iPhone 16 Pro Max / 17 Pro Max',
    }
    const model = map[`${w}x${h}`] || `iPhone (${w}×${h})`
    return `${model}${iosVer ? ` · iOS ${iosVer}` : ''} · ${browser}`
  }
  if (/iPad/.test(ua)) return `iPad (${w}×${h}) · ${browser}`
  if (/Android/.test(ua)) {
    const andVer = ua.match(/Android ([0-9.]+)/)?.[1] || ''
    const devModel = (ua.match(/Android [^;]+;\s*([^;)]+)/)?.[1] || 'Android 手機').replace(/\s*Build.*/, '').trim()
    return `${devModel}${andVer ? ` · Android ${andVer}` : ''} · ${browser}`
  }
  const pc = /Mac/.test(ua) ? 'Mac 電腦' : /Windows/.test(ua) ? 'Windows 電腦' : '電腦裝置'
  return `${pc} · ${browser}`
}

export default function App() {
  const [user, setUser] = useState(null)
  const checkingLoginRef = useRef(false)
  const pendingUserRef = useRef(null)
  const [showNotice, setShowNotice] = useState(true)
  const [showProfile, setShowProfile] = useState(false)
  const [showSuppliers, setShowSuppliers] = useState(false)
  const [showCash, setShowCash] = useState(false)
  const [ledgerView, setLedgerView] = useState('entry')
  const [store, setStore] = useState(() => loadStore())
  const [permMap, setPermMap] = useState({})

  useEffect(() => {
    if (!supabase) saveStore(store)
  }, [store])

  useEffect(() => {
    if (!supabase || !user) return
    let alive = true
    let timer = null
    const refreshAll = () => {
      if (!alive) return
      fetchCloudStore()
        .then((data) => { if (alive && data) setStore(data) })
        .catch((err) => console.error("fetchCloudStore failed:", err))
    }
    const scheduleRefresh = () => {
      clearTimeout(timer)
      timer = setTimeout(refreshAll, 300)
    }

    refreshAll()
    supabase.from('role_permissions').select('*').then(({ data }) => { if (alive && data) setPermMap(Object.fromEntries(data.map((r) => [r.job_title, r.perms]))) }).catch(() => {})

    const channel = supabase
      .channel('store-live-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'purchase_orders' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'purchase_items' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'suppliers' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, scheduleRefresh)
      .subscribe()

    const onVisible = () => {
      if (document.visibilityState === 'visible') refreshAll()
    }
    document.addEventListener('visibilitychange', onVisible)
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') refreshAll()
    }, 15000)

    return () => {
      alive = false
      clearTimeout(timer)
      clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
      supabase.removeChannel(channel)
    }
  }, [user?.id])

  async function syncUserProfile(u) {
    if (!u) return setUser(null)
    const fallbackName = u.user_metadata?.display_name || u.email?.split("@")[0] || "同仁"
    const { data: prof } = await supabase.from("staff_profiles").select("*").eq("id", u.id).maybeSingle()
    setUser({
      id: u.id,
      email: prof?.email || u.email || "",
      name: prof?.name || fallbackName,
      role: prof?.role || "staff",
      birthDate: prof?.birth_date || "",
      jobTitle: prof?.job_title || "",
      nationalId: prof?.national_id || "",
      phone: prof?.phone || "",
      bankCode: prof?.bank_code || "",
      bankBranch: prof?.bank_branch || "",
      bankAccount: prof?.bank_account || "",
      emergencyName: prof?.emergency_name || "",
      emergencyPhone: prof?.emergency_phone || "",
      emergencyRelation: prof?.emergency_relation || "",
      createdAt: prof?.created_at || u.created_at || "",
    })
  }


  useEffect(() => {
    const blockEvent = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      e.preventDefault()
    }
    const blockKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && ['c', 'x', 'a', 's', 'p'].includes(e.key.toLowerCase())) {
        const tag = e.target?.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA') return
        e.preventDefault()
      }
      if (e.key === 'PrintScreen' && navigator.clipboard?.writeText) {
        navigator.clipboard.writeText('').catch(() => {})
      }
    }
    document.addEventListener('copy', blockEvent)
    document.addEventListener('cut', blockEvent)
    document.addEventListener('contextmenu', blockEvent)
    document.addEventListener('keydown', blockKey)
    return () => {
      document.removeEventListener('copy', blockEvent)
      document.removeEventListener('cut', blockEvent)
      document.removeEventListener('contextmenu', blockEvent)
      document.removeEventListener('keydown', blockKey)
    }
  }, [])

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => syncUserProfile(data.session?.user))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => { if (!checkingLoginRef.current) syncUserProfile(session?.user) })
    return () => sub.subscription.unsubscribe()
  }, [])

  async function handleLogin({ account, password, confirmBind = false }) {
    if (!supabase) return { ok: false, message: "尚未設定雲端連線" }
    checkingLoginRef.current = true
    try {
      if (confirmBind && pendingUserRef.current) {
        const { u, prof, account: acc, localToken, devSummary } = pendingUserRef.current
        await supabase.from('staff_profiles').upsert({
          id: u.id,
          name: prof?.name || u.user_metadata?.name || acc,
          role: prof?.role || u.user_metadata?.role || 'staff',
          bound_device_id: localToken,
          bound_device_info: devSummary,
        })
        pendingUserRef.current = null
        setShowNotice(true)
        await syncUserProfile(u)
        return { ok: true }
      }

      const isLegacy = account === "7777777" || account === "aaaaaa"
      const email = account.includes("@") ? account : `${account}@store.${isLegacy ? "local" : "app"}`
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return { ok: false, message: "帳號或密碼輸入錯誤，請重新確認" }
      const u = data.user

      if (account !== "7777777") {
        const localToken = getOrCreateDeviceToken()
        if (!localToken) {
          await supabase.auth.signOut()
          return { ok: false, deviceBlocked: true, message: "偵測到無痕或私密瀏覽模式，請改用一般瀏覽器開啟並登入。" }
        }
        const { data: prof } = await supabase
          .from('staff_profiles')
          .select('name, role, bound_device_id, bound_device_info')
          .eq('id', u.id)
          .maybeSingle()
        const boundId = prof?.bound_device_id || ''
        const devSummary = getDeviceSummary()
        if (boundId && boundId !== localToken) {
          await supabase.auth.signOut()
          const devHint = prof?.bound_device_info ? `（${prof.bound_device_info}）` : ''
          return {
            ok: false,
            deviceBlocked: true,
            message: `此帳號已綁定其他裝置${devHint}，無法在此裝置登入。如需更換手機，請洽主管解除裝置綁定。`,
          }
        }
        if (!boundId) {
          pendingUserRef.current = { u, prof, account, localToken, devSummary }
          return {
            ok: false,
            needBindConfirm: true,
            staffName: prof?.name || u.user_metadata?.name || account,
            deviceInfo: devSummary,
          }
        }
      }

      setShowNotice(true)
      await syncUserProfile(u)
      return { ok: true }
    } finally {
      checkingLoginRef.current = false
    }
  }

  async function handleLogout() {
    await supabase?.auth.signOut()
    setShowNotice(true)
    setShowSuppliers(false)
    setShowProfile(false)
    setLedgerView("entry")
    setUser(null)
  }

  function handleAddSupplier({ name, phone, address, deliveryDays = [] }) {
    const id = crypto.randomUUID()
    setStore((prev) => ({
      ...prev,
      suppliers: [...prev.suppliers, { id, name, phone, address, deliveryDays, paused: false }],
    }))
    cloud.addSupplier({ id, name, phone, address, deliveryDays })
    return id
  }

  function handleUpdateSupplier(supplierId, { name, phone, address, deliveryDays = [] }) {
    cloud.updateSupplier(supplierId, { name, phone, address, deliveryDays })
    setStore((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) =>
        s.id === supplierId ? { ...s, name, phone, address, deliveryDays } : s,
      ),
    }))
  }

  function handleToggleSupplierPaused(supplierId) {
    const cur = store.suppliers.find((s) => s.id === supplierId)
    if (cur) cloud.setSupplierPaused(supplierId, !cur.paused)
    setStore((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) =>
        s.id === supplierId ? { ...s, paused: !s.paused } : s,
      ),
    }))
  }

  function handleMoveSupplier(supplierId, dir) {
    const idx = store.suppliers.findIndex((s) => s.id === supplierId)
    const targetIdx = idx + dir
    if (idx < 0 || targetIdx < 0 || targetIdx >= store.suppliers.length) return
    const next = [...store.suppliers]
    ;[next[idx], next[targetIdx]] = [next[targetIdx], next[idx]]
    setStore((prev) => ({ ...prev, suppliers: next }))
    cloud.reorderSuppliers(next.map((s) => s.id))
  }

  function handleDeleteSupplier(supplierId) {
    const used = store.purchase_orders.some((o) => o.supplierId === supplierId)
    if (used) return { ok: false, message: '這家廠商已有進貨紀錄，改按暫停就好' }
    setStore((prev) => ({
      ...prev,
      suppliers: prev.suppliers.filter((s) => s.id !== supplierId),
      items: prev.items.filter((i) => i.supplierId !== supplierId),
    }))
    cloud.deleteSupplier(supplierId)
    return { ok: true }
  }

  function handleAddItem({ supplierId, name, unit, lastUnitPrice }) {
    const id = `item-${Date.now()}`
    cloud.addItem({ id, supplierId, name, unit, lastUnitPrice })
    setStore((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { id, supplierId, name, unit, lastUnitPrice, paused: false },
      ],
    }))
  }

  function handleUpdateItem(itemId, { name, unit, lastUnitPrice }) {
    const oldItem = store.items.find((i) => i.id === itemId)
    const oldP = Number(oldItem?.lastUnitPrice) || 0
    const newP = Number(lastUnitPrice) || 0
    if (oldItem && oldP > 0 && newP > 0 && oldP !== newP && supabase) {
      supabase
        .from('item_price_logs')
        .select('*')
        .eq('item_id', itemId)
        .order('changed_at', { ascending: false })
        .limit(1)
        .then(({ data }) => {
          const latest = data?.[0]
          const todayStr = getLocalToday()
          const latestDate = latest?.changed_at ? (() => { const d = new Date(latest.changed_at); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })() : ''
          if (latest && latestDate === todayStr && Number(latest.old_price) === newP) {
            supabase.from('item_price_logs').delete().eq('id', latest.id).then(() => {})
          } else {
            supabase.from('item_price_logs').insert({
              item_id: itemId,
              old_price: oldP,
              new_price: newP,
              changed_by: user?.name || '同仁',
            }).then(() => {})
          }
        })
    }
    cloud.updateItem(itemId, { name, unit, lastUnitPrice })
    setStore((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.id === itemId ? { ...i, name, unit, lastUnitPrice } : i,
      ),
    }))
  }

  function handleToggleItemPaused(itemId) {
    const cur = store.items.find((i) => i.id === itemId)
    if (cur) cloud.setItemPaused(itemId, !cur.paused)
    setStore((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.id === itemId ? { ...i, paused: !i.paused } : i,
      ),
    }))
  }

  function handleMoveItem(itemId, dir) {
    const target = store.items.find((i) => i.id === itemId)
    if (!target) return
    const supItems = store.items.filter((i) => i.supplierId === target.supplierId)
    const idx = supItems.findIndex((i) => i.id === itemId)
    const targetIdx = idx + dir
    if (idx < 0 || targetIdx < 0 || targetIdx >= supItems.length) return
    ;[supItems[idx], supItems[targetIdx]] = [supItems[targetIdx], supItems[idx]]
    let ptr = 0
    const next = store.items.map((i) => (i.supplierId === target.supplierId ? supItems[ptr++] : i))
    setStore((prev) => ({ ...prev, items: next }))
    cloud.reorderItems(supItems.map((i) => i.id))
  }

  function handleDeleteItem(itemId) {
    const used = store.purchase_items.some((pi) => pi.itemId === itemId)
    if (used) return { ok: false, message: '這個品項已有進貨紀錄，改按暫停就好' }
    setStore((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== itemId),
    }))
    cloud.deleteItem(itemId)
    return { ok: true }
  }

  function mergeEntryQty(a, b, unit) {
    if (unit === '台斤' || unit === '斤') {
      const toTael = (v) => {
        const n = Number(v) || 0
        const j = Math.floor(n)
        return j * 16 + Math.round((n - j) * 100)
      }
      const totalTael = toTael(a) + toTael(b)
      const j = Math.floor(totalTael / 16)
      const t = totalTael % 16
      return t === 0 ? j : Number(`${j}.${String(t).padStart(2, '0')}`)
    }
    return round1((Number(a) || 0) + (Number(b) || 0))
  }

  async function handleAddEntry(payload) {
    const targetDate = payload.date || getLocalToday()
    const supplierId = payload.supplierId
    const incomingList = Array.isArray(payload.items)
      ? payload.items
      : [{ itemId: payload.itemId, qty: payload.qty, baseUnitPrice: payload.baseUnitPrice, unitPrice: payload.unitPrice }]
    if (incomingList.length === 0) return

    const now = new Date()
    const createdStamp = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

    const sameDayOrders = store.purchase_orders.filter((o) => o.date === targetDate && o.supplierId === supplierId)
    const existingOrder = sameDayOrders[0] || null
    const sameOrderIds = new Set(sameDayOrders.map((o) => o.id))

    let targetOrder = existingOrder
    let orderCreated = false
    if (!targetOrder) {
      targetOrder = {
        id: crypto.randomUUID(),
        date: targetDate,
        supplierId,
        recorderId: user.id || null,
        recorderName: user.name,
        note: createdStamp,
        createdAt: createdStamp,
      }
      orderCreated = true
    }

    let nextPurchaseItems = [...store.purchase_items]
    let needCreateOrderInCloud = orderCreated

    for (const entry of incomingList) {
      const itemMeta = store.items.find((i) => i.id === entry.itemId)
      const entryUnit = entry.unit || itemMeta?.unit || ''
      const matchIdx = nextPurchaseItems.findIndex(
        (pi) => sameOrderIds.has(pi.orderId) && pi.itemId === entry.itemId && (pi.unit || itemMeta?.unit || '') === entryUnit && Number(pi.unitPrice) === Number(entry.unitPrice),
      )
      if (matchIdx >= 0) {
        const matched = nextPurchaseItems[matchIdx]
        const mergedQty = mergeEntryQty(matched.qty, entry.qty, entryUnit)
        nextPurchaseItems[matchIdx] = { ...matched, qty: mergedQty }
        cloud.updateEntry(matched.id, { qty: mergedQty, unitPrice: matched.unitPrice })
      } else {
        const newItem = {
          id: crypto.randomUUID(),
          orderId: targetOrder.id,
          itemId: entry.itemId,
          unit: entryUnit,
          qty: entry.qty,
          baseUnitPrice: entry.baseUnitPrice ?? entry.unitPrice,
          unitPrice: entry.unitPrice,
        }
        nextPurchaseItems = [newItem, ...nextPurchaseItems]
        if (needCreateOrderInCloud) {
          await cloud.addEntry(targetOrder, newItem)
          needCreateOrderInCloud = false
        } else {
          await cloud.addEntry(targetOrder, newItem)
        }
      }
    }

    setStore((prev) => ({
      ...prev,
      purchase_orders: orderCreated ? [targetOrder, ...prev.purchase_orders] : prev.purchase_orders,
      purchase_items: nextPurchaseItems,
    }))
  }

  function handleUpdateEntry(purchaseItemId, { qty, unitPrice }) {
    cloud.updateEntry(purchaseItemId, { qty, unitPrice })
    setStore((prev) => ({
      ...prev,
      purchase_items: prev.purchase_items.map((pi) =>
        pi.id === purchaseItemId
          ? {
              ...pi,
              qty,
              baseUnitPrice: pi.baseUnitPrice ?? pi.unitPrice,
              unitPrice,
            }
          : pi,
      ),
    }))
  }

  function handleDeleteEntry(purchaseItemId) {
    const target = store.purchase_items.find((pi) => pi.id === purchaseItemId)
    const dropOrderId = target && !store.purchase_items.some((pi) => pi.id !== purchaseItemId && pi.orderId === target.orderId) ? target.orderId : ""
    cloud.deleteEntry(purchaseItemId, dropOrderId)
    setStore((prev) => {
      const nextItems = prev.purchase_items.filter((pi) => pi.id !== purchaseItemId)
      const activeOrderIds = new Set(nextItems.map((pi) => pi.orderId))
      return {
        ...prev,
        purchase_items: nextItems,
        purchase_orders: prev.purchase_orders.filter((o) => activeOrderIds.has(o.id)),
      }
    })
  }

  if (!user) return <LoginView onLogin={handleLogin} />
  const perms = resolveUserPerms(user, permMap)

  const activeSuppliers = store.suppliers.filter((s) => !s.paused)
  const activeItems = store.items.filter((i) => !i.paused)
  const rows = store.purchase_items.map((pi) => {
    const order = store.purchase_orders.find((o) => o.id === pi.orderId)
    const supplier = getSupplierById(store.suppliers, order?.supplierId)
    const item = getItemById(store.items, pi.itemId)
    return {
      id: pi.id,
      date: order?.date || '',
      recorderName: order?.recorderName || '',
      createdAt: order?.createdAt || order?.note || '',
      supplierName: supplier?.name || '未指定廠商',
      itemName: item?.name || '未指定品項',
      unit: pi.unit || item?.unit || '',
      qty: pi.qty,
      baseUnitPrice: pi.baseUnitPrice ?? pi.unitPrice,
      unitPrice: pi.unitPrice,
      subtotal: calcSubtotal(pi.qty, pi.unitPrice, pi.unit || item?.unit || ''),
    }
  })

  return (
    <main className="min-h-screen bg-stone-50 p-4">
      {user && !(user?.email === '7777777@store.local') ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden opacity-[0.055] select-none"
          style={{
            backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(
              `<svg xmlns='http://w3.org' width='220' height='140'><text x='15' y='75' fill='#1f2b40' font-size='13' font-family='sans-serif' font-weight='bold' transform='rotate(-24 110 70)'>${user.name} (${(user.email || '').replace(/@store\.(local|app)$/, '')})</text></svg>`
            )}")`,
            backgroundRepeat: 'repeat',
          }}
        />
      ) : null}
      <div className="mx-auto max-w-sm space-y-4">
        <header className="flex items-center justify-start gap-2">
          <AccountMenu
            activeTab={showProfile ? 'profile' : showNotice ? 'notice' : showSuppliers ? 'suppliers' : showCash ? 'cash' : 'list'}
            onOpenProfile={() => setShowProfile(true)}
            onOpenNotice={() => { setShowNotice(true); setShowSuppliers(false); setShowCash(false) }}
            onOpenEntry={() => { setShowNotice(false); setShowSuppliers(false); setLedgerView("entry") }}
            onOpenList={() => { setShowNotice(false); setShowSuppliers(false); setShowCash(false) }}
            onOpenSuppliers={() => { setShowNotice(false); setShowSuppliers(true); setShowCash(false) }}
            onOpenCash={() => { setShowNotice(false); setShowSuppliers(false); setShowCash(true) }}
            onLogout={handleLogout}
          />
        </header>

        {showNotice ? (
          <NoticeView user={user} perms={perms} />
        ) : showCash ? (
          <CashCheckView user={user} perms={perms} />
        ) : showSuppliers ? (
          <SupplierManager
            perms={perms}
            suppliers={store.suppliers}
            items={store.items}
            purchaseItems={store.purchase_items}
            onAddSupplier={handleAddSupplier}
            onUpdateSupplier={handleUpdateSupplier}
            onToggleSupplierPaused={handleToggleSupplierPaused}
            onMoveSupplier={handleMoveSupplier}
            onDeleteSupplier={handleDeleteSupplier}
            onAddItem={handleAddItem}
            onUpdateItem={handleUpdateItem}
            onToggleItemPaused={handleToggleItemPaused}
            onMoveItem={handleMoveItem}
            onDeleteItem={handleDeleteItem}
          />
        ) : (
          <div className="space-y-4">
            <OrderList
              user={user}
              perms={perms}
              rows={rows}
              onUpdateEntry={handleUpdateEntry}
              onDeleteEntry={handleDeleteEntry}
              entryForm={
                <EntryForm
                  suppliers={activeSuppliers}
                  items={activeItems}
                  onAddEntry={handleAddEntry}
                />
              }
            />
          </div>
        )}
        <ProfileView open={showProfile} user={user} perms={perms} permMap={permMap} onUpdatePermMap={setPermMap} onUpdateUser={(patch) => setUser((prev) => ({ ...prev, ...patch }))} onClose={() => setShowProfile(false)} />
      </div>
    </main>
  )
}
