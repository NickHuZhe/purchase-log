export function downloadPurchasesCsv(rows, filename = '進貨對帳表.csv') {
  const headers = ['進貨日期', '廠商名稱', '品項名稱', '數量', '單位', '原單價', '實際單價', '小計', '紀錄人', '備註']
  const esc = (val) => {
    const str = String(val ?? '')
    return /[",\n]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str
  }

  const lines = rows.map((r) => [
    r.date,
    r.supplierName,
    r.itemName,
    r.qty,
    r.unit,
    r.baseUnitPrice,
    r.unitPrice,
    Math.round(r.qty * r.unitPrice * 10) / 10,
    r.recorderName,
    r.note,
  ].map(esc).join(','))

  const csv = '\uFEFF' + [headers.join(','), ...lines].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
