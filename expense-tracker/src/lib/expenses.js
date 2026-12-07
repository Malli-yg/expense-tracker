export const CATEGORIES = [
  { id: 'food', label: 'Food & Dining', color: '#f97316' },
  { id: 'transport', label: 'Transport', color: '#3b82f6' },
  { id: 'housing', label: 'Housing', color: '#8b5cf6' },
  { id: 'utilities', label: 'Utilities', color: '#06b6d4' },
  { id: 'health', label: 'Health', color: '#ef4444' },
  { id: 'entertainment', label: 'Entertainment', color: '#ec4899' },
  { id: 'shopping', label: 'Shopping', color: '#eab308' },
  { id: 'other', label: 'Other', color: '#64748b' },
]

export const categoryById = (id) =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1]

/** "2026-12-07" -> "2026-12" */
export const monthKey = (date) => String(date).slice(0, 7)

export const todayISO = (now = new Date()) => {
  const p = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`
}

export const formatMonth = (key) => {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' })
}

export const formatMoney = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)

export function createExpense({ title, amount, category, date }, id = crypto.randomUUID()) {
  const cleanTitle = String(title ?? '').trim()
  const value = Number(amount)
  if (!cleanTitle) throw new Error('Title is required')
  if (!Number.isFinite(value) || value <= 0) throw new Error('Amount must be greater than 0')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) throw new Error('A valid date is required')
  return {
    id,
    title: cleanTitle,
    amount: Math.round(value * 100) / 100,
    category: categoryById(category).id,
    date,
  }
}

/** Distinct months present in the data (plus extras), newest first. */
export function availableMonths(expenses, extra = []) {
  const set = new Set([...expenses.map((e) => monthKey(e.date)), ...extra])
  return [...set].sort().reverse()
}

export function filterExpenses(expenses, { month = 'all', category = 'all', query = '' } = {}) {
  const q = query.trim().toLowerCase()
  return expenses
    .filter((e) => month === 'all' || monthKey(e.date) === month)
    .filter((e) => category === 'all' || e.category === category)
    .filter(
      (e) =>
        !q ||
        e.title.toLowerCase().includes(q) ||
        categoryById(e.category).label.toLowerCase().includes(q),
    )
    .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1))
}

export const total = (expenses) =>
  Math.round(expenses.reduce((s, e) => s + e.amount, 0) * 100) / 100

export function summarize(expenses, month, budget = 0) {
  const inMonth = expenses.filter((e) => monthKey(e.date) === month)
  const spent = total(inMonth)
  const remaining = Math.round((budget - spent) * 100) / 100
  const percent = budget > 0 ? Math.round((spent / budget) * 100) : 0
  const byCategory = CATEGORIES.map((c) => {
    const amount = total(inMonth.filter((e) => e.category === c.id))
    return { ...c, amount, share: spent > 0 ? amount / spent : 0 }
  })
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount)
  return {
    spent,
    budget,
    remaining,
    percent,
    over: budget > 0 && spent > budget,
    count: inMonth.length,
    byCategory,
  }
}
