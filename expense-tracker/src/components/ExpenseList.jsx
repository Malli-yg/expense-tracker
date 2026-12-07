import { categoryById, formatMoney } from '../lib/expenses.js'

export default function ExpenseList({ expenses, onDelete }) {
  if (expenses.length === 0) {
    return <p className="empty">No expenses match. Add one or adjust your filters.</p>
  }
  return (
    <ul className="list">
      {expenses.map((e) => {
        const cat = categoryById(e.category)
        return (
          <li key={e.id} className="item">
            <span className="dot" style={{ background: cat.color }} aria-hidden="true" />
            <div className="grow">
              <strong>{e.title}</strong>
              <span className="muted">
                {cat.label} · {e.date}
              </span>
            </div>
            <span className="amount">{formatMoney(e.amount)}</span>
            <button
              className="icon-btn"
              aria-label={`Delete ${e.title}`}
              onClick={() => onDelete(e.id)}
            >
              ✕
            </button>
          </li>
        )
      })}
    </ul>
  )
}
