import { useState } from 'react'
import { CATEGORIES, todayISO } from '../lib/expenses.js'

const blank = () => ({ title: '', amount: '', category: 'food', date: todayISO() })

export default function ExpenseForm({ onAdd }) {
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    try {
      onAdd(form)
      setForm(blank())
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form className="card form" onSubmit={submit} aria-label="Add expense">
      <h2>Add expense</h2>
      <label>
        Title
        <input value={form.title} onChange={set('title')} placeholder="Groceries" />
      </label>
      <div className="row">
        <label className="grow">
          Amount
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={form.amount}
            onChange={set('amount')}
            placeholder="0.00"
          />
        </label>
        <label className="grow">
          Date
          <input type="date" value={form.date} onChange={set('date')} />
        </label>
      </div>
      <label>
        Category
        <select value={form.category} onChange={set('category')}>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn primary">
        Add expense
      </button>
    </form>
  )
}
