import { useEffect, useState } from 'react'
import { AccountMenu, LoginView, NoticeView } from './auth'
import { EntryForm, OrderList } from './ledger'
import { loadStore, saveStore } from './storage'
import { cloud, fetchCloudStore } from './storage/cloud'
import { supabase } from './storage/supabase'
import {
  SupplierManager,
  getItemById,
  getSupplierById,
} from './suppliers'
import { Button, Modal } from './ui'

const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10

function getLocalToday() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export default function App() {
  const [user, setUser] = useState(null)
  const [showNotice, setShowNotice] = useState(true)
  const [profileOpen, setProfileOpen] = useState(false)
  const [showSuppliers, setShowSuppliers] = useState(false)
  const [ledgerView, setLedgerView] = useState('entry')
  const [store, setStore] = useState(() => loadStore())

  useEffect(() => {
    if (!supabase) saveStore(store)
  }, [store])

  useEffect(() => {
    if (!supabase || !user) return
    fetchCloudStore().then((data) => { if (data) setStore(data) }).catch((err) => console.error("fetchCloudStore failed:", err))
  }, [user?.id])

  useEffect(() => {
    if (!supabase) return
    const toUser = (u) => (u ? { id: u.id, name: u.user_metadata?.display_name || u.email?.split("@")[0] || "同仁" } : null)
    supabase.auth.getSession().then(({ data }) => setUser(toUser(data.session?.user)))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setUser(toUser(session?.user)))
    return () => sub.subscription.unsubscribe()
  }, [])

  async function handleLogin({ account, password }) {
    if (!supabase) return { ok: false, message: "尚未設定雲端連線" }
    const email = account.includes("@") ? account : `${account}@store.local`
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { ok: false, message: "帳號或密碼輸入錯誤，請重新確認" }
    const u = data.user
    setShowNotice(true)
    setUser({ id: u.id, name: u.user_metadata?.display_name || account })
    return { ok: true }
  }

  async function handleLogout() {
    await supabase?.auth.signOut()
    setShowNotice(true)
    setShowSuppliers(false)
    setLedgerView("entry")
    setUser(null)
  }

  function handleAddSupplier({ name, phone, address, deliveryDays = [] }) {
    const id = `sup-${Date.now()}`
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

  function handleAddEntry({ supplierId, itemId, qty, baseUnitPrice, unitPrice }) {
    const orderId = `ord-${Date.now()}`
    const newOrder = {
      id: orderId,
      date: getLocalToday(),
      supplierId,
      recorderId: user.id || null,
      recorderName: user.name,
      note: '',
    }
    const newItem = {
      id: `pi-${Date.now()}`,
      orderId,
      itemId,
      qty,
      baseUnitPrice: baseUnitPrice ?? unitPrice,
      unitPrice,
    }
    cloud.addEntry(newOrder, newItem)
    setStore((prev) => ({
      ...prev,
      purchase_orders: [newOrder, ...prev.purchase_orders],
      purchase_items: [newItem, ...prev.purchase_items],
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
      supplierName: supplier?.name || '未指定廠商',
      itemName: item?.name || '未指定品項',
      unit: item?.unit || '',
      qty: pi.qty,
      baseUnitPrice: pi.baseUnitPrice ?? pi.unitPrice,
      unitPrice: pi.unitPrice,
      subtotal: round1(pi.qty * pi.unitPrice),
    }
  })

  return (
    <main className="min-h-screen bg-stone-50 p-4">
      <div className="mx-auto max-w-sm space-y-4">
        <header className="flex items-center justify-start gap-2">
          <AccountMenu
            onOpenProfile={() => setProfileOpen(true)}
            onOpenNotice={() => { setShowSuppliers(false); setShowNotice(true) }}
            onOpenEntry={() => { setShowNotice(false); setShowSuppliers(false); setLedgerView("entry") }}
            onOpenList={() => { setShowNotice(false); setShowSuppliers(false); setLedgerView("list") }}
            onOpenSuppliers={() => { setShowNotice(false); setShowSuppliers(true) }}
            onLogout={handleLogout}
          />
        </header>

        {showNotice ? (
          <NoticeView user={user} />
        ) : showSuppliers ? (
          <SupplierManager
            suppliers={store.suppliers}
            items={store.items}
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
        <Modal open={profileOpen} title="人事資料" onClose={() => setProfileOpen(false)}>
          <div className="space-y-2.5 text-sm text-stone-700">
            <div className="rounded-[2px] bg-stone-50 p-3 space-y-1.5">
              <p>姓名：<span className="font-semibold text-stone-900">{user.name}</span></p>
              <p className="tabular-nums">帳號：<span className="text-stone-900">{user.email || user.id}</span></p>
              <p>職級：<span className="text-stone-900">{user.role === "owner" ? "店長 / 管理員" : "店內同仁"}</span></p>
            </div>
          </div>
        </Modal>
      </div>
    </main>
  )
}
