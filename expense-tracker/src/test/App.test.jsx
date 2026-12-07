import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App.jsx'
import { STORAGE_KEY } from '../lib/storage.js'
import { monthKey, todayISO } from '../lib/expenses.js'

const thisMonth = monthKey(todayISO())

async function addExpense(user, { title, amount, category }) {
  const form = screen.getByRole('form', { name: /add expense/i })
  await user.type(within(form).getByLabelText(/title/i), title)
  await user.type(within(form).getByLabelText(/amount/i), String(amount))
  if (category) await user.selectOptions(within(form).getByLabelText(/category/i), category)
  await user.click(within(form).getByRole('button', { name: /add expense/i }))
}

describe('Expense tracker app', () => {
  it('shows an empty state initially', () => {
    render(<App />)
    expect(screen.getByText(/no expenses match/i)).toBeInTheDocument()
  })

  it('adds an expense and updates the summary', async () => {
    const user = userEvent.setup()
    render(<App />)
    await addExpense(user, { title: 'Lunch', amount: 12.5, category: 'food' })
    expect(screen.getByText('Lunch')).toBeInTheDocument()
    expect(screen.getByTestId('spent')).toHaveTextContent('$12.50')
  })

  it('validates input', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /^add expense$/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/title is required/i)
  })

  it('deletes an expense', async () => {
    const user = userEvent.setup()
    render(<App />)
    await addExpense(user, { title: 'Taxi', amount: 9 })
    await user.click(screen.getByRole('button', { name: /delete taxi/i }))
    expect(screen.queryByText('Taxi')).not.toBeInTheDocument()
  })

  it('sets a monthly budget and shows remaining / over-budget states', async () => {
    const user = userEvent.setup()
    render(<App />)
    const budget = screen.getByRole('form', { name: /monthly budget/i })
    await user.type(within(budget).getByLabelText(/budget amount/i), '100')
    await user.click(within(budget).getByRole('button', { name: /save/i }))
    await addExpense(user, { title: 'Shoes', amount: 60, category: 'shopping' })
    expect(screen.getByTestId('remaining')).toHaveTextContent('$40.00')
    expect(screen.getByTestId('percent')).toHaveTextContent('60%')
    await addExpense(user, { title: 'Jacket', amount: 70, category: 'shopping' })
    expect(screen.getByText(/over budget/i)).toBeInTheDocument()
  })

  it('searches and filters by category', async () => {
    const user = userEvent.setup()
    render(<App />)
    await addExpense(user, { title: 'Burger', amount: 10, category: 'food' })
    await addExpense(user, { title: 'Metro', amount: 3, category: 'transport' })

    await user.type(screen.getByLabelText(/search expenses/i), 'burg')
    expect(screen.getByText('Burger')).toBeInTheDocument()
    expect(screen.queryByText('Metro')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /clear/i }))
    await user.selectOptions(screen.getByLabelText(/filter by category/i), 'transport')
    expect(screen.getByText('Metro')).toBeInTheDocument()
    expect(screen.queryByText('Burger')).not.toBeInTheDocument()
  })

  it('filters by month', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        expenses: [
          { id: 'a', title: 'Old rent', amount: 500, category: 'housing', date: '2025-01-05' },
          { id: 'b', title: 'New rent', amount: 600, category: 'housing', date: `${thisMonth}-01` },
        ],
        budgets: {},
      }),
    )
    const user = userEvent.setup()
    render(<App />)
    await user.selectOptions(screen.getByLabelText(/filter by month/i), '2025-01')
    expect(screen.getByText('Old rent')).toBeInTheDocument()
    expect(screen.queryByText('New rent')).not.toBeInTheDocument()
  })

  it('persists to and restores from localStorage', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)
    await addExpense(user, { title: 'Persisted', amount: 7 })
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).expenses[0].title).toBe('Persisted')
    unmount()
    render(<App />)
    expect(screen.getByText('Persisted')).toBeInTheDocument()
  })
})
