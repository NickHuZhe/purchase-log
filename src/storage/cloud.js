import { supabase } from './supabase'

function check(res) {
  if (res?.error) alert('雲端同步失敗：' + res.error.message)
  return res
}

export async function fetchCloudStore() {
  if (!supabase) return null
  const [sup, itm, ord, pi] = await Promise.all([
    supabase.from('suppliers').select('*').order('sort_order').order('created_at'),
    supabase.from('items').select('*').order('sort_order').order('created_at'),
    supabase.from('purchase_orders').select('*').order('order_date', { ascending: false }).order('created_at', { ascending: false }),
    supabase.from('purchase_items').select('*').order('created_at', { ascending: false }),
  ])
  const err = sup.error || itm.error || ord.error || pi.error
  if (err) throw err
  return {
    suppliers: sup.data.map((r) => ({ id: r.id, name: r.name, phone: r.phone, address: r.address, deliveryDays: r.delivery_days || [], paused: r.paused })),
    items: itm.data.map((r) => ({ id: r.id, supplierId: r.supplier_id, name: r.name, unit: r.unit, lastUnitPrice: Number(r.last_unit_price), paused: r.paused })),
    purchase_orders: ord.data.map((r) => ({ id: r.id, date: r.order_date, supplierId: r.supplier_id, recorderId: r.recorder_id, recorderName: r.recorder_name, note: r.note })),
    purchase_items: pi.data.map((r) => ({ id: r.id, orderId: r.order_id, itemId: r.item_id, unit: r.unit || '', qty: Number(r.qty), baseUnitPrice: Number(r.base_unit_price), unitPrice: Number(r.unit_price) })),
  }
}

export const cloud = {
  addSupplier: async (s) => check(await supabase?.from('suppliers').insert({ id: s.id, name: s.name, phone: s.phone, address: s.address, delivery_days: s.deliveryDays || [], paused: false })),
  updateSupplier: async (id, p) => check(await supabase?.from('suppliers').update({ name: p.name, phone: p.phone, address: p.address, delivery_days: p.deliveryDays || [] }).eq('id', id)),
  setSupplierPaused: async (id, paused) => check(await supabase?.from('suppliers').update({ paused }).eq('id', id)),
  deleteSupplier: async (id) => check(await supabase?.from('suppliers').delete().eq('id', id)),
  async reorderSuppliers(ids) {
    if (!supabase) return
    await Promise.all(ids.map((id, idx) => supabase.from('suppliers').update({ sort_order: idx + 1 }).eq('id', id)))
  },
  addItem: async (i) => check(await supabase?.from('items').insert({ id: i.id, supplier_id: i.supplierId, name: i.name, unit: i.unit, last_unit_price: i.lastUnitPrice, paused: false })),
  updateItem: async (id, p) => check(await supabase?.from('items').update({ name: p.name, unit: p.unit, last_unit_price: p.lastUnitPrice }).eq('id', id)),
  setItemPaused: async (id, paused) => check(await supabase?.from('items').update({ paused }).eq('id', id)),
  deleteItem: async (id) => check(await supabase?.from('items').delete().eq('id', id)),
  async reorderItems(ids) {
    if (!supabase) return
    await Promise.all(ids.map((id, idx) => supabase.from('items').update({ sort_order: idx + 1 }).eq('id', id)))
  },
  async addEntry(order, item) {
    if (!supabase) return
    if (order) {
      const r1 = check(await supabase.from('purchase_orders').upsert({
        id: order.id,
        order_date: order.date,
        supplier_id: order.supplierId,
        recorder_id: order.recorderId || null,
        recorder_name: order.recorderName,
        note: order.note || '',
      }, { onConflict: 'id', ignoreDuplicates: true }))
      if (r1?.error) return
    }
    if (item) {
      check(await supabase.from('purchase_items').insert({
        id: item.id,
        order_id: item.orderId,
        item_id: item.itemId,
        unit: item.unit || '',
        qty: item.qty,
        base_unit_price: item.baseUnitPrice,
        unit_price: item.unitPrice,
      }))
    }
  },
  updateEntry: async (id, p) => check(await supabase?.from('purchase_items').update({ qty: p.qty, unit_price: p.unitPrice }).eq('id', id)),
  async deleteEntry(id, dropOrderId) {
    if (!supabase) return
    const r1 = check(await supabase.from('purchase_items').delete().eq('id', id))
    if (!r1?.error && dropOrderId) check(await supabase.from('purchase_orders').delete().eq('id', dropOrderId))
  },
}
