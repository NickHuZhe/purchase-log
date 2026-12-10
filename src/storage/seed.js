export const INITIAL_DATA = {
  suppliers: [
    {
      id: 'sup-veg',
      name: '阿明果菜行',
      phone: '04-7221234',
      address: '彰化市中央路 120 號',
      paused: false,
    },
    {
      id: 'sup-dairy',
      name: '日新鮮奶蛋行',
      phone: '04-7285678',
      address: '彰化市中正路二段 88 號',
      paused: false,
    },
  ],
  items: [
    { id: 'item-cabbage', supplierId: 'sup-veg', name: '高麗菜', unit: '斤', lastUnitPrice: 42, paused: false },
    { id: 'item-scallion', supplierId: 'sup-veg', name: '青蔥', unit: '把', lastUnitPrice: 65, paused: false },
    { id: 'item-milk', supplierId: 'sup-dairy', name: '鮮奶', unit: '瓶', lastUnitPrice: 78, paused: false },
    { id: 'item-egg', supplierId: 'sup-dairy', name: '洗選蛋', unit: '箱', lastUnitPrice: 540, paused: false },
  ],
  purchase_orders: [
    {
      id: 'ord-1',
      date: new Date().toISOString().slice(0, 10),
      supplierId: 'sup-veg',
      recorderName: '小美',
      note: '',
    },
  ],
  purchase_items: [
    { id: 'pi-1', orderId: 'ord-1', itemId: 'item-cabbage', qty: 12.5, unitPrice: 42 },
  ],
}
