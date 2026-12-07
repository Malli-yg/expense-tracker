import { describe, it, expect } from 'vitest'
import {
  availableMonths,
  createExpense,
  filterExpenses,
  monthKey,
  summarize,
  total,
} from '../lib/expenses.js'

const mk = (title, amount, category, date) => createExpense({ title, amount, category, date }, title)

const data = [
  mk('Coffee', 4.5, 'food', '2026-12-02'),
  mk('Bus pass', 40, 'transport', '2026-12-03'),
  mk('Pizza', 20.25, 'food', '2026-11-20'),
  mk('Cinema', 15, 'entertainment', '2026-11-25'),
]

describe('createExpense', () => {
  it('trims, rounds and normalises', () => {
    const e = createExpense({ title: '  Tea ', amount: '3.456', category: 'nope', date: '2026-12-01' })
    expect(e).toMatchObject({ title: 'Tea', amount: 3.46, category: 'other', date: '2026-12-01' })
    expect(e.id).toBeTruthy()
  })
  it.each([
    [{ title: '', amount: 5, date: '2026-12-01' }, /title/i],
    [{ title: 'x', amount: 0, date: '2026-12-01' }, /amount/i],
    [{ title: 'x', amount: -2, date: '2026-12-01' }, /amount/i],
    [{ title: 'x', amount: 5, date: '' }, /date/i],
  ])('rejects invalid input %#', (input, msg) => {
    expect(() => createExpense(input)).toThrow(msg)
  })
})

describe('months', () => {
  it('monthKey extracts YYYY-MM', () => expect(monthKey('2026-12-07')).toBe('2026-12'))
  it('availableMonths is unique and newest first', () => {
    expect(availableMonths(data, ['2026-12', '2027-01'])).toEqual(['2027-01', '2026-12', '2026-11'])
  })
})

describe('filterExpenses', () => {
  it('returns all, newest first, by default', () => {
    expect(filterExpenses(data).map((e) => e.title)).toEqual(['Bus pass', 'Coffee', 'Cinema', 'Pizza'])
  })
  it('filters by month', () => {
    expect(filterExpenses(data, { month: '2026-11' }).map((e) => e.title)).toEqual(['Cinema', 'Pizza'])
  })
  it('filters by category', () => {
    expect(filterExpenses(data, { category: 'food' })).toHaveLength(2)
  })
  it('searches title and category label, case-insensitively', () => {
    expect(filterExpenses(data, { query: 'PIZ' }).map((e) => e.title)).toEqual(['Pizza'])
    expect(filterExpenses(data, { query: 'transport' }).map((e) => e.title)).toEqual(['Bus pass'])
  })
  it('combines filters', () => {
    expect(filterExpenses(data, { month: '2026-12', category: 'food', query: 'cof' })).toHaveLength(1)
    expect(filterExpenses(data, { month: '2026-11', category: 'transport' })).toHaveLength(0)
  })
})

describe('summarize', () => {
  it('computes spent, remaining and breakdown for a month', () => {
    const s = summarize(data, '2026-12', 100)
    expect(s.spent).toBe(44.5)
    expect(s.remaining).toBe(55.5)
    expect(s.percent).toBe(45)
    expect(s.over).toBe(false)
    expect(s.byCategory.map((c) => c.id)).toEqual(['transport', 'food'])
  })
  it('flags over-budget', () => {
    const s = summarize(data, '2026-12', 40)
    expect(s.over).toBe(true)
    expect(s.remaining).toBe(-4.5)
  })
  it('handles no budget and empty months', () => {
    const s = summarize(data, '2030-01', 0)
    expect(s).toMatchObject({ spent: 0, percent: 0, over: false, count: 0, byCategory: [] })
  })
  it('total avoids float drift', () => {
    expect(total([{ amount: 0.1 }, { amount: 0.2 }])).toBe(0.3)
  })
})
