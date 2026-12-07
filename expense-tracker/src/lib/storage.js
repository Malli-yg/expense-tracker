export const STORAGE_KEY = 'expense-tracker:v1'

export const emptyState = () => ({ expenses: [], budgets: {} })

export function loadState(storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return emptyState()
    const data = JSON.parse(raw)
    return {
      expenses: Array.isArray(data.expenses) ? data.expenses : [],
      budgets: data.budgets && typeof data.budgets === 'object' ? data.budgets : {},
    }
  } catch {
    return emptyState()
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
