import { supabase } from './supabase'

export async function fetchCloudStore() {
  if (!supabase) return null
  const [sup, itm, ord, pi] = await Promise.all([
    supabase.from('suppliers').select('*').order('created_at'),
    supabase.from('items').select('*').order('created_at'),
    supabase.from('purchase_orders').select('*').order('order_date', { ascending: false }).order('created_at', { ascending: false }),
    supabase.from('purchase_items').select('*').order('created_at', { ascending: false }),
  ])
  const err = sup.error || itm.error || ord.error || pi.error
  if (err) throw err
  return {
    suppliers: sup.data.map((r) => ({ id: r.id, name: r.name, phone: r.phone, address: r.address, paused: r.paused })),
    items: itm.data.map((r) => ({ id: r.id, supplierId: r.supplier_id, name: r.name, unit: r.unit, lastUnitPrice: Number(r.last_unit_price), paused: r.paused })),
    purchase_orders: ord.data.map((r) => ({ id: r.id, date: r.order_date, supplierId: r.supplier_id, recorderId: r.recorder_id, recorderName: r.recorder_name, note: r.note })),
    purchase_items: pi.data.map((r) => ({ id: r.id, orderId: r.order_id, itemId: r.item_id, qty: Number(r.qty), baseUnitPrice: Number(r.base_unit_price), unitPrice: Number(r.unit_price) })),
  }
}
