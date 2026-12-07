import { formatMoney } from '../lib/expenses.js'

export default function Summary({ summary }) {
  const { spent, budget, remaining, percent, over, count, byCategory } = summary
  const barState = over ? 'over' : percent >= 80 ? 'warn' : 'ok'

  return (
    <div className="card" aria-label="Spending summary">
      <h2>Spending summary</h2>
      <div className="stats">
        <div>
          <span className="stat-label">Spent</span>
          <strong data-testid="spent">{formatMoney(spent)}</strong>
        </div>
        <div>
          <span className="stat-label">{over ? 'Over by' : 'Remaining'}</span>
          <strong data-testid="remaining" className={over ? 'neg' : ''}>
            {budget > 0 ? formatMoney(Math.abs(remaining)) : '—'}
          </strong>
        </div>
      </div>

      {budget > 0 && (
        <>
          <div
            className={`bar ${barState}`}
            role="progressbar"
            aria-label="Budget used"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(percent, 100)}
          >
            <span style={{ width: `${Math.min(percent, 100)}%` }} />
          </div>
          <p className="muted" data-testid="percent">
            {percent}% of budget used · {count} {count === 1 ? 'expense' : 'expenses'}
          </p>
          {over && <p className="alert">You've gone over budget this month.</p>}
        </>
      )}

      {byCategory.length > 0 && (
        <ul className="breakdown">
          {byCategory.map((c) => (
            <li key={c.id}>
              <span className="dot" style={{ background: c.color }} />
              <span className="grow">{c.label}</span>
              <span>{formatMoney(c.amount)}</span>
              <span className="muted pct">{Math.round(c.share * 100)}%</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
