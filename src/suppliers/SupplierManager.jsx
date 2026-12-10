import { useState } from 'react'
import { Button } from '../ui'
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
      <div className="space-y-3">
        <Button type="button" variant="secondary" onClick={() => setSelectedSupplierId('')}>
          ← 回廠商列表
        </Button>
        <ItemTab
          suppliers={suppliers}
          items={items}
          supplierId={selectedSupplier.id}
          onChangeSupplier={setSelectedSupplierId}
          onAddItem={onAddItem}
          onUpdateItem={onUpdateItem}
          onToggleItemPaused={onToggleItemPaused}
          onDeleteItem={onDeleteItem}
        />
      </div>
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
