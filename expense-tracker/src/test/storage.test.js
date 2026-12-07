import { describe, it, expect, vi } from 'vitest'
import { STORAGE_KEY, loadState, saveState } from '../lib/storage.js'

describe('storage', () => {
  it('returns empty state when nothing is saved', () => {
    expect(loadState()).toEqual({ expenses: [], budgets: {} })
  })
  it('round-trips state', () => {
    const state = { expenses: [{ id: '1', title: 'A', amount: 1, category: 'food', date: '2026-12-01' }], budgets: { '2026-12': 500 } }
    expect(saveState(state)).toBe(true)
    expect(loadState()).toEqual(state)
  })
  it('recovers from corrupt JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{not json')
    expect(loadState()).toEqual({ expenses: [], budgets: {} })
  })
  it('sanitises wrong-shaped data', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ expenses: 'x', budgets: null }))
    expect(loadState()).toEqual({ expenses: [], budgets: {} })
  })
  it('returns false when storage throws', () => {
    const broken = { setItem: vi.fn(() => { throw new Error('quota') }) }
    expect(saveState({ expenses: [], budgets: {} }, broken)).toBe(false)
  })
})
