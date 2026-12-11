import { useState } from 'react'
import { ItemTab } from './ItemTab'
import { SupplierTab } from './SupplierTab'

export function SupplierManager({
  suppliers,
  items,
  onAddSupplier,
  onUpdateSupplier,
  onToggleSupplierPaused,
  onDeleteSupplier,
  onAddItem,
  onUpdateItem,
  onToggleItemPaused,
  onDeleteItem,
}) {
  const [selectedSupplierId, setSelectedSupplierId] = useState('')
  const selectedSupplier = suppliers.find((s) => s.id === selectedSupplierId) || null

  if (selectedSupplier) {
    return (
      <ItemTab
        suppliers={suppliers}
        items={items}
        supplierId={selectedSupplier.id}
        onBack={() => setSelectedSupplierId('')}
        onAddItem={onAddItem}
        onUpdateItem={onUpdateItem}
        onToggleItemPaused={onToggleItemPaused}
        onDeleteItem={onDeleteItem}
      />
    )
  }

  return (
    <SupplierTab
      suppliers={suppliers}
      items={items}
      onAddSupplier={onAddSupplier}
      onUpdateSupplier={onUpdateSupplier}
      onToggleSupplierPaused={onToggleSupplierPaused}
      onDeleteSupplier={onDeleteSupplier}
      onOpenItems={setSelectedSupplierId}
    />
  )
}
