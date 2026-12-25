export const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10

export function isJinUnit(unit) {
  return unit === '台斤' || unit === '斤' || unit === '台斤&件'
}

export function getInvalidTael(qty, unit) {
  if (!isJinUnit(unit)) return false
  const str = String(qty ?? '').trim()
  if (!str.includes('.')) return false
  const dec = str.split('.')[1] || ''
  if (dec.length > 2) return true
  const tael = Number(dec.padEnd(2, '0'))
  return tael >= 16
}

export function formatJinLabel(qty) {
  const num = Number(qty) || 0
  const jin = Math.floor(num)
  const tael = Math.round((num - jin) * 100)
  if (tael <= 0) return `${jin}斤`
  return `${jin}斤${tael}兩`
}

export function toEffectiveQty(qty, unit) {
  const num = Number(qty) || 0
  if (!isJinUnit(unit)) return num
  const jin = Math.floor(num)
  const tael = Math.round((num - jin) * 100)
  return jin + tael / 16
}

export function calcSubtotal(qty, unitPrice, unit) {
  return round1(toEffectiveQty(qty, unit) * (Number(unitPrice) || 0))
}

export function mergeEntryQty(a, b, unit) {
  if (!isJinUnit(unit)) return Math.round(((Number(a) || 0) + (Number(b) || 0)) * 100) / 100
  const n1 = Number(a) || 0
  const n2 = Number(b) || 0
  const totalTael = Math.floor(n1) * 16 + Math.round((n1 - Math.floor(n1)) * 100) + Math.floor(n2) * 16 + Math.round((n2 - Math.floor(n2)) * 100)
  const jin = Math.floor(totalTael / 16)
  const remTael = totalTael % 16
  return Number(`${jin}.${String(remTael).padStart(2, '0')}`)
}
