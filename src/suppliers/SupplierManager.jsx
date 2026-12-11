import { useState } from 'react'
import { ItemTab } from './ItemTab'
import { SupplierTab } from './SupplierTab'

export function SupplierManager({
  suppliers,
  items,
  onAddSupplier,
  onUpdateSupplier,
  onToggleSupplierPaused,
  onMoveSupplier,
  onDeleteSupplier,
  onAddItem,
  onUpdateItem,
  onToggleItemPaused,
  onMoveItem,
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
        onMoveItem={onMoveItem}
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
      onMoveSupplier={onMoveSupplier}
      onDeleteSupplier={onDeleteSupplier}
      onOpenItems={setSelectedSupplierId}
    />
  )
}
