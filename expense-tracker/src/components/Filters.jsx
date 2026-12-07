import { CATEGORIES, formatMonth } from '../lib/expenses.js'

export default function Filters({ filters, months, onChange }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value })
  const active = filters.month !== 'all' || filters.category !== 'all' || filters.query !== ''

  return (
    <div className="filters">
      <input
        type="search"
        placeholder="Search expenses…"
        aria-label="Search expenses"
        value={filters.query}
        onChange={set('query')}
      />
      <select aria-label="Filter by month" value={filters.month} onChange={set('month')}>
        <option value="all">All months</option>
        {months.map((m) => (
          <option key={m} value={m}>
            {formatMonth(m)}
          </option>
        ))}
      </select>
      <select aria-label="Filter by category" value={filters.category} onChange={set('category')}>
        <option value="all">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c.id} value={c.id}>
            {c.label}
          </option>
        ))}
      </select>
      {active && (
        <button
          type="button"
          className="btn ghost"
          onClick={() => onChange({ month: 'all', category: 'all', query: '' })}
        >
          Clear
        </button>
      )}
    </div>
  )
}
