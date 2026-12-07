import { useEffect, useMemo, useState } from 'react'
import { loadState, saveState } from './lib/storage.js'
import {
  availableMonths,
  createExpense,
  filterExpenses,
  formatMonth,
  monthKey,
  summarize,
  todayISO,
  total,
  formatMoney,
} from './lib/expenses.js'
import BudgetCard from './components/BudgetCard.jsx'
import Summary from './components/Summary.jsx'
import ExpenseForm from './components/ExpenseForm.jsx'
import Filters from './components/Filters.jsx'
import ExpenseList from './components/ExpenseList.jsx'

export default function App() {
  const [state, setState] = useState(() => loadState())
  const currentMonth = monthKey(todayISO())
  const [summaryMonth, setSummaryMonth] = useState(currentMonth)
  const [filters, setFilters] = useState({ month: 'all', category: 'all', query: '' })

  useEffect(() => {
    saveState(state)
  }, [state])

  const months = useMemo(
    () => availableMonths(state.expenses, [currentMonth, ...Object.keys(state.budgets)]),
    [state, currentMonth],
  )

  const budget = state.budgets[summaryMonth] ?? 0
  const summary = useMemo(
    () => summarize(state.expenses, summaryMonth, budget),
    [state.expenses, summaryMonth, budget],
  )
  const visible = useMemo(() => filterExpenses(state.expenses, filters), [state.expenses, filters])

  const addExpense = (fields) => {
    const expense = createExpense(fields)
    setState((s) => ({ ...s, expenses: [expense, ...s.expenses] }))
    // Jump summary to the month of the new expense so the user sees its effect.
    setSummaryMonth(monthKey(expense.date))
  }
  const deleteExpense = (id) =>
    setState((s) => ({ ...s, expenses: s.expenses.filter((e) => e.id !== id) }))
  const setBudget = (amount) =>
    setState((s) => {
      const budgets = { ...s.budgets }
      if (amount > 0) budgets[summaryMonth] = amount
      else delete budgets[summaryMonth]
      return { ...s, budgets }
    })

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>Pennywise</h1>
          <p className="muted">Know where your money goes.</p>
        </div>
        <label className="month-picker">
          <span>Summary month</span>
          <select
            aria-label="Summary month"
            value={summaryMonth}
            onChange={(e) => setSummaryMonth(e.target.value)}
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {formatMonth(m)}
              </option>
            ))}
          </select>
        </label>
      </header>

      <main className="layout">
        <section className="col-side" aria-label="Budget and summary">
          <BudgetCard month={summaryMonth} budget={budget} onSave={setBudget} />
          <Summary summary={summary} />
          <ExpenseForm onAdd={addExpense} />
        </section>

        <section className="col-main" aria-label="Transactions">
          <div className="card">
            <div className="card-head">
              <h2>Transactions</h2>
              <p className="muted" data-testid="result-total">
                {visible.length} {visible.length === 1 ? 'result' : 'results'} ·{' '}
                {formatMoney(total(visible))}
              </p>
            </div>
            <Filters filters={filters} months={months} onChange={setFilters} />
            <ExpenseList expenses={visible} onDelete={deleteExpense} />
          </div>
        </section>
      </main>
    </div>
  )
}
