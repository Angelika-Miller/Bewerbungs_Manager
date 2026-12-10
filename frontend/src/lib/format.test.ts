import { describe, expect, it } from 'vitest'
import { formatDate, percent } from './format'

describe('formatDate', () => {
  it('formats ISO dates in German', () => {
    expect(formatDate('2026-12-01')).toBe('1.12.2026')
  })

  it('returns null for empty values', () => {
    expect(formatDate(null)).toBeNull()
    expect(formatDate('')).toBeNull()
  })

  it('keeps text that is not a date', () => {
    expect(formatDate('letzte Woche')).toBe('letzte Woche')
  })
})

describe('percent', () => {
  it('rounds to whole numbers', () => {
    expect(percent(1, 3)).toBe(33)
  })

  it('returns 0 when there is nothing to count', () => {
    expect(percent(0, 0)).toBe(0)
  })
})
