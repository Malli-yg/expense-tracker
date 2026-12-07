import { useEffect, useState } from 'react'
import { formatMonth, formatMoney } from '../lib/expenses.js'

export default function BudgetCard({ month, budget, onSave }) {
  const [value, setValue] = useState(budget ? String(budget) : '')

  useEffect(() => {
    setValue(budget ? String(budget) : '')
  }, [budget, month])

  const submit = (e) => {
    e.preventDefault()
    const n = Number(value)
    onSave(Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0)
  }

  return (
    <form className="card" onSubmit={submit} aria-label="Monthly budget">
      <h2>Monthly budget</h2>
      <p className="muted">
        {budget ? `${formatMonth(month)}: ${formatMoney(budget)}` : `No budget set for ${formatMonth(month)}`}
      </p>
      <div className="row">
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          placeholder="e.g. 1500"
          aria-label="Budget amount"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button type="submit" className="btn">
          Save
        </button>
      </div>
    </form>
  )
}
