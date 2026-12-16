export const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10

export function isJinUnit(unit) {
  return unit === '台斤' || unit === '斤'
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
