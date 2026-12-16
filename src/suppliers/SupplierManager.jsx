import { useState } from 'react'
import { ItemTab } from './ItemTab'
import { SupplierTab } from './SupplierTab'

export function SupplierManager({
  isOwner = false,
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

  return (
    <>
      <SupplierTab
        isOwner={isOwner}
        suppliers={suppliers}
        items={items}
        onAddSupplier={onAddSupplier}
        onUpdateSupplier={onUpdateSupplier}
        onToggleSupplierPaused={onToggleSupplierPaused}
        onMoveSupplier={onMoveSupplier}
        onDeleteSupplier={onDeleteSupplier}
        onOpenItems={setSelectedSupplierId}
      />
      <ItemTab
        open={Boolean(selectedSupplier)}
        isOwner={isOwner}
        suppliers={suppliers}
        items={items}
        supplierId={selectedSupplierId}
        onClose={() => setSelectedSupplierId('')}
        onAddItem={onAddItem}
        onUpdateItem={onUpdateItem}
        onToggleItemPaused={onToggleItemPaused}
        onMoveItem={onMoveItem}
        onDeleteItem={onDeleteItem}
      />
    </>
  )
}
