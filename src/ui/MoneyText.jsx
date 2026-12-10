export function MoneyText({ amount = 0, className = '' }) {
  const num = Number(amount) || 0
  const value = Math.round(num * 10) / 10
  return (
    <span className={`tabular-nums text-right ${className}`}>
      NT$ {value.toLocaleString('zh-TW', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
    </span>
  )
}
