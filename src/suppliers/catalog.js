export function getSupplierById(suppliers, supplierId) {
  return suppliers.find((s) => s.id === supplierId) || null
}

export function getItemById(items, itemId) {
  return items.find((i) => i.id === itemId) || null
}

export function getItemsForSupplier(items, supplierId) {
  return items.filter((i) => i.supplierId === supplierId)
}

export function updateItemLastPrice(items, itemId, nextPrice) {
  const cleanPrice = Math.round((Number(nextPrice) || 0) * 10) / 10
  if (cleanPrice <= 0) return items
  return items.map((item) =>
    item.id === itemId ? { ...item, lastUnitPrice: cleanPrice } : item,
  )
}
