export function MoneyText({ amount, className = '' }) {
  const num = Math.round(Number(amount) || 0)
  return <span className={`tabular-nums ${className}`}>NT$ {num.toLocaleString()}</span>
}
